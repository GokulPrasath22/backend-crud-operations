sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/unified/FileUploaderParameter",
    "sap/m/MessageToast"
], function (Controller, FileUploaderParameter, MessageToast) {
    "use strict";

    return Controller.extend("project1.controller.Media1", {
        
        onInit: function () {
            // 1. Existing Router Logic
            var oRouter = this.getOwnerComponent().getRouter();
            var oRoute = oRouter.getRoute("RouteView4");
            if (oRoute) {
                oRoute.attachPatternMatched(this._onObjectMatched, this);
            }

            // 2. FORCE V2 MODEL TO SMART TABLE
            // This prevents the "getODataEntitySet" error by ensuring the table sees V2, not V4
            var oSmartTable = this.getView().byId("SmartTableId");
            var oMediaModel = this.getOwnerComponent().getModel("media");

            if (oSmartTable && oMediaModel) {
                oSmartTable.setModel(oMediaModel); 
            }
        },
        _onObjectMatched: function (oEvent) {
            // Logic for when the route is reached
            console.log("Route matched");
        },
       onUploadChange: function (oEvent) {
        var oFileUploader = oEvent.getSource();
        var oFile = oEvent.getParameter("files")[0];
        var oMediaModel = this.getView().getModel("media");

    if (!oFile) return;

    oFileUploader.removeAllHeaderParameters();

    // 1. Mandatory CSRF Token
    oFileUploader.addHeaderParameter(new sap.ui.unified.FileUploaderParameter({
        name: "x-csrf-token",
        value: oMediaModel.getSecurityToken()
    }));

    // 2. The SLUG header - This is what CAP uses for the fileName
    // Use the raw file name from the browser's file object
    oFileUploader.addHeaderParameter(new sap.ui.unified.FileUploaderParameter({
        name: "slug",
        value: encodeURIComponent(oFile.name) 
    }));

    // Ensure XHR is used
    oFileUploader.setSendXHR(true);
    oFileUploader.upload();
},

        onUploadCompleted: function (oEvent) {
            var iStatus = oEvent.getParameter("status");
            var oSmartTable = this.getView().byId("SmartTableId");
            var oMediaModel = this.getView().getModel("media");
            var oUploader = this.getView().byId("_IDGenFileUploader");

            if (iStatus === 201 || iStatus === 204) {
                MessageToast.show("File uploaded successfully");

                // ✅ Refresh OData model
                if (oMediaModel) {
                    oMediaModel.refresh(true);
                }

                // ✅ Force SmartTable refresh
                if (oSmartTable) {
                    oSmartTable.rebindTable();
                }

                // Clear uploader
                if (oUploader) {
                    oUploader.clear();
                }
            } else {
                MessageToast.show("Upload failed. Status: " + iStatus);
                console.error("Upload error:", oEvent.getParameter("responseRaw"));
            }
        },
        _onDocumentLinkPress: function (oEvent) {
            const sItem = oEvent.getSource().getBindingContext().getObject();
            var link = document.createElement('a');
            link.href = sItem.__metadata.media_src;   
            link.setAttribute('download', sItem.fileName);  
            document.body.appendChild(link);
            link.click();                             
            document.body.removeChild(link);
}
    });
});