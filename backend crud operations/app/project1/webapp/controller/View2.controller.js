sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast"
], function (Controller, JSONModel, Fragment, MessageToast) {
    "use strict";

    return Controller.extend("project1.controller.View2", {

        onInit: function () {
            var oJsonModel = new JSONModel();
            this.getView().setModel(oJsonModel, "teamModel");

            this._refreshData();
        },

        _refreshData: async function () {
            try {
                var oModel = this.getOwnerComponent().getModel(); // OData V4 model

                var oBinding = oModel.bindList("/TeamMembers", null, null, null, {
                    $expand: "appointments"
                });

                var aContexts = await oBinding.requestContexts();
                var aData = aContexts.map(ctx => ctx.getObject());

                console.log("TeamMembers Data:", aData);

                this.getView().getModel("teamModel").setData({
                    TeamMembers: aData
                });

            } catch (err) {
                console.error("Error reading TeamMembers:", err);
            }
        },


        onMemberSelect: function (oEvent) {
    // Get the array of selected rows
    var aRows = oEvent.getParameter("rows");

    // Safety Check: Ensure a row was actually selected
    if (aRows && aRows.length > 0) {
        var oSelectedRow = aRows[0];
        var oBindingContext = oSelectedRow.getBindingContext();

        // Safety Check: Ensure the row has data bound to it
        if (oBindingContext) {
            this._sSelectedMemberID = oBindingContext.getProperty("ID");
            var sName = oBindingContext.getProperty("name");
            sap.m.MessageToast.show("Selected Member: " + sName);
        }
    } else {
        // This handles cases where the user clicks away or deselects
        this._sSelectedMemberID = null;
    }
},

    onCreateAppointment: async function () {
        // Validation: Ensure a row was selected first
        if (!this._sSelectedMemberID) {
            sap.m.MessageToast.show("Please select a team member from the calendar first.");
            return;
        }

        if (!this.oDialog) {
            this.oDialog = await sap.ui.core.Fragment.load({
                id: this.getView().getId(),
                name: "project1.view.fragments.CreateAppointmentDialog",
                controller: this
            });
            this.getView().addDependent(this.oDialog);
        }

        this.oDialog.open();

        // Auto-fill the Member ID input with the ID we captured earlier
        // We also make it non-editable so the user doesn't accidentally change the UUID
        var oIdInput = this.byId("memberIdInput");
        oIdInput.setValue(this._sSelectedMemberID);
        oIdInput.setEditable(false); 
    },

    onSaveAppointment: function () {
        var oView = this.getView();
        var oModel = oView.getModel();
        var oDialog = this.byId("createDialog");

        // Collect data
        var oNewAppointmentData = {
            memberID_ID: this.byId("memberIdInput").getValue(),
            title: this.byId("titleInput").getValue(),
            startDate: this.byId("startDateInput").getDateValue(),
            endDate: this.byId("endDateInput").getDateValue(),
            type: this.byId("typeInput").getValue(),
            info: this.byId("infoInput").getValue()
        };

        oDialog.setBusy(true);

        // Bind to the list and create
        var oListBinding = oModel.bindList("/TeamAppointments");
        var oContext = oListBinding.create(oNewAppointmentData);

        oContext.created().then(function () {
            oDialog.setBusy(false);
            sap.m.MessageToast.show("Appointment Saved Successfully!");
            this.onCloseDialog();
            
            // Refresh calendar rows to show new data
            this.byId("teamCalendar").getBinding("rows").refresh();
            
            // Optional: Clear selection after save
            this._sSelectedMemberID = null;
            this.byId("teamCalendar").setSelectionMode("None");
            this.byId("teamCalendar").setSelectionMode("Single");
        }.bind(this)).catch(function (oError) {
            oDialog.setBusy(false);
            sap.m.MessageToast.show("Error: " + oError.message);
        }.bind(this));
    },

    onCloseDialog: function () {
        if (this.oDialog) {
            this.oDialog.close();
        }
    },

        // onCreateAppointment: async function () {

        //     if (!this.oDialog) {
        //         this.oDialog = await Fragment.load({
        //             id: this.getView().getId(),
        //             name: "project1.view.fragments.CreateAppointmentDialog",
        //             controller: this
        //         });

        //         this.getView().addDependent(this.oDialog);
        //     }

        //     this.oDialog.open();
        // },

        // onCloseDialog: function () {
        //     this.oDialog.close();
        // },


        // onSaveAppointment: function () {
        //     var oView = this.getView();
        //     var oModel = oView.getModel(); // Get your OData V4 ModelmemberIdInput
            
        //     // 1. Collect data from your Fragment IDs
        //     var oNewAppointmentData = {
        //         memberID_ID: this.byId("memberIdInput").getValue(), // Links to TeamMembers
        //         title: this.byId("titleInput").getValue(),
        //         startDate: this.byId("startDateInput").getDateValue(), // Returns JS Date
        //         endDate: this.byId("endDateInput").getDateValue(),
        //         type: this.byId("typeInput").getValue(),
        //         info: this.byId("infoInput").getValue()
        //     };

        //     // 2. Reference the list binding for the entity
        //     var oListBinding = oModel.bindList("/TeamAppointments");

        //     // 3. Set the dialog to busy
        //     var oDialog = this.byId("createDialog");
        //     oDialog.setBusy(true);

        //     // 4. Create the entry
        //     var oContext = oListBinding.create(oNewAppointmentData);

        //     // 5. Handle success/error
        //     oContext.created().then(function () {
        //         oDialog.setBusy(false);
        //         MessageToast.show("Appointment Saved Successfully!");
        //         this.onCloseDialog();
                
        //         // In OData V4, the UI usually updates automatically if the calendar 
        //         // is bound to the same model/path. If not, you can refresh:
        //         this.byId("teamCalendar").getBinding("rows").refresh();
        //     }.bind(this)).catch(function (oError) {
        //         oDialog.setBusy(false);
        //         MessageToast.show("Error: " + oError.message);
        //     }.bind(this));
        // },

        // onCloseDialog: function () {
        //     this.byId("createDialog").close();
        // },


    });
});



