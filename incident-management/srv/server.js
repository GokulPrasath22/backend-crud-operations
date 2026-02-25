const cds = require("@sap/cds");

cds.on("bootstrap", (app) => {
    // Check if the V2 adapter is present before accessing it
    if (cds.cov2ap) {
        cds.cov2ap.before = (req, res, next) => {
            next();
        };
    }
});
