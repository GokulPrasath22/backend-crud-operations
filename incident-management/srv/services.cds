using { sap.capire.incidents as my } from '../db/schema';

// 1. ADD THIS LINE: Import the external Business Partner service
// (Ensure the path matches your srv/external folder)
using { API_BUSINESS_PARTNER as S4 } from './external/API_BUSINESS_PARTNER';

/**
 * Service used by support personell...
 */
service ProcessorService { 
    entity Incidents as projection on my.Incidents actions {
        action addConversation(message: String);
        action deleteConversation(messageID: UUID);
    };
    @readonly
    entity Customers as projection on my.Customers;
    annotate ProcessorService.Incidents with @odata.draft.enabled; 
}

service sensorData {
    @readonly entity CustomerLocations as select from my.OperatedIn {
        *,
        location.temperature 
    };

    function updateTemperature(city: String(20)) returns Decimal;
}

service BusinessService {
    // 2. FIX THIS LINE: Change 'my.A_BusinessPartner' to 'S4.A_BusinessPartner'
    entity A_BusinessPartner as projection on S4.A_BusinessPartner {
        key BusinessPartner, 
        Customer, 
        BusinessPartnerFullName, 
        BusinessPartnerGrouping,
        BusinessPartnerUUID, 
        OrganizationBPName1
    }
}

service MediaService {
  entity MediaFile as projection on my.MediaFile;
}

service AdminService {
    entity Customers as projection on my.Customers;
    entity Incidents as projection on my.Incidents;
    entity Authors as projection on my.Authors;
}