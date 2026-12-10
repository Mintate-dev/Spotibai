# HOPE, Inc. ERP — Sprint 2 Planning Notes and Board

**Task ID:** S2-SM-01  
**Role:** Scrum Master  
**Sprint:** Sprint 2  
**Duration:** Weeks 3–4  
**Related GitHub Issue:** #58  
**Branch:** `docs/s2-sm-01`

---

## 1. Introduction

This document establishes the Sprint 2 planning notes, sprint goal, task assignments, user stories, acceptance criteria, dependencies, and tracking board for the HOPE, Inc. ERP project.

Sprint 2 continues the development of the ERP system by focusing on Customer Management and Product Management, including product price history and related access permissions.

The Scrum Master will coordinate the team, monitor progress, identify blockers, and ensure that the sprint deliverables follow the Student Guide and approved project decisions.

## 2. Sprint 2 Goal

The goal of Sprint 2 is to develop and validate the Customer Management and Product Management modules.

The sprint will focus on:

- Displaying and searching customer records.
- Adding and editing customer information.
- Implementing customer soft delete and restore.
- Displaying and searching product records.
- Adding and editing product information.
- Implementing product soft delete and restore.
- Managing product price history.
- Displaying the correct current product price.
- Applying the required permissions to customer and product actions.
- Testing the completed customer and product functionality.

## 3. Sprint Schedule

Sprint 2 covers two weeks, divided into ten working days.

| Week | Sprint Days | Main Focus |
|---|---|---|
| Week 3 | Days 1–5 | Sprint planning, customer module, product interface designs, initial testing |
| Week 4 | Days 6–10 | Product CRUD, price history, permissions, regression testing, sprint review |

## 4. Sprint 2 Deliverables

| Area | Expected Deliverable |
|---|---|
| Customer Management | Customer list, search, filter, create, edit, soft delete, and restore |
| Product Management | Product list, search, filter, create, edit, soft delete, and restore |
| Price History | Add, edit, delete, and view product price history with effective dates |
| Current Price | Display the applicable current product price |
| Permissions | Enforce individual Add, Edit, and Delete rights |
| UI/UX | Customer and product wireframes, mockups, and interface handoff |
| Testing | Customer, product, price history, soft delete, restore, and regression tests |
| Documentation | Sprint progress, decisions, blockers, and review evidence |

## 5. User Stories and Acceptance Criteria

### Module 1: Customer Management

**Priority:** High

#### User Story 1: View and Search Customers

As an authorized user, I want to view and search customer records so that I can quickly find customer information.

Acceptance Criteria:

- The system displays the customer list.
- Users can search customer records.
- The system filters matching customer information.
- The list displays the required customer information.
- Access is checked according to the user's permissions.

#### User Story 2: Add and Edit Customers

As an authorized user, I want to add and edit customer records so that customer information remains accurate.

Acceptance Criteria:

- Authorized users can add new customer records.
- Required customer fields are validated.
- Authorized users can edit existing customer information.
- The system saves valid changes.
- Unauthorized users cannot perform restricted actions.

#### User Story 3: Soft Delete and Restore Customers

As an authorized user, I want to deactivate and restore customer records so that old customer information is preserved.

Acceptance Criteria:

- Authorized users can soft-delete customer records.
- Soft-deleted customers receive an Inactive status.
- Inactive records are hidden from regular User accounts.
- Admins and Superadmins can view inactive records.
- Authorized administrators can restore inactive customers.
- Existing relationships and historical records are preserved.

### Module 2: Product Management

**Priority:** High

#### User Story 4: View and Search Products

As an authorized user, I want to view and search products so that I can easily find product information.

Acceptance Criteria:

- The system displays active products.
- Users can search product records.
- The product list supports the required filtering.
- The current product price is displayed when available.
- Products without an applicable current price display the appropriate empty value.
- Access follows the assigned permissions.

#### User Story 5: Add and Edit Products

As an authorized user, I want to add and edit product records so that the product catalogue remains updated.

Acceptance Criteria:

- Authorized users can add products.
- Required product fields are validated.
- Authorized users can edit existing products.
- The system saves valid product information.
- Unauthorized users cannot perform restricted actions.

#### User Story 6: Soft Delete and Restore Products

As an authorized user, I want to deactivate and restore product records so that product history and related information are preserved.

Acceptance Criteria:

