sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/ActionSheet",
    "sap/m/Button",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (Controller, JSONModel, ActionSheet, Button, MessageToast,MessageBox) {
    "use strict";

    return Controller.extend("newproject1.controller.View2", {

        onInit: function () {
            var oMailModel = new JSONModel({
                Primary: [],
                Social: [],
                Promotions: []
            });

            this.getView().setModel(oMailModel, "mail");
        },

        /* ✉️ Open Compose Dialog */
        onComposePress: function () {
            if (!this._oDialog) {
                this._oDialog = sap.ui.xmlfragment(
                    "newproject1.view.fragment.ComposeMail",
                    this
                );
                this.getView().addDependent(this._oDialog);
            }
            this._oDialog.open();
        },

        /* ❌ Close Dialog */
        onCloseCompose: function () {
            this._oDialog.close();

            sap.ui.getCore().byId("toInput").setValue("");
            sap.ui.getCore().byId("subjectInput").setValue("");
            sap.ui.getCore().byId("bodyInput").setValue("");
        },

        /* 📤 SEND MAIL → STORE IN SEND PAGE (SOCIAL) */
onSendMail: function () {
    var oModel = this.getView().getModel("mail");

    var sTo = sap.ui.getCore().byId("toInput").getValue();
    var sSubject = sap.ui.getCore().byId("subjectInput").getValue();
    var sBody = sap.ui.getCore().byId("bodyInput").getValue();

    if (!sTo || !sSubject) {
        sap.m.MessageToast.show("To and Subject are required");
        return;
    }

    var oNewMail = {
        sender: sTo,
        subject: sSubject,
        preview: sBody.substring(0, 30),
        time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        })
    };

    // 👉 STORE IN SEND PAGE (SOCIAL)
    var aSocial = oModel.getProperty("/Social");
    aSocial.unshift(oNewMail);
    oModel.setProperty("/Social", aSocial);

    // ✅ UPDATE SENDPAGE COUNT (IMPORTANT)
    this.byId("socialTab").setCount(aSocial.length.toString());

    // ✅ OPTIONAL: AUTO OPEN SENDPAGE
    this.byId("socialTab").getParent().setSelectedKey(this.byId("socialTab").getKey());

    sap.m.MessageToast.show("Sent eail");

    this.onCloseCompose();
},
onAvatarPress: function (oEvent) {
            var oAvatar = oEvent.getSource();

            // Check if ActionSheet is already created to avoid duplicates
            if (!this._oActionSheet) {
                this._oActionSheet = new ActionSheet({
                    title: "Account Options",
                    showCancelButton: true,
                    placement: "Bottom",
                    buttons: [
                        new Button({
                            text: "Sign Out",
                            icon: "sap-icon://log",
                            type: "Reject",
                            press: this.onLogout.bind(this)
                        })
                    ]
                });
                // Allows the ActionSheet to access the models of this view
                this.getView().addDependent(this._oActionSheet);
            }

            this._oActionSheet.openBy(oAvatar);
        },

       onLogout: function () {
    // Show confirmation dialog
    MessageBox.confirm("Are you sure you want to log out?", {
        title: "Confirm Logout",
        onClose: function (oAction) {
            if (oAction === MessageBox.Action.OK) {
                // 1. Get the router instance
                var oRouter = this.getOwnerComponent().getRouter();
                
                // 2. Show goodbye message
                MessageToast.show("Logging out...");

                // 3. Navigate back to Login (RouteView1)
                oRouter.navTo("RouteView1");
            }
        }.bind(this) // .bind(this) is critical to access the router inside the function
    });
}

    });
});
