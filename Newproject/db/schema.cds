namespace my.blog;
using { cuid, managed } from '@sap/cds/common';

entity User : cuid, managed {
    username     : String(100);
    @Password // Hints to tools not to display this in logs/UI
    passwordHash : String(256);
    email        : String(100);
    firstName    : String(50); // Added for a "Display Name"
    lastName     : String(50);
    mails        : Composition of many Mail on mails.sender = $self;
}

entity Mail : cuid, managed {
    subject   : String(200);
    body      : LargeString;
    sender    : Association to User;
    recipient : String(100);
    sentAt    : DateTime default $now;
}