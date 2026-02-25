namespace my.blog;
using { my.blog as db } from '../db/schema';

service BlogService {

    @readonly
    entity Users as projection on db.User {
        key ID,
        username,
        email,
        // Concatenating fields to create the missing 'displayName'
        firstName || ' ' || lastName as displayName : String
    }  // Safety first!

    @capabilities: { Insertable: true }
    entity Mails as projection on db.Mail;

    action login(email: String, password: String) returns Users;
}