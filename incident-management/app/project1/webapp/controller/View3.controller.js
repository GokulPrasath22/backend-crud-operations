
sap.ui.define(
[
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
],
function (Controller, History, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend("project1.controller.View3", {

        onInit: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteView3")
                .attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function (oEvent) {
            this.getView().byId("titleedit").setEditable(true);
            this.getView().byId("CustomerIDedit").setEditable(true);
            this.getView().byId("Urgencyedit").setEditable(true);
            this.getView().byId("statusedit").setEditable(true);
         var oView = this.getView();
         var oModel = oView.getModel();
         var sGroupId = "myManualGroup";

    // 1. Create a List Binding for the entity
        var oListBinding = oModel.bindList("/Incidents", null, null, null, {
            $$updateGroupId: sGroupId
            });
            // this._oContext.setProperty("urgency_code", "L");

    // 2. Create the "New" record context
    // This stops the "Must not change property before it has been read" error
            this._oContext = oListBinding.create({
                "IsActiveEntity": true,
                "title": "",
                "customer_ID": "",
                "urgency_code": "L"
            });

            // 3. Bind the View to this new context
            oView.setBindingContext(this._oContext);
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
        onCreatePress: function () {
            var oView = this.getView();
            var oModel = oView.getModel();
            var sGroupId = "myManualGroup"; // Must match your manifest
            // 1. Check if the model has any pending changes to avoid empty submission errors
            if (!oModel.hasPendingChanges(sGroupId)) {
                sap.m.MessageBox.error("Please enter data before creating.");
                return;
            }
             oView.setBusy(true);

    // 2. Submit the batch
    oModel.submitBatch("myManualGroup").then(function () {
        oView.setBusy(false);
        
        sap.m.MessageBox.success("Incident Created Successfully", {
            title: "Success",
            onClose: function (sAction) {
                if (sAction === sap.m.MessageBox.Action.OK) {
                    // Navigate back to the list
                    this.getOwnerComponent().getRouter().navTo("RouteView1");
                }
            }.bind(this) 
        });

    }.bind(this)).catch(function (oError) {
        oView.setBusy(false);
        sap.m.MessageBox.error("Save Failed. Please check all required fields.");
    });
}
      });
});