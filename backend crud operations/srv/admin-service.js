const cds = require("@sap/cds");

module.exports = cds.service.impl(async function () {

    const { Employees } = this.entities;

    this.on("readAllEmployee", async (req) => {
        const employees = await SELECT.from(Employees);
        if (!employees) {
            return [];
        }
        return employees;
    });

this.on("createEmployee", async (req) => {
    const { empID, name, role, salary } = req.data;

    await INSERT.into(Employees).entries({
        ID: empID,
        name: name,
        role: role,
        salary: salary
    });

    return `Employee Created Successfully`;
});


  this.on("updateEmployee", async (req) => {
    const { empID, name, role, salary } = req.data;

    const tx = cds.transaction(req);

    await tx.run(
        UPDATE(Employees)
            .set({ name, role, salary })
            .where({ ID: empID })
    );

    return "Updated Successfully";
});


this.on("deleteEmployee", async (req) => {
        const { empID } = req.data;

        const tx = cds.transaction(req);

        const employee = await tx.run(
            SELECT.one.from(Employees).where({ ID: empID })
        );

        if (!employee) {
            return `Employee with ID ${empID} not found.`;
        }

        await tx.run(
            DELETE.from(Employees).where({ ID: empID })
        );

        return `Employee ${empID} deleted successfully.`;
    });


});