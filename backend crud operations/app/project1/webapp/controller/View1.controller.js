sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], (Controller, JSONModel, MessageToast, MessageBox) => {
    "use strict";

    return Controller.extend("project1.controller.View1", {
        onInit() {
            var jsonmodel = new JSONModel({
                Employees: []
            });
            this.getView().setModel(jsonmodel , "empModel");
            this._readallEmployeeByAction();
        },
          
    _readallEmployeeByAction: async function () {
    var oModel = this.getOwnerComponent().getModel();

    try {

        // Action binding
        var oActionBinding = oModel.bindContext("/readAllEmployee(...)");

        // Execute action
        await oActionBinding.execute();

        // Get returned employee object
        var oEmployee = oActionBinding.getBoundContext().getObject();

        console.log("Employee:", oEmployee);

        let empmodel = this.getView().getModel("empModel")
        empmodel.setProperty("/Employees",oEmployee.value);

    } catch (err) {
        console.log(err);
        MessageToast.show("Read Employee Failed");
    }
},

onCreate: function () {
    var oModel = this.getOwnerComponent().getModel(); // OData V4 Model
    var sEmpID = this.byId("empIdInput").getValue();
    var sName = this.byId("nameInput").getValue();
    var sRole = this.byId("roleInput").getValue();
    var iSalary = this.byId("salaryInput").getValue();

    if (!sEmpID || !sName || !sRole || !iSalary) {
        sap.m.MessageToast.show("Please enter Employee ID");
        return;
    }

    // Action call
    var oAction = oModel.bindContext("/createEmployee(...)");

    oAction.setParameter("empID", sEmpID);
    oAction.setParameter("name", sName);
    oAction.setParameter("role", sRole);
    oAction.setParameter("salary", iSalary);

    oAction.execute()
        .then(() => {
            sap.m.MessageToast.show("Employee Created Successfully!");
            this._readallEmployeeByAction();   // ✅ works now
        })
        .catch((oError) => {
            sap.m.MessageBox.error("Error: " + oError.message);
        });
},


  onUpdate: function () {
    var oModel = this.getOwnerComponent().getModel();
    var oTable = this.byId("empTable");

    var oSelectedItem = oTable.getSelectedItem();

    if (!oSelectedItem) {
        sap.m.MessageToast.show("Please select a row!");
        return;
    }

    var oCells = oSelectedItem.getCells();

    var empID = oCells[0].getText();
    var name = oCells[1].getValue();
    var role = oCells[2].getValue();
    var salary = parseInt(oCells[3].getValue(), 10);

    var oAction = oModel.bindContext("/updateEmployee(...)");

    oAction.setParameter("empID", empID);
    oAction.setParameter("name", name);
    oAction.setParameter("role", role);
    oAction.setParameter("salary", salary);

    oAction.execute()
        .then(() => {
            sap.m.MessageToast.show("Employee Updated Successfully!");
            this._readallEmployeeByAction(); 
            oTable.removeSelections(true);
        })
        
        .catch(function (oError) {
            console.log(oError);
            sap.m.MessageBox.error("Update Failed!");
        });
},

onDelete: function () {
    var oModel = this.getOwnerComponent().getModel();
    var oTable = this.byId("empTable");

    var oSelectedItem = oTable.getSelectedItem();

    if (!oSelectedItem) {
        sap.m.MessageToast.show("Please select a row to delete!");
        return;
    }

    var oCells = oSelectedItem.getCells();
    var empID = oCells[0].getText(); // ID column

    var oAction = oModel.bindContext("/deleteEmployee(...)");

    oAction.setParameter("empID", empID);

    oAction.execute()
        .then(() => {
            sap.m.MessageToast.show("Employee Deleted Successfully!");
            oModel.refresh(); // refresh table
            this._readallEmployeeByAction();
        })
        
        .catch(function (oError) {
            console.log(oError);
            sap.m.MessageBox.error("Delete Failed!");
        });
}



  });
});