HOPE, Inc. ERP — Team Working Agreement, Definition of Done, and Role Guide

Task ID: S1-SM-03
Role: Scrum Master
Sprint: Sprint 1
Project Duration: 8 Weeks
Related GitHub Issue: #37

1. Introduction

This document establishes the working agreement, Definition of Done, and role responsibilities of the HOPE, Inc. ERP development team.

Its purpose is to ensure that all team members understand their responsibilities, follow consistent development practices, communicate effectively, and deliver quality work throughout the project.

2. Team Working Agreement

All team members must follow these agreements throughout the project.

2.1 Communication

Team members must communicate project updates regularly.

Members must report blockers as soon as possible.

Questions and concerns must be discussed respectfully.

Important decisions must be documented in GitHub.

Team members must respond to messages and review requests within the agreed timeframe.

2.2 Task Management

Every assigned task must have a corresponding GitHub Issue.

Each issue must include a clear task description and acceptance criteria.

Team members must work on their assigned tasks.

Task statuses must be updated as work progresses.

Members must inform the Scrum Master when a task is delayed or blocked.

Dependencies between tasks must be communicated to the affected members.

2.3 GitHub Workflow

The main branch is the primary project branch.

Each task must have its own working branch.

Branch names must follow the team's naming convention.

Commit messages must include the corresponding Task ID.

Changes must be submitted through Pull Requests.

Pull Requests must be reviewed before merging.

Team members must not directly push unfinished work to main.

Merge conflicts and review comments must be resolved before merging.

2.4 Coding and Documentation Standards

Follow the existing project folder structure.

Use consistent naming conventions.

Write readable and maintainable code.

Avoid unnecessary or unrelated changes.

Update documentation when project functionality or requirements change.

Coordinate database changes with the DB Admin.

Follow approved interface designs from the UI/UX Designer.

Never commit passwords, API keys, service-role keys, or environment secrets.

2.5 Team Collaboration

Team members must cooperate when tasks depend on one another.

Members must participate in assigned reviews and testing activities.

Feedback must be constructive and respectful.

Changes affecting other modules must be communicated before implementation.

Team members must help identify and resolve project blockers.

3. Definition of Done

The Definition of Done establishes the conditions that must be satisfied before a task can be considered complete.

3.1 Task Completion

The assigned task has been completed.

All applicable acceptance criteria are satisfied.

The implementation follows approved project requirements.

No unrelated changes are included.

The work is available in the project repository.

3.2 Testing and Validation

Relevant functionality has been tested.

Expected results match actual results.

Identified defects have been fixed or documented.

Required validation evidence has been recorded.

3.3 Code Review and GitHub

Changes have been committed using the correct Task ID.

A Pull Request has been created.

The related GitHub Issue has been linked.

Required team reviews have been completed.

Review feedback has been addressed.

The Pull Request has received the required approval.

The approved Pull Request has been merged.

3.4 Documentation

Relevant documentation has been updated.

Testing results have been recorded.

The Pull Request link is added to the related issue.

Blockers and follow-up actions are documented.

The GitHub Issue status is updated.

A task must not be marked Done if its applicable requirements remain incomplete.

4. Team Role Guide

The HOPE, Inc. ERP team has five primary roles.

4.1 Scrum Master

Main Responsibility: Manage the Scrum process and coordinate the development team.

Tasks and Responsibilities:

Organize and maintain the sprint board.

Monitor task progress and sprint goals.

Coordinate communication between team members.

Identify and help resolve blockers.

Ensure tasks have clear acceptance criteria.

Monitor Pull Requests and issue updates.

Maintain the team's working agreement.

Facilitate sprint planning, review, and retrospective activities.

Ensure completed tasks follow the Definition of Done.

4.2 UI/UX Designer

Main Responsibility: Design the system's interface and user experience.

Tasks and Responsibilities:

Create wireframes and interface designs.

Design page layouts and navigation.

Establish consistent colors, typography, and components.

Plan user workflows.

