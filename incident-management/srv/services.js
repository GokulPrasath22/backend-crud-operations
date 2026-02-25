const cds = require('@sap/cds')

class ProcessorService extends cds.ApplicationService {
    /** Registering custom event handlers */
    init() {
        const { Incidents } = this.entities;

        // --- Event Handlers ---
        this.before("UPDATE", "Incidents", (req) => this.onUpdate(req));
        this.before("CREATE", "Incidents", (req) => this.changeUrgencyDueToSubject(req.data));

        // --- ACTION: Add Conversation ---
        this.on('addConversation', "Incidents", async req => {
            const { message } = req.data;
            const incidentID = req.params[0].ID;

            await INSERT.into('ProcessorService.Incidents.conversation').entries({
                up__ID: incidentID, 
                message: message,
                author: req.user.id, 
                timestamp: new Date().toISOString()
            });

            return { message: "Success" };
        });

        // --- ACTION: Delete Conversation ---
        // This is now correctly inside the init() method
        this.on('deleteConversation', "Incidents", async req => {
            const { messageID } = req.data;
            
            // Delete directly from the DB to bypass draft locking
            await DELETE.from('ProcessorService.Incidents.conversation').where({ ID: messageID });
            
            return { message: "Deleted" };
        });

        return super.init();
    }

    changeUrgencyDueToSubject(data) {
        let urgent = data.title?.match(/urgent/i)
        if (urgent) data.urgency_code = 'H'
        data.email="prasathgokul872@gmail.com"
    }

    /** Custom Validation */
    async onUpdate(req) {
        let closed = await SELECT.one(1).from(req.subject).where`status_code = 'C'`
        if (closed) req.reject(400, `Can't modify a closed incident!`)
    }
}

module.exports = { ProcessorService }


// class AdminService extends cds.ApplicationService {
//     /** Registering custom event handlers */
//     async init() {
//         const { Authors } = this.entities;

//         // Handler for the READ Author entity
//         this.on('READ', 'Authors', async (req, next) => {
//             // Check if this is a standard READ (not a count or specific system query)
//             // If the query already has a 'where' clause for a single ID, we let it pass through
//             if (!req.query.SELECT.columns) {
//                  return next(); 
//             }

//             // 1. Execute the query using path expressions to navigate the 3 entities
//             const authors = await SELECT.from(Authors).columns(a => {
//                 a.name,
//                 a.address.street.as('residence_street'),
//                 a.address.town.name.as('residence_city_name'),
//                 a.address.town.country.as('residence_city_country')
//             });

//             // 2. Format the result into your specific nested JSON structure
//             const result = authors.map(author => ({
//                 name: author.name,
//                 residence: {
//                     street: author.residence_street,
//                     city: {
//                         name: author.residence_city_name,
//                         country: author.residence_city_country
//                     }
//                 }
//             }));

//             return result;
//         });

//         // Always call super.init() at the end to register standard handlers
//         return super.init();
//     }
// }

// module.exports = { AdminService }

// module.exports = cds.services.impl(async function(){
//     const bp = await cds.connect.to('API_BUSINESS_PARTNER');
//     this.on('READ','A_BusinessPartner',async req =>{
//         return bp.run(req.query);
//     })
// })


module.exports = cds.service.impl(async function() {
    
    // --- 1. BUSINESS PARTNER LOGIC ---
    const bp = await cds.connect.to('API_BUSINESS_PARTNER');
    this.on('READ', 'A_BusinessPartner', async (req) => {
        return bp.run(req.query);
    });

    // --- 2. TEMPERATURE LOGIC ---
    const weather = await cds.connect.to('weatherservice');
    this.on('updateTemperature', async (req) => {
        // ... your weather code ...
        return 25.5; // Test value
    });

    // --- 3. CONVERSATION LOGIC ---
    this.on('addConversation', async (req) => {
        // ... logic for incidents ...
    });
});