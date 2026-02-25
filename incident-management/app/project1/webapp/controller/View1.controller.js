// sap.ui.define([
//     "sap/ui/core/mvc/Controller"
// ], (Controller) => {
//     "use strict";

//     return Controller.extend("project1.controller.View1", {
//         onInit() {
//         }
//     });
// });
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
    "sap/m/SearchField",
    "sap/m/Text",
    "sap/m/Label",
    "sap/ui/table/Column",
    "sap/m/Column",
    "sap/m/ColumnListItem",
    "sap/ui/model/type/String",
    "sap/ui/export/Spreadsheet" // 15th item
], function (Controller,MessageToast, MessageBox, JSONModel, Filter, FilterOperator, Fragment, SearchField, Text, Label, UIColumn, MColumn, ColumnListItem, TypeString,
    Spreadsheet // 15th item - Now it matches!
) {
    "use strict";

	return Controller.extend("project1.controller.View1", {

// This function runs when you click 'Go'
    onSearch: function () {
        var aTableFilters = [];
        var oView = this.getView();

        // 1. Status Filter (MultiInput)
        // Captures all tokens selected in the Value Help or via suggestions
        var aStatusTokens = oView.byId("whiteSpaces").getTokens();
        if (aStatusTokens.length > 0) {
            var aStatusFilters = aStatusTokens.map(function (oToken) {
                return new Filter("status_code", FilterOperator.EQ, oToken.getKey());
            });
            // Combine multiple Status selections with OR logic (and: false)
            aTableFilters.push(new Filter({
                filters: aStatusFilters,
                and: false
            }));
        }

        // 2. Urgency Filter (MultiComboBox)
        // Captures all selected keys from the dropdown
        var aUrgencyKeys = oView.byId("urgencyFilter").getSelectedKeys();
        if (aUrgencyKeys.length > 0) {
            var aUrgencyFilters = aUrgencyKeys.map(function (sKey) {
                return new Filter("urgency_code", FilterOperator.EQ, sKey);
            });
            // Combine multiple Urgency selections with OR logic (and: false)
            aTableFilters.push(new Filter({
                filters: aUrgencyFilters,
                and: false
            }));
        }

        // 3. Incident Title Filter (Input)
        // Performs a partial text search
        var sTitleValue = oView.byId("filterTitle").getValue();
        if (sTitleValue) {
            aTableFilters.push(new Filter("title", FilterOperator.Contains, sTitleValue));
        }

        // 4. Apply all filters to the Table
        var oTable = oView.byId("incidentsTable");
        var oBinding = oTable.getBinding("items");

        if (oBinding) {
            oBinding.filter(aTableFilters);
        } else {
            console.error("Table binding not found. Please ensure the table id is 'incidentsTable'.");
        }
},

        // This function runs when you click a row in the table
        onItemPress: function (oEvent) {
            var oItem = oEvent.getSource();
            var oRouter = this.getOwnerComponent().getRouter();
            
            // Navigate to the 'RouteDetails' (Make sure this is in manifest.json)
            oRouter.navTo("RouteView2", {
                incidentID: oItem.getBindingContext().getProperty("ID")
            });
        },
        createPress: function () {
            this.getOwnerComponent().getRouter().navTo("RouteView3");
},

       deletePress: function () {
    var oView = this.getView();
    
    // 1. Try standard way
    var oTable = oView.byId("incidentsTable");

    // 2. If standard way fails, search the view for any Table control
    if (!oTable) {
        var aControls = oView.findAggregatedObjects(true, function (oControl) {
            return oControl.isA("sap.m.Table");
        });
        oTable = aControls.length > 0 ? aControls[0] : null;
    }

    // 3. Final Check - if still not found, we can't continue
    if (!oTable) {
        sap.m.MessageBox.error("Table not found. Please check if the ID 'mainIncidentTable' is correct in XML.");
        return;
    }

    var aSelectedItems = oTable.getSelectedItems();

    if (aSelectedItems.length === 0) {
        sap.m.MessageToast.show("Please select at least one item.");
        return;
    }

    // 4. Confirmation and Deletion
    sap.m.MessageBox.confirm("Delete " + aSelectedItems.length + " item(s)?", {
        onClose: function (sAction) {
            if (sAction === sap.m.MessageBox.Action.OK) {
                oView.setBusy(true);

                aSelectedItems.forEach(function (oItem) {
                    oItem.getBindingContext().delete().catch(function (oError) {
                        console.error("Delete failed", oError);
                    });
                });

                // Submit using the group from your manifest.json
                oView.getModel().submitBatch("myManualGroup").then(function () {
                    oView.setBusy(false);
                    sap.m.MessageToast.show("Deleted successfully");
                    oTable.removeSelections();
                }.bind(this)).catch(function () {
                    oView.setBusy(false);
                });
            }
        }.bind(this)
    });
},
            refreshPress: function() {
                this.getView().getModel().refresh();
            },

           onWhitespaceVHRequested: function () {
    var oView = this.getView();

    // 1. Text template with whitespace rendering enabled
    var oTextTemplate = new Text({
        text: { path: 'code' }, 
        renderWhitespace: true
    });

    // 2. Setup the Basic Search field
    this._oBasicSearchField = new SearchField({
        search: function () {
            this.oWhitespaceDialog.getFilterBar().search();
        }.bind(this)
    });

    // 3. Load the Status Value Help Fragment
    if (!this.pWhitespaceDialog) {
        this.pWhitespaceDialog = this.loadFragment({
            name: "project1.view.fragment.ValueHelpDialogFilterbarWith" 
        });
    }

    this.pWhitespaceDialog.then(function (oWhitespaceDialog) {
        this.oWhitespaceDialog = oWhitespaceDialog;
        oView.addDependent(oWhitespaceDialog);

        var oFilterBar = oWhitespaceDialog.getFilterBar();

        // Configure filtering ranges (Conditions Tab)
        oWhitespaceDialog.setRangeKeyFields([{
            label: "Status Code",
            key: "code",
            type: "string",
            typeInstance: new TypeString({}, { maxLength: 1 })
        }]);

        // Set Basic Search
        oFilterBar.setFilterBarExpanded(false);
        oFilterBar.setBasicSearch(this._oBasicSearchField);

        // 4. Setup Table Columns asynchronously
        oWhitespaceDialog.getTableAsync().then(function (oTable) {
            oTable.setModel(oView.getModel());

            // Desktop Table (sap.ui.table.Table)
            if (oTable.bindRows) {
                oTable.removeAllColumns();
                oTable.addColumn(new UIColumn({
                    label: new Label({ text: "Status Code" }),
                    template: oTextTemplate,
                    filterProperty: "code"
                }));

                oTable.addColumn(new UIColumn({
                    label: new Label({ text: "Status Description" }),
                    template: new Text({ wrapping: false, text: "{name}" }),
                    filterProperty: "name"
                }));

                oTable.bindAggregation("rows", {
                    path: "/Status",
                    events: {
                        dataReceived: function () {
                            oWhitespaceDialog.update();
                        }
                    }
                });
            }

            // Mobile Table (sap.m.Table)
            if (oTable.bindItems) {
                oTable.removeAllColumns();
                oTable.addColumn(new MColumn({ header: new Label({ text: "Status Code" }) }));
                oTable.addColumn(new MColumn({ header: new Label({ text: "Description" }) }));
                
                oTable.bindItems({
                    path: "/Status",
                    template: new ColumnListItem({
                        cells: [
                            new Label({ text: "{code}" }),
                            new Label({ text: "{name}" })
                        ]
                    }),
                    events: {
                        dataReceived: function () {
                            oWhitespaceDialog.update();
                        }
                    }
                });
            }
            oWhitespaceDialog.update();
        }.bind(this));

        // 5. SAFETY CHECK: Get reference to MultiInput before setting tokens
        this._oWhiteSpacesInput = oView.byId("whiteSpaces");

        if (this._oWhiteSpacesInput) {
            oWhitespaceDialog.setTokens(this._oWhiteSpacesInput.getTokens());
        } else {
            console.error("MultiInput with ID 'whiteSpaces' was not found. Check your XML view for id='whiteSpaces'");
        }

        oWhitespaceDialog.open();
    }.bind(this));
},

        // Handler for "OK" button in Value Help
        onValueHelpWithSuggestionsOkPress: function (oEvent) {
            var aTokens = oEvent.getParameter("tokens");
            
            // 1. Get the MultiInput reference again to be safe
            var oMultiInput = this.getView().byId("whiteSpaces");
            
            if (oMultiInput) {
                oMultiInput.setTokens(aTokens);
            } else {
                console.error("MultiInput 'whiteSpaces' not found.");
            }

            // 2. Get the Dialog reference from the event source if the global variable is null
            var oDialog = oEvent.getSource();
            if (oDialog && oDialog.close) {
                oDialog.close();
            } else if (this.oWhitespaceDialog) {
                this.oWhitespaceDialog.close();
            }
        },

        // Handler for "Cancel" button
        onValueHelpWithSuggestionsCancelPress: function (oEvent) {
            // Get the Dialog reference from the event source (the button's parent dialog)
            var oDialog = oEvent.getSource();
            
            if (oDialog && oDialog.close) {
                oDialog.close();
            } else if (this.oWhitespaceDialog) {
                this.oWhitespaceDialog.close();
            }
        },
        onFilterBarWithSuggestionsSearch: function (oEvent) {
            var sSearchQuery = this._oBasicSearchField.getValue(),
                aFilters = [];

            if (sSearchQuery) {
                // Create an OR filter for both 'code' and 'name'
                aFilters.push(new Filter({
                    filters: [
                        new Filter("code", FilterOperator.Contains, sSearchQuery),
                        new Filter("name", FilterOperator.Contains, sSearchQuery)
                    ],
                    and: false // This makes it an OR search
                }));
            }

            // Apply the filter to the Table inside the Value Help Dialog
            this.oWhitespaceDialog.getTableAsync().then(function (oTable) {
                var oBinding = oTable.getBinding("rows") || oTable.getBinding("items");
                if (oBinding) {
                    oBinding.filter(aFilters);
                }
            }.bind(this));
},

	onExport: function () {
    var oTable = this.getView().byId("incidentsTable");

    if (!oTable) {
        MessageToast.show("Export failed: Table 'incidentsTable' not found.");
        return;
    }

    var oRowBinding = oTable.getBinding("items");

    if (!oRowBinding) {
        MessageToast.show("Export failed: No data binding found.");
        return;
    }

    // 1. Get Column Configuration
    var aCols = this.createColumnConfig();

    // 2. Define Settings (Fixed for MockServer/JSON)
    var oSettings = {
        workbook: {
            columns: aCols,
            hierarchyLevel: "Level"
        },
        // We wrap the binding in a data source object to provide the 'count'
        dataSource: {
            type: "odata",
            dataUrl: oRowBinding.getDownloadUrl ? oRowBinding.getDownloadUrl() : null,
            serviceUrl: this.getView().getModel().getServiceUrl ? this.getView().getModel().getServiceUrl() : "",
            headers: oRowBinding.getModel().getHeaders ? oRowBinding.getModel().getHeaders() : {},
            count: oRowBinding.getLength(), // This specifically fixes the 'count' error
            useBatch: true
        },
        fileName: "Incidents_Export.xlsx",
        worker: false 
    };

    // 3. Initialize and build
    var oSheet = new Spreadsheet(oSettings);
    oSheet.build()
        .then(function() {
            MessageToast.show("Export successful");
        })
        .finally(function () {
            oSheet.destroy();
        });
},

createColumnConfig: function() {
    return [
        {
            label: 'Incident Title',
            property: 'title',
            type: 'string'
        },
        {
            label: 'Customer ID',
            property: 'customer_ID',
            type: 'string'
        },
        {
            label: 'Urgency',
            property: 'urgency_code',
            type: 'string'
        },
        {
            label: 'Status Code',
            property: 'status_code',
            type: 'string'
        }
    ];
}
	});
});