Ensure the interface is understandable and easy to use.

Coordinate designs with the Developer.

Review implemented interfaces against approved designs.

Document design decisions and updates.

4.3 DB Admin

Main Responsibility: Design and maintain the project's database.

Tasks and Responsibilities:

Create and maintain database tables.

Define primary keys and foreign keys.

Establish database relationships.

Prepare database scripts and migrations.

Maintain data integrity and validation rules.

Prepare sample data for testing.

Coordinate database changes with the Developer.

Document database structures and modifications.

Review database-related changes.

4.4 Developer

Main Responsibility: Develop and integrate the ERP system.

Tasks and Responsibilities:

Implement frontend and backend functionality.

Connect the application to Supabase.

Develop the required ERP modules.

Implement authentication and authorization.

Follow approved database structures and interface designs.

Fix bugs and resolve development issues.

Maintain readable and organized code.

Submit changes through Pull Requests.

Coordinate with the Tester during validation.

4.5 Tester

Main Responsibility: Verify that the system works according to its requirements.

Tasks and Responsibilities:

Prepare test cases based on acceptance criteria.

Test implemented features.

Compare expected and actual results.

Identify and document defects.

Report issues to the Developer.

Retest corrected functionality.

Record testing evidence.

Verify that completed tasks satisfy their acceptance criteria.

Coordinate testing results with the Scrum Master.

5. Pull Request Review Responsibilities

Each role contributes to the review process according to its responsibilities.

Role

Review Responsibilities

Scrum Master

Checks task scope, acceptance criteria, and documentation

UI/UX Designer

Checks interface consistency and approved designs

DB Admin

Checks database structure, relationships, and data integrity

Developer

Checks code quality, functionality, and integration

Tester

Checks functionality and testing evidence

All required approvals must be obtained before merging a Pull Request.

6. Conflict and Blocker Resolution

When a disagreement, technical issue, or blocker occurs, the team must follow this process:

Identify and explain the problem.

Discuss the issue with the affected team members.

Review the approved requirements and project documentation.

Evaluate possible solutions and their impact on other tasks.

Agree on the appropriate solution.

Record important decisions in the relevant GitHub Issue or Pull Request.

Inform the Scrum Master if the issue affects the sprint schedule.

The Scrum Master coordinates unresolved issues and helps the team maintain progress toward the sprint goal.

7. Team Accountability

Every team member is responsible for:

Completing assigned tasks within the agreed schedule.

Maintaining accurate GitHub task statuses.

Communicating progress and blockers.

Following the team's working agreement.

Participating in reviews and testing when required.

Maintaining project documentation.

Respecting other members' responsibilities.

Meeting the Definition of Done before requesting task completion.

8. Working Agreement Review and Approval

All team members are expected to read and follow this working agreement.

The agreement may be updated when the team identifies improvements or changes in project requirements.

Team Role

Acknowledgment Status

Scrum Master

Pending

UI/UX Designer

Pending

DB Admin

Pending

Developer

Pending

Tester

Pending

Note: Team acknowledgment must be completed by the actual team members. Do not mark approval as completed until it has been confirmed.

9. Completion Checklist

Team communication rules documented.

Task management procedures established.

GitHub workflow and branching rules documented.

Coding and documentation standards established.

Definition of Done established.

Responsibilities of all five roles documented.

Pull Request review responsibilities established.

Conflict resolution process documented.

Team working agreement reviewed.

Pull Request created and linked to Issue #37.

10. Completion Notes

Task ID: S1-SM-03

Deliverable: Team Working Agreement, Definition of Done, and Role Guide.

Pull Request Link: To be added after submission.

Validation Evidence: Completed Markdown documentation covering team agreements, completion standards, and role responsibilities.

Blockers or Follow-up: Obtain team acknowledgment and review the working agreement with all assigned roles.

Prepared by: Scrum Master
Project: HOPE, Inc. ERP
Repository: Hope-Inc.-
File: docs/ScrumMaster/S1-SM-03_Team_Working_Agreement.md