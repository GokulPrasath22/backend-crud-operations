using { cuid, managed, sap.common.CodeList } from '@sap/cds/common';
namespace sap.capire.incidents; 

/**
* Incidents created by Customers.
*/
@odata.draft.bypass
entity Incidents : cuid, managed  {  
customer     : Association to Customers;
email        : String @assert.format: '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$';
title        : String  @title: 'Title';
urgency        : Association to Urgency default 'M';
status         : Association to Status default 'N';
conversation  : Composition of many {
    key ID    : UUID;
    timestamp : type of managed:createdAt;
    author    : type of managed:createdBy;
    message   : String;
};
}

/**
* Customers entitled to create support Incidents.
*/
entity Customers : managed { 
key ID        : String;
firstName     : String;
lastName      : String;
name          : String = trim(firstName ||' '|| lastName);
email         : EMailAddress;
phone         : PhoneNumber;
incidents     : Association to many Incidents on incidents.customer = $self;
creditCardNo  : String(16) @assert.format: '^[1-9]\d{15}$';
addresses     : Composition of many Addresses on addresses.customer = $self;
}

entity Addresses : cuid, managed {
customer      : Association to Customers;
city          : String;
postCode      : String;
streetAddress : String;
}

entity Status : CodeList {
key code: String enum {
    new = 'N';
    assigned = 'A'; 
    in_process = 'I'; 
    on_hold = 'H'; 
    resolved = 'R'; 
    closed = 'C'; 
};
criticality : Integer;
}

entity Urgency : CodeList {
key code: String enum {
    high = 'H';
    medium = 'M'; 
    low = 'L'; 
};
}

type EMailAddress : String;
type PhoneNumber : String;






aspect primary : cuid, managed {}

entity Authors : primary {
    name    : String;
    // Link to the Address entity
    address : Composition of one Addresses1 on address.author = $self;
}

entity Addresses1 : cuid, managed {
    author : Association to Authors;
    street : String;
    // Link to the Town entity
    town   : Composition of one Towns on town.address = $self;
}

entity Towns : cuid, managed {
    address : Association to Addresses1;
    name    : String;
    country : String;
}



entity MediaFile : managed {

  key ID       : UUID @(Core.Computed: true);

@Core.ContentDisposition.Filename: fileName
  @Core.MediaType : mediaType
  content   : LargeBinary;


  mediaType : String;
  fileName  : String;
}




type Coordinates : {
    longitude : Decimal(9,6);
    latitude : Decimal(9,6);
};

entity Customer {

    key name :      String(20);
    
}

entity Location {

    key city :          String(20);
        coordinates :   Coordinates;
        temperature :   Decimal;
        temp_unit   :   String(2);  
}

entity OperatedIn {

    key customer : Association to one Customer not null;
        location : Association to one Location not null;
}