- Authorized users can soft-delete products.
- Inactive products are hidden from regular User accounts.
- Admins and Superadmins can view inactive products.
- Authorized administrators can restore inactive products.
- The system follows the approved rules for records with active dependent data.

### Module 3: Product Price History

**Priority:** High

#### User Story 7: Manage Product Price History

As an authorized user, I want to manage product price history so that every product price change is recorded with its effective date.

Acceptance Criteria:

- Authorized users can view product price history.
- Authorized users can add a price record.
- Authorized users can edit a price record.
- Authorized users can delete a price record when permitted.
- Each price record includes an effective date.
- Price values are validated.
- Changes follow the approved database relationships and permissions.

#### User Story 8: Display Current Product Price

As a user, I want to see the current price of a product so that I can view its applicable selling price.

Acceptance Criteria:

- The system checks the product's price history.
- The current price uses the latest effective date that is not in the future.
- Future-effective prices are not displayed as the current price.
- Products without an applicable price display the appropriate empty value.
- Price information is consistent with the database records.

## 6. Sprint 2 Task Assignments

The following assignments follow the project task plan.

### 6.1 Scrum Master

| Task ID | Deliverable | Due |
|---|---|---|
| S2-SM-01 | Sprint 2 planning notes and board | Day 1 |
| S2-SM-02 | Follow up Sprint 1 retrospective actions | Day 3 |
| S2-SM-03 | Mid-sprint check and impediment log | Day 5 |
| S2-SM-04 | Update velocity and burndown | Day 8 |
| S2-SM-05 | Sprint 2 review and retrospective report | Day 10 |

### 6.2 UI/UX Designer

| Task ID | Deliverable | Due |
|---|---|---|
| S2-UIX-01 | Customer module wireframes | Day 2 |
| S2-UIX-02 | Product and price history wireframes | Day 3 |
| S2-UIX-03 | High-fidelity mockups and handoff notes | Day 5 |
| S2-UIX-04 | Empty, error, and confirm-delete states | Day 7 |

### 6.3 DB Admin

The DB Admin coordinates database requirements, validates the existing schema, and supports the customer and product module dependencies.

Expected coordination:

- Confirm the CUSTOMER table structure.
- Confirm the PRODUCT table structure.
- Verify PRICEHIST relationships and effective-date requirements.
- Validate status and soft-delete rules.
- Verify database constraints and data integrity.
- Coordinate database changes with the Developer.

**Note:** Follow the specific DB Admin GitHub Issues for assigned database deliverables.

### 6.4 Developer

| Task ID | Deliverable | Due |
|---|---|---|
| S2-DEV-01 | Customer list with search and filter | Day 2 |
| S2-DEV-02 | Customer create and edit form | Check assigned issue |
| S2-DEV-03 | Customer soft delete and restore | Check assigned issue |
| S2-DEV-04 | Product list with search and filter | Check assigned issue |
| S2-DEV-05 | Product create and edit form | Day 6 |
| S2-DEV-06 | Product soft delete and restore | Day 7 |
| S2-DEV-07 | Price history management | Day 8 |
| S2-DEV-08 | Current-price display and per-action rights checks | Day 9 |

### 6.5 Tester

Expected testing activities:

- Customer module test cases.
- Product and price history test cases.
- Customer and product soft-delete and restore tests.
- Permission tests for customer and product actions.
- Sprint 1 regression testing.
- Bug reporting and fix verification.

The Tester must coordinate with the Developer to validate completed functionality.

## 7. Sprint Dependencies

| Dependency | Required Coordination |
|---|---|
| Database schema | DB Admin must confirm the required tables and relationships |
| Customer interface | UI/UX Designer provides approved designs to the Developer |
| Product interface | UI/UX Designer provides product and price history designs |
| Price history | Developer must use the approved PRICEHIST structure |
| Authentication | Protected actions must use the existing authentication system |
| Permissions | Developer and Tester verify individual action rights |
| Testing | Tester validates features after implementation |
| Integration | Scrum Master coordinates cross-role dependencies |

## 8. Sprint Board

The GitHub Project board will use the following columns:

| Column | Description |
|---|---|
| Backlog | Tasks planned for future work |
| Todo | Tasks ready to begin |
| In Progress | Tasks currently being worked on |
| Review | Tasks awaiting Pull Request review |
| Testing | Tasks undergoing validation |
| Done | Tasks that meet the Definition of Done |