// sap.ui.define([
//     "sap/ui/core/mvc/Controller",
//     "sap/ui/model/json/JSONModel",
//     "sap/m/MessageToast",
//     "sap/ui/unified/CalendarAppointment",
//     "sap/m/PlanningCalendarRow",
//     "sap/ui/core/Fragment",
// ], function (Controller, JSONModel, MessageToast, CalendarAppointment, PlanningCalendarRow, Fragment) {
//     "use strict";

//     return Controller.extend("project1.controller.View2", {

//         onInit: function () {
//             this.loadCalendarData();
//         },

//         loadCalendarData: function () {
//             var oData = {
//                 TeamMembers: [
//                     {
//                         name: "Gokul",
//                         position: "Developer",
//                         photo: "sap-icon://employee",
//                         appointments: [
//                             {
//                                 title: "Meeting",
//                                 info: "Daily Standup",
//                                 type: "Type01",
//                                 startDate: new Date(2026, 1, 15, 10, 0),
//                                 endDate: new Date(2026, 1, 15, 11, 0)
//                             },
//                             {
//                                 title: "Work",
//                                 info: "Project Task",
//                                 type: "Type02",
//                                 startDate: new Date(2026, 1, 15, 12, 0),
//                                 endDate: new Date(2026, 1, 15, 14, 0)
//                             }
//                         ]
//                     },
//                     {
//                         name: "Hari",
//                         position: "Tester",
//                         photo: "sap-icon://employee",
//                         appointments: [
//                             {
//                                 title: "Testing",
//                                 info: "Regression",
//                                 type: "Type03",
//                                 startDate: new Date(2026, 1, 15, 9, 0),
//                                 endDate: new Date(2026, 1, 15, 10, 30)
//                             }
//                         ]
//                     }
//                 ]
//             };

//             // Set Model
//             var oModel = new JSONModel(oData);
//             this.getView().setModel(oModel);

//             // Bind PlanningCalendar dynamically
//             this.bindCalendar();
//         },

//         bindCalendar: function () {
//             var oCalendar = this.byId("teamCalendar");
//             oCalendar.removeAllRows(); // clear old rows

//             var aMembers = this.getView().getModel().getProperty("/TeamMembers");

//             aMembers.forEach(function (oMember) {

//                 var oRow = new PlanningCalendarRow({
//                     title: oMember.name,
//                     text: oMember.position,
//                     icon: oMember.photo
//                 });

//                 oMember.appointments.forEach(function (oApp) {

//                     var oAppointment = new CalendarAppointment({
//                         title: oApp.title,
//                         text: oApp.info,
//                         type: oApp.type,
//                         startDate: oApp.startDate,
//                         endDate: oApp.endDate
//                     });

