namespace my.db;

entity Employees {
  key ID     : UUID;
      name   : String(100);
      role   : String(50);
      salary : Integer;
}

entity TeamMembers {
  key ID       : UUID;
      name     : String(100);
      role     : String(50);
      position : String(50);
      photo    : String(255);
      appointments : Association to many TeamAppointments
        on appointments.memberID = $self;
}

entity TeamAppointments {
  key ID         : UUID;
      memberID   : Association to TeamMembers;
      title      : String(100);
      startDate  : DateTime;
      endDate    : DateTime;
      type       : String(20); 
      info       : String(255);
}