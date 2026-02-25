using { my.db as db } from '../db/schema';

service EmployeeService {

    entity Employees as projection on db.Employees;

    action readAllEmployee() returns  array of Employees;
    
    action readEmployee(empID : UUID) returns Employees;

    action createEmployee(empID:String, name:String, role:String, salary:Integer) returns String;

    action updateEmployee(empID : UUID, name : String, role : String, salary : Integer) returns String;

    action deleteEmployee(empID : UUID) returns String;

}

service TeamService {
    entity TeamMembers as projection on db.TeamMembers;
    entity TeamAppointments as projection on db.TeamAppointments;
}