//                     oRow.addAppointment(oAppointment);
//                 });

//                 oCalendar.addRow(oRow);
//             });
//         },

//         onTodayPress: function () {
//             this.byId("teamCalendar").setStartDate(new Date());
//             MessageToast.show("Moved to Today");
//         },

//         onViewChange: function (oEvent) {
//             var sKey = oEvent.getParameter("key");
//             this.byId("teamCalendar").setViewKey(sKey);
//             MessageToast.show("View changed to: " + sKey);
//         },

//         onCreateAppointment: function () {
//             MessageToast.show("Create Appointment Clicked!");
//         },


//          onCreateAppointment: async function () {

//             if (!this.oDialog) {
//                 this.oDialog = await Fragment.load({
//                     id: this.getView().getId(),
//                     name: "project1.view.fragments.CreateAppointmentDialog",
//                     controller: this
//                 });

//                 this.getView().addDependent(this.oDialog);
//             }

//             this.oDialog.open();
//         },

//         onCloseDialog: function () {
//             this.oDialog.close();
//         },

//         onCloseDialog: function () {
//             this.oDialog.close();
//         },

//         onSaveAppointment: async function () {
//             var sMemberID = this.byId("memberIdInput").getValue();
//             var sTitle = this.byId("titleInput").getValue();
//             var dStartDate = this.byId("startDateInput").getDateValue();
//             var dEndDate = this.byId("endDateInput").getDateValue();
//             var sType = this.byId("typeInput").getValue();
//             var sInfo = this.byId("infoInput").getValue();

//             if (!sMemberID || !sTitle || !dStartDate || !dEndDate) {
//                 MessageToast.show("Please fill all required fields!");
//                 return;
//             }

//             var oPayload = {
//                 memberID_ID: sMemberID,   
//                 title: sTitle,
//                 startDate: dStartDate.toISOString(),
//                 endDate: dEndDate.toISOString(),
//                 type: sType,
//                 info: sInfo
//             };

//             try {
//                 const res = await fetch("/odata/v4/your-service-name/TeamAppointments", {
//                     method: "POST",
//                     headers: {
//                         "Content-Type": "application/json"
//                     },
//                     body: JSON.stringify(oPayload)
//                 });

//                 if (!res.ok) {
//                     throw new Error("Failed to create appointment");
//                 }

//                 MessageToast.show("Appointment Created Successfully!");

//                 this.oDialog.close();

//                 // Optional: refresh model / reload calendar
//                 // this.loadCalendarData();

//             } catch (err) {
//                 MessageToast.show("Error: " + err.message);
//             }
//         },

//         onSaveAppointment: async function () {

//     var sMemberID = this.byId("memberIdInput").getValue();
//     var sTitle = this.byId("titleInput").getValue();
//     var dStartDate = this.byId("startDateInput").getDateValue();
//     var dEndDate = this.byId("endDateInput").getDateValue();
//     var sType = this.byId("typeInput").getValue();
//     var sInfo = this.byId("infoInput").getValue();

//     if (!sMemberID || !sTitle || !dStartDate || !dEndDate) {
//         sap.m.MessageToast.show("Please fill all required fields!");
//         return;
//     }

//     // Payload for CAP Entity
//     var oPayload = {
//         title: sTitle,
//         startDate: dStartDate.toISOString(),
//         endDate: dEndDate.toISOString(),
//         type: sType,
//         info: sInfo,
//         memberID_ID: sMemberID   // association foreign key
//     };

//     try {
      
//         const res = await fetch("/odata/v4/TeamService/TeamAppointments", {
//             method: "POST",
//             headers: {
//                 "Content-Type": "application/json"
//             },
//             body: JSON.stringify(oPayload)
//         });

//         if (!res.ok) {
//             throw new Error("Appointment creation failed");
//         }

//         const oCreated = await res.json();

//         sap.m.MessageToast.show("Appointment Created Successfully!");

       
//         this.addAppointmentToCalendar(sMemberID, oCreated);

//         // Close dialog
//         this.oDialog.close();

//         // Clear fields
//         this.byId("memberIdInput").setValue("");
//         this.byId("titleInput").setValue("");
//         this.byId("startDateInput").setValue(null);
//         this.byId("endDateInput").setValue(null);
//         this.byId("typeInput").setValue("");
//         this.byId("infoInput").setValue("");

//     } catch (err) {
//         sap.m.MessageToast.show("Error: " + err.message);
//     }
// },


//     });
// });