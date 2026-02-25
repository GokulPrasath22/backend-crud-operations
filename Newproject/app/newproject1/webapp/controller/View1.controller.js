sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (Controller, MessageToast, MessageBox) {
    "use strict";

    return Controller.extend("newproject1.controller.View1", {

        onLogin: function () {
            const oView = this.getView();
            const sEmail = this.byId("emailInput").getValue();
            const sPassword = this.byId("passwordInput").getValue();
            const oRouter = this.getOwnerComponent().getRouter();

            if (!sEmail || !sPassword) {
                MessageBox.error("Please enter both Email and Password.");
                return;
            }

            const oModel = oView.getModel();
            const oActionContext = oModel.bindContext("/login(...)");

            oActionContext.setParameter("email", sEmail);
            oActionContext.setParameter("password", sPassword);

            oView.setBusy(true);

            oActionContext.execute().then(function () {
                oView.setBusy(false);
                const oUser = oActionContext.getBoundContext().getObject();
                MessageToast.show("Welcome back, " + (oUser.email || sEmail));
                oRouter.navTo("RouteView2");
            }.bind(this)).catch(function (oError) {
                oView.setBusy(false);
                
                MessageBox.error("Login Failed. Please check your details and try again.", {
                    onClose: function () {
                        // Focus back so user can retry
                        this.byId("emailInput").setValue(""); 
                        this.byId("passwordInput").setValue(""); 
                        this.byId("passwordInput").focus();
                    }.bind(this)
                });
            }.bind(this)); // Fixed brackets here
        }
    });
});