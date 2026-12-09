HOPE, Inc. ERP — Sprint Board and Module Roadmap

Task ID: S1-SM-02
Role: Scrum Master
Sprint: Sprint 1
Project Duration: 8 Weeks
Deliverable: Sprint board, user stories, acceptance criteria, and six-module sprint mapping

1. Project Overview

This document defines the proposed sprint schedule for the Hope, Inc. ERP project. It organizes the six modules identified in the Student Guide into four two-week sprints.

The sprint board provides:

User stories describing what users need from the system.

Acceptance criteria defining when each story is complete.

Sprint assignments and module priorities.

Dependencies between modules.

A tracking structure for the Scrum team.

2. Eight-Week Sprint Schedule

Sprint

Duration

Main Activities

Sprint 1

Weeks 1–2

Project foundation, database, authentication, Customer and Product foundations

Sprint 2

Weeks 3–4

Customer Management and Product Management

Sprint 3

Weeks 5–6

Human Resources

Sprint 4

Weeks 7–8

Sales Management, Reports, User Management, and final integration

Planning note: This is the proposed allocation for the eight-week project. The team must coordinate task assignments and dependencies with the approved task plan.

3. Six-Module Roadmap

Module

Assigned Sprint

Weeks

Dependencies

Customer Management

Sprint 1–2

Weeks 1–4

Database and authentication

Product Management

Sprint 1–2

Weeks 1–4

Database and price history

Human Resources

Sprint 3

Weeks 5–6

Employee, Job, and Department data

Sales Management

Sprint 4

Weeks 7–8

Customers, Products, Employees, and price history

Reports

Sprint 4

Weeks 7–8

Data from all relevant modules

User Management and Rights

Sprint 4

Weeks 7–8

Authentication, roles, and permissions

4. User Stories and Acceptance Criteria

Module 1: Customer Management

Sprint: Sprint 1–2
Priority: High

User Story 1: View and Search Customers

As an authorized user, I want to view and search customer records so that I can quickly find customer information.

Acceptance Criteria:

The system displays the customer list.

The user can search using customer information.

The system displays matching results.

Only authorized users can access the customer list.

User Story 2: Manage Customer Records

As an authorized user, I want to add, edit, and delete customer records so that customer information stays updated.

Acceptance Criteria:

Authorized users can add new customers.

Authorized users can edit existing customer information.

Deleting a customer changes its status to Inactive instead of permanently removing it.

Admins can view and restore inactive customer records.

Users cannot see inactive records.

Module 2: Product Management

Sprint: Sprint 1–2
Priority: High

User Story 3: View and Search Products

As an authorized user, I want to view and search products so that I can find product information.

Acceptance Criteria:

The system displays active products.

Users can search for products.

The product list displays the current price.

The current price is based on the latest effective date that is not in the future.

User Story 4: Manage Products and Price History

As an authorized user, I want to manage product records and their price history so that product information and prices remain accurate.

Acceptance Criteria:

Authorized users can add and edit products.

Authorized users can soft-delete products.

Authorized users can add and view product price history.

Each price record has an effective date.

The system displays the correct current price based on the effective date.

Module 3: Human Resources

Sprint: Sprint 3
Priority: High

User Story 5: Manage Jobs and Departments

As an authorized user, I want to manage job positions and departments so that employee assignments can be organized.

Acceptance Criteria:

Authorized users can add, view, edit, and delete job records.

Authorized users can add, view, edit, and delete department records.

Required fields are validated.

Existing employee references are preserved.

User Story 6: Manage Employee Records

As an authorized user, I want to manage employee information so that the company can maintain accurate employee records.

Acceptance Criteria:

Authorized users can add and edit employee records.

Employee information includes the required personal and employment details.

The system supports separation dates.

Employee records can be soft-deleted and restored by authorized administrators.

User Story 7: View Employee Job History

As an authorized user with the required permission, I want to view employee job history so that I can track job assignments and salary changes.

Acceptance Criteria:

The system displays an employee's job history.

Job history includes job, department, effective date, and salary.

Salary cannot be negative.

Only users with the required permission can view job history.

Module 4: Sales Management

Sprint: Sprint 4
Priority: High

User Story 8: Create and View Sales Transactions

As an authorized user, I want to create and view sales transactions so that customer purchases can be recorded.

Acceptance Criteria:

The system can create a sales transaction.

Each transaction has a unique transaction number.

The user can select an existing customer and salesperson.

The system displays sales transaction information.

Required fields are validated.

User Story 9: Manage Sales Details

As an authorized user, I want to add, edit, and delete sale details so that each transaction contains the correct products and quantities.

Acceptance Criteria:

Users can select products for a transaction.

Users can enter and update product quantities.

The unit price is retrieved from the price history applicable to the sales date.

The line total is calculated using quantity multiplied by unit price.

The transaction total equals the sum of its detail lines.

Module 5: Reports

Sprint: Sprint 4
Priority: Medium

User Story 10: Generate Business Reports

As an authorized user, I want to view business reports so that I can review company information and sales performance.

Acceptance Criteria:

The system provides the following reports:

Product Master List

Top Products

Active Employees

All Employees

Employee Job History

Top Customers

Top Sales

Report results are based on database records.

Date filters are applied where required.

Each report requires the appropriate permission.

User Story 11: Print and Save Reports

As an authorized user, I want to print or save reports as PDF so that I can keep a copy of the information.

Acceptance Criteria:

Authorized users can open the report preview.

Reports can be printed.

Reports can be saved as PDF.

The report output displays the correct information.

Module 6: User Management and Rights

Sprint: Sprint 4
Priority: High

User Story 12: Manage User Accounts

As an Admin or Superadmin, I want to manage user accounts so that access to the ERP system can be controlled.

Acceptance Criteria:

New registrations receive the User role by default.

Admins can view and manage User accounts.

Admins can block and unblock User accounts.

Blocked users cannot sign in.

Admins cannot view or modify Superadmin accounts.

The system prevents removal or demotion of the last Superadmin.

User Story 13: Assign User Rights

As an Admin or Superadmin, I want to assign module and action permissions so that users can only perform authorized activities.

Acceptance Criteria:

Admins and Superadmins can assign permissions by module.

Permissions cover Customer, Product, Human Resources, Sales, and Reports.

The system supports Add, Edit, Delete, and applicable View permissions.

Module-level All and None options work correctly.

Unauthorized actions are rejected by the server.

Changes to user rights are recorded in the audit log.

5. Cross-Module Dependencies

The following implementation order follows the Student Guide's suggested build sequence.

Order

Development Activity

Reason

1

Database tables, keys, status, and stamp columns

Other modules depend on the database

2

Insert sample data

Allows immediate testing

3

Registration, login, and roles

Every protected screen needs authentication

4

Customer Management

Simplest CRUD module

5

Product Management and price history

Introduces parent-child price records

6

Human Resources

Jobs and departments are needed before dependent employee records

7

Sales Management

Requires customers, employees, and priced products

8

Reports

Uses information from other modules

9

User Management and Rights

Permissions must be connected to earlier screens

6. Sprint Board Tracking

Use the following columns in the GitHub Project board:

Column

Purpose

Backlog

Tasks that have not started

Todo

Tasks ready to be worked on

In Progress

Tasks currently being developed

Review

Tasks waiting for Pull Request review

Testing

Tasks undergoing validation

Done

Tasks that meet the Definition of Done

Each issue should include its Task ID, responsible role, sprint label, priority, and acceptance criteria.

7. Definition of Done

A user story can be marked Done only when:

The required functionality or deliverable is completed.

The implementation follows the Student Guide and approved requirements.

Relevant acceptance criteria are satisfied.

Required testing and validation are completed.

No unrelated files or secrets are included.

The Pull Request has been reviewed and approved.

Evidence and the Pull Request link are recorded in the related issue.

8. Risks and Dependencies

Risk or Dependency

Action

Database changes may affect multiple modules

Coordinate with the DB Admin before implementation

Authentication is required for protected modules

Complete and validate authentication before dependent screens

Sales depends on other modules

Confirm customer, employee, product, and price-history data are available

Reports depend on accurate data

Validate calculations and source records

Permissions affect every module

Coordinate with the Developer and Tester to verify server-side access control

Sprint work may exceed the schedule

Track blockers and discuss scope adjustments with the team

9. Scrum Master Responsibilities

The Scrum Master is responsible for:

Maintaining the sprint board and issue tracking.

Ensuring every user story has clear acceptance criteria.

Coordinating the work of the UI/UX Designer, DB Admin, Developer, and Tester.

Monitoring sprint progress and identifying blockers.

Recording sprint decisions and follow-up actions.

Checking that completed tasks meet the Definition of Done.

10. Completion Checklist

Eight-week project schedule documented.

All six Student Guide modules mapped to sprints.

User stories created for each module.

Acceptance criteria defined for every user story.

Module dependencies documented.

GitHub Project board columns identified.

Definition of Done established.

Risks and blockers documented.

Team review completed.

Pull Request created and linked to Issue #32.

11. Completion Notes

Pull Request Link: To be added after creating the PR.

Validation Evidence: Sprint board, module roadmap, user stories, and acceptance criteria documented in this file.

Blockers or Follow-up: Confirm the proposed sprint allocation with the team and align it with the approved task assignments.

Prepared by: Scrum Master
Project: HOPE, Inc. ERP
Related GitHub Issue: #32
Document: docs/ScrumMaster/S1-SM-02_Sprint_Board.md