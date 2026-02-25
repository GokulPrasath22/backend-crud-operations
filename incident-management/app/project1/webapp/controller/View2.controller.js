// sap.ui.define([
//     "sap/ui/core/mvc/Controller"
// ], (Controller) => {
//     "use strict";

//     return Controller.extend("project1.controller.View2", {
//         onInit() {
//         }
//     });
// });

sap.ui.define(
[
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History",
    "sap/ui/core/Fragment",
    "sap/m/MessageBox"
],
function (Controller, History,Fragment,MessageBox) {
    "use strict";

    return Controller.extend("project1.controller.View2", {

        onInit: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteView2")
                .attachPatternMatched(this._onObjectMatched, this);
        },

_onObjectMatched: function (oEvent) {
    var sId = oEvent.getParameter("arguments").incidentID;


    this.getView().bindElement({
           path: "/Incidents(ID=" + sId + ",IsActiveEntity=true)"
    });
},

        onBack: function () {
            const oHistory = History.getInstance();
            const sPreviousHash = oHistory.getPreviousHash();

            if (sPreviousHash !== undefined) {
                window.history.go(-1);
            } else {
                this.getOwnerComponent()
                    .getRouter()
                    .navTo("RouteView1", {}, true);
            }
        }, 
        handleEditPress : function () {

            this.getView().byId("save").setVisible(true);
            this.getView().byId("edit").setVisible(false);
            this.getView().byId("cancel").setVisible(true);
            this.getView().byId("titleedit").setEditable(true);
            this.getView().byId("CustomerIDedit").setEditable(true);
            this.getView().byId("Urgencyedit").setEditable(true);
            this.getView().byId("statusedit").setEditable(true);
            
		},

        handleSavePress: function () {
            var oView = this.getView();
            var oModel = oView.getModel();

            // submit default batch group
            oModel.submitBatch("myManualGroup")
                .then(function () {
                    sap.m.MessageToast.show("Saved successfully");

                    // disable edit mode
                    oView.byId("titleedit").setEditable(false);
                    oView.byId("CustomerIDedit").setEditable(false);
                    oView.byId("Urgencyedit").setEditable(false);
                    oView.byId("statusedit").setEditable(false);

                    // button toggle
                    oView.byId("edit").setVisible(true);
                    oView.byId("save").setVisible(false);
                    oView.byId("cancel").setVisible(false);
                })
                .catch(function () {
                    sap.m.MessageBox.error("Save failed");
                });
        },
handleCancelPress: function () {
    var oView = this.getView();
    var oModel = oView.getModel();

    // 1. Revert the changes in the model.
    // This automatically resets the Input fields to the "Old" values.
    oModel.resetChanges("myManualGroup");

    // 2. Lock the fields again (Switch back to Display Mode)
    oView.byId("titleedit").setEditable(false);
    oView.byId("CustomerIDedit").setEditable(false);
    oView.byId("Urgencyedit").setEditable(false);

    // 3. Switch button visibility back to "Edit"
    oView.byId("edit").setVisible(true);
    oView.byId("save").setVisible(false);
    oView.byId("cancel").setVisible(false);

    sap.m.MessageToast.show("Changes discarded");
},

onSaveMessage: function () {
    var oView = this.getView();
    var oDialog = this.byId("addMessageDialog");
    var oTextArea = oView.byId("newMessageTextArea");
    var sMessage = oTextArea.getValue();

    if (!sMessage || sMessage.trim() === "") {
        sap.m.MessageToast.show("Please enter a message");
        return;
    }

    var oTable = oView.byId("conversationTable");
    var oListBinding = oTable.getBinding("items");

    if (!oListBinding) {
        sap.m.MessageToast.show("Binding not found");
        return;
    }

    // Lock the dialog so it doesn't close yet
    oDialog.setBusy(true);

    // The 'false' parameter here is CRITICAL for V4 to bypass "myManualGroup"
    var oNewContext = oListBinding.create({
        "message": sMessage,
        "author": "Current User",
        "timestamp": new Date().toISOString()
    }, false); 

    oNewContext.created().then(function () {
        // SUCCESS: Only now do we unlock, close, and clear
        oDialog.setBusy(false);
        sap.m.MessageToast.show("Message Created!");
        oDialog.close();
        oTextArea.setValue("");
    }.bind(this), function (oError) {
        // ERROR: Unlock so the user can try again or fix the error
        oDialog.setBusy(false);
        
        // Remove the "failed" row from the UI table
        if (oNewContext) {
            oNewContext.delete();
        }
        
        sap.m.MessageBox.error("Save failed: " + oError.message);
    }.bind(this));
},

deletePress: function () {
    var oView = this.getView();
    var oTable = oView.byId("conversationTable");
    var aSelectedItems = oTable.getSelectedItems();

    if (aSelectedItems.length === 0) {
        sap.m.MessageToast.show("Please select messages to delete.");
        return;
    }

    sap.m.MessageBox.confirm("Delete selected messages?", {
        onClose: async function (sAction) {
            if (sAction === sap.m.MessageBox.Action.OK) {
                oView.setBusy(true);
                try {
                    var oModel = oView.getModel();
                    var oParentContext = oView.getBindingContext();

                    // Call the action for each selected message
                    for (var i = 0; i < aSelectedItems.length; i++) {
                        var sID = aSelectedItems[i].getBindingContext().getProperty("ID");
                        var oAction = oModel.bindContext("ProcessorService.deleteConversation(...)", oParentContext);
                        oAction.setParameter("messageID", sID);
                        await oAction.execute();
                    }

                    sap.m.MessageToast.show("Deleted successfully.");
                    oTable.removeSelections();
                    oView.getBindingContext().refresh(); // Refresh UI

                } catch (oError) {
                    sap.m.MessageBox.error("Delete failed: " + oError.message);
                } finally {
                    oView.setBusy(false);
                }
            }
        }.bind(this)
    });
},

onAddMessage: function () {
    var oView = this.getView();

    if (!this._pDialog) {
        this._pDialog = Fragment.load({
            id: oView.getId(),
            // LOOK AT YOUR manifest.json. 
            // If "id" is "com.my.app", this must be "com.my.app.view.AddMessage"
            name: "project1.view.fragment.AddMessage", 
            controller: this
        }).then(function (oDialog) {
            oView.addDependent(oDialog);
            return oDialog;
        });
    }

    this._pDialog.then(function (oDialog) {
        oView.byId("newMessageTextArea").setValue(""); 
        oDialog.open();
    }).catch(function(oError){
        MessageBox.error("Check fragment name or file location: " + oError.message);
    });
},

onSaveMessage: function () {
    var oView = this.getView();
    var oDialog = this.byId("addMessageDialog");
    var oTextArea = this.byId("newMessageTextArea");
    var sMessage = oTextArea.getValue();

    if (!sMessage) return;

    oDialog.setBusy(true);

    // 1. Get the Incident Context (The Parent)
    var oContext = oView.getBindingContext();
    
    // 2. Bind to the Action we created in the ProcessorService.js
    // Note: We use the context-based binding to call the action on THIS incident
    var oOperation = oView.getModel().bindContext("ProcessorService.addConversation(...)", oContext);
    oOperation.setParameter("message", sMessage);

    oOperation.execute().then(function () {
        oDialog.setBusy(false);
        oDialog.close();
        oTextArea.setValue("");

        oView.getBindingContext().refresh();        
        sap.m.MessageToast.show("Message added successfully!");
    
    })
    .catch(function (oError) {
        oDialog.setBusy(false);
        // Since we didn't use oListBinding.create(), there is no transient row to delete!
        sap.m.MessageBox.error("Save failed: " + oError.message);
    });
},
onCloseDialog: function () {
    var oDialog = this.byId("addMessageDialog");
    if (oDialog) {
        oDialog.close();
        
        // Optional: Clear the text area so it's empty next time you open it
        var oTextArea = this.byId("newMessageTextArea");
        if (oTextArea) {
            oTextArea.setValue("");
        }
    }
}
        });
});