Each issue should contain:

- Task ID
- Task title
- Assigned role
- Sprint label
- Priority
- Acceptance criteria
- Due date
- Dependencies

## 9. Sprint Monitoring Plan

The Scrum Master will monitor Sprint 2 using these activities:

### Sprint Day 1: Planning

- Confirm the Sprint 2 goal.
- Review the Sprint 2 backlog.
- Confirm role assignments.
- Identify task dependencies.
- Update the GitHub Project board.

### Sprint Day 2–4: Initial Development

- Monitor customer and product interface progress.
- Check development task updates.
- Follow up on database dependencies.
- Record blockers and decisions.
- Coordinate design handoffs.

### Sprint Day 5: Mid-Sprint Check

- Review completed and ongoing tasks.
- Identify delayed tasks.
- Update the impediment log.
- Confirm the remaining sprint priorities.

### Sprint Day 6–9: Continued Development and Testing

- Monitor product and price history development.
- Verify permissions and integration progress.
- Coordinate testing and bug fixes.
- Update task statuses.
- Record progress and remaining work.

### Sprint Day 10: Sprint Review and Retrospective

- Review completed deliverables.
- Evaluate the Sprint 2 goal.
- Gather team feedback.
- Document unfinished tasks.
- Record improvements for Sprint 3.

## 10. Risks and Impediments

| ID | Potential Risk | Impact | Proposed Action |
|---|---|---|---|
| RISK-01 | Database structure does not match application requirements | High | Coordinate with DB Admin |
| RISK-02 | UI/UX handoff is delayed | Medium | Confirm design deadlines |
| RISK-03 | Incorrect current-price calculation | High | Validate effective-date logic |
| RISK-04 | Missing action permissions | High | Coordinate Developer and Tester validation |
| RISK-05 | Soft-delete behavior affects dependent records | High | Verify approved deletion rules |
| RISK-06 | Testing is delayed | Medium | Coordinate testing as features become available |

These are potential risks and must be updated based on actual team findings.

## 11. Definition of Done

A Sprint 2 task can be marked Done when:

- [ ] The assigned deliverable is completed.
- [ ] All applicable acceptance criteria are satisfied.
- [ ] The work follows the Student Guide and approved requirements.
- [ ] Relevant testing and validation are completed.
- [ ] Test results or evidence are recorded.
- [ ] No unrelated files or secrets are included.
- [ ] The Pull Request has been reviewed and approved.
- [ ] The related GitHub Issue contains the Pull Request link.
- [ ] Required documentation is updated.

## 12. Sprint 2 Planning Decisions

| Decision Area | Planned Decision |
|---|---|
| Sprint goal | Customer and Product Management development and validation |
| Main development scope | Customer records, product records, and price history |
| UI/UX priority | Customer and product interfaces |
| Database priority | Verify existing customer, product, and price history structures |
| Testing priority | Customer, product, price history, and permissions |
| Progress tracking | GitHub Project board and task Issues |
| Review process | Pull Request review and acceptance criteria verification |

Final changes must be recorded in GitHub after team confirmation.

## 13. Completion Checklist

- [ ] Sprint 2 goal documented.
- [ ] Sprint schedule established.
- [ ] Customer Management user stories documented.
- [ ] Product Management user stories documented.
- [ ] Price history requirements documented.
- [ ] Acceptance criteria defined.
- [ ] Team task assignments reviewed.
- [ ] Dependencies documented.
- [ ] Sprint board structure established.
- [ ] Sprint monitoring schedule established.
- [ ] Risks and impediments documented.
- [ ] Team coordination completed.
- [ ] Pull Request created and linked to Issue #58.

## 14. Completion Notes

**Task ID:** S2-SM-01

**Deliverable:** Sprint 2 Planning Notes and Board.

**Pull Request Link:** To be added after submission.

**Validation Evidence:** Sprint 2 planning document, module user stories, acceptance criteria, task assignments, dependency list, and sprint monitoring plan.

**Blockers or Follow-up Issues:** Confirm the plan with the assigned team members and update the board according to actual progress.

---

**Prepared by:** Scrum Master  
**Project:** HOPE, Inc. ERP  
**Sprint:** Sprint 2  
**Related GitHub Issue:** #58  
**File:** `docs/ScrumMaster/S2-SM-01_Sprint_2_Planning_and_Board.md`