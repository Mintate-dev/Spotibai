S1-SM-01 — Repository Setup: Branch Protection, PR and Issue Templates

Project: Hope, Inc. ERP
Task ID: S1-SM-01
Role: Scrum Master
Sprint: Sprint 1 (Week 1)
Due: Sprint Day 1
GitHub Issue: Issue #27
Branch: docs/s1-sm-01
Labels: role:scrum-master, sprint:1
Status: In Progress

1. Objective

The objective of this task is to establish a consistent and organized GitHub repository workflow for the Hope, Inc. ERP development team.

The Scrum Master is responsible for documenting and coordinating the repository setup, including:

Branch protection rules.

Pull Request procedures and review requirements.

Standardized GitHub Issue templates.

Team collaboration and branch management.

Repository documentation and validation.

These practices will help prevent unauthorized changes to the main branch, improve collaboration, maintain code quality, and ensure that all team contributions are properly reviewed before integration.

2. Review of Sprint Goals, Requirements, and Dependencies

Before implementing the repository workflow, the Scrum Master must review the Sprint 1 objectives and the team's approved development practices.

2.1 Sprint Goal

Establish a reliable development workflow that allows all team members and assigned agents to contribute independently while maintaining a stable and organized main branch.

2.2 Repository Requirements

The repository must follow these standards:

The main branch serves as the primary stable branch.

Team members must create separate branches for their assigned tasks.

Direct pushes to main are not permitted.

Changes must be submitted through Pull Requests.

Pull Requests must include a description of the changes and a reference to the related GitHub Issue.

Changes must undergo review before merging.

All completed tasks must have documented evidence.

No passwords, API secrets, service-role keys, or environment files containing credentials may be committed.

2.3 Dependencies

The Scrum Master must coordinate with the following roles:

Role

Responsibility

Coordination Required

Scrum Master

Repository workflow and task coordination

Establish and document GitHub procedures

UI/UX Designer

Interface and design documentation

Ensure design contributions follow the PR workflow

Database Administrator

Database structure and Supabase changes

Ensure database changes receive DBA review

Developer

Website implementation and integration

Ensure feature branches and PRs are used

Tester

Testing and validation

Ensure changes are tested before approval

2.4 Expected Deliverables

Documented branch protection configuration.

Standard Pull Request procedure.

Standardized issue reporting format.

Role-based review responsibilities.

Repository validation checklist.

Recorded decisions, blockers, and follow-up actions.

3. Repository Branch Protection

Branch protection is necessary to prevent unreviewed or incomplete changes from being merged directly into the primary branch.

3.1 Main Branch Protection Rules

The following settings are the proposed baseline for the repository. Confirm them against the Student Guide and the team's approved decisions before applying them.

Setting

Proposed Configuration

Protected branch

main

Require a Pull Request

Enabled

Required approving reviews

At least 1

Dismiss stale approvals

Enabled

Require conversation resolution

Enabled

Require status checks

Only after required checks are established

Allow force pushes

Disabled

Allow branch deletion

Disabled

Require linear history

Enable if compatible with the team's merge policy

3.2 Configuration Procedure

Open the Hope, Inc. ERP repository on GitHub.

Navigate to Settings.

Select Branches or Rules, depending on the GitHub interface.

Create a branch protection rule or ruleset.

Set the target branch to main.

Enable the Pull Request requirement.

Configure the required approval count according to the approved team policy.

Enable conversation resolution.

Disable force pushes and branch deletion.

Save the configuration.

Verify that the protection rule applies to main.

Verification Evidence:

Screenshot of the configured branch protection rule.

Screenshot showing the protected main branch.

Record of the date the configuration was verified.

Configuration Status: Pending GitHub administrator verification.

4. Branch Naming Convention

Each team member must work on a separate branch based on the assigned task.

4.1 Branch Naming Format

Use the following format:

<type>/<task-id>

Examples:

Work Type

Branch Example

Documentation

docs/s1-sm-01

Design

design/s1-ui-01

Database

db/s1-dba-02

Development

feature/s1-dev-01

Testing

test/s1-tst-01

4.2 Branch Management Rules

Always begin from the latest main branch.

Create a separate branch for each assigned GitHub Issue.

Do not work directly on main.

Keep changes limited to the assigned task.

Commit changes using the appropriate Task ID.

Push the branch to GitHub.

Open a Pull Request for review.

Merge only after the required approval is obtained.

4.3 Commit Message Convention

Use the following format:

<TASK-ID>: <short description>

Examples:

S1-SM-01: add repository setup documentation

S1-DBA-02: add database migration

S1-DEV-01: implement project scaffold

S1-TST-01: add sprint test plan

5. Pull Request (PR) Guidelines

A Pull Request is used to propose changes from a working branch into the main branch. It allows the team to inspect, discuss, and approve changes before merging.

5.1 Pull Request Requirements

Every Pull Request must include:

A descriptive title containing the Task ID.

A summary of the completed work.

A list of important changes.

The related GitHub Issue reference.

Testing or validation evidence.

Any known blockers or limitations.

A reviewer assigned according to the affected work.

5.2 Pull Request Review Responsibilities

Reviewer

Review Responsibility

Scrum Master

Task completion, workflow compliance, and acceptance criteria

UI/UX Designer

Interface consistency and approved design

Database Administrator

Database schema, migrations, and data integrity

Developer

Code quality, implementation, and integration

Tester

Test coverage, expected behavior, and validation results

The relevant reviewer must inspect the changes and provide feedback before approval.

5.3 Pull Request Workflow

Complete the assigned task on its dedicated branch.

Commit all relevant changes.

Push the branch to GitHub.

Open a Pull Request targeting main.

Include the corresponding Task ID.

Link the related issue using Closes #<issue-number> when appropriate.

Request the appropriate reviewer.

Address requested changes.

Obtain the required approval.

Merge the Pull Request into main.

Verify that the changes are available in the repository.

Update the related GitHub Issue and Project status.

5.4 Pull Request Template

The following is the proposed standard template for .github/pull_request_template.md.

## Pull Request Information

**Task ID:**
**Related Issue:**
**Assigned Role:**
**Sprint:**

## Summary

Describe the purpose of this Pull Request.

## Changes Made

- [ ] Change 1
- [ ] Change 2
- [ ] Change 3

## Testing and Validation

- [ ] Changes were reviewed.
- [ ] Relevant tests were completed.
- [ ] Expected results were verified.
- [ ] Evidence was attached or documented.

## Review Checklist

- [ ] Changes follow the approved project requirements.
- [ ] No unrelated files are included.
- [ ] No secrets or credentials are included.
- [ ] Documentation has been updated when necessary.

## Screenshots or Evidence

Attach relevant screenshots, test results, or documentation.

## Blockers or Follow-up Actions

Describe any remaining issues.

## Issue Closure

Closes #ISSUE_NUMBER

6. GitHub Issue Templates

Issue templates help standardize task reporting and ensure that every team member provides the information needed to understand and complete assigned work.

6.1 Required Issue Information

Every issue should contain:

Task ID and task title.

Responsible role.

Sprint assignment.

Due date.

Description of the task.

Workflow and implementation steps.

Acceptance criteria.

Completion notes.

Dependencies and blockers.

6.2 General Task Issue Template

Proposed template for .github/ISSUE_TEMPLATE/task.md.

---
name: Task
about: Create a project task
title: ""
labels: ""
assignees: ""
---

## Task Information

**Task ID:**
**Role:**
**Sprint:**
**Due Date:**
**Assignee:**

## Description

Describe the task and its expected outcome.

## Objectives

- [ ] Objective 1
- [ ] Objective 2
- [ ] Objective 3

## Workflow

- [ ] Review requirements and dependencies.
- [ ] Complete the assigned work.
- [ ] Validate the deliverable.
- [ ] Document the results.
- [ ] Submit a Pull Request.

## Acceptance Criteria

- [ ] Deliverable is completed.
- [ ] Work follows approved project requirements.
- [ ] Testing or validation is completed.
- [ ] No unrelated files or secrets are included.
- [ ] Pull Request is reviewed and approved.

## Dependencies

List related issues, tasks, or team members.

## Blockers

Describe any problems affecting completion.

## Completion Notes

**PR Link:**

**Test/Evidence:**

**Follow-up Actions:**

6.3 Bug Report Issue Template

Proposed template for .github/ISSUE_TEMPLATE/bug_report.md.

---
name: Bug Report
about: Report an error or unexpected behavior
title: "[BUG] "
labels: "type:testing"
assignees: ""
---

## Bug Description

Describe the problem encountered.

## Steps to Reproduce

1.
2.
3.

## Expected Result

Describe the expected behavior.

## Actual Result

Describe what happened.

## Environment

- Browser:
- Operating System:
- Application Module:

## Evidence

Attach screenshots or relevant error messages.

## Additional Information

Provide other details that may help resolve the issue.

6.4 Issue Template Implementation Note

The templates above are proposed template contents. To activate them in GitHub, save each as its own file at the specified .github/ path. Including template examples in this documentation alone does not activate them.

7. Team Collaboration and Communication

The Scrum Master coordinates repository-related activities and ensures that all team members follow the agreed development workflow.

7.1 Team Responsibilities

Scrum Master: Monitor issue progress, coordinate reviews, maintain workflow documentation, and track blockers.

UI/UX Designer: Submit design-related deliverables through dedicated branches and Pull Requests.

Database Administrator: Review database-related changes and ensure that migrations follow approved database decisions.

Developer: Implement assigned features using dedicated development branches.

Tester: Validate changes and record testing evidence.

7.2 Communication Guidelines

Use GitHub Issues to document assigned work.

Use Pull Request discussions for code and documentation reviews.

Report blockers through the corresponding GitHub Issue.

Inform the Scrum Master when dependencies affect task completion.

Record important decisions and follow-up actions.

Keep the GitHub Project board updated.

8. Validation and Testing

The repository workflow must be checked to confirm that the proposed configuration and procedures work correctly.

8.1 Validation Checklist

Verify that the main branch exists.

Verify that branch protection is configured.

Verify that direct pushes to main are restricted.

Verify that Pull Requests are required.

Verify the required approval configuration.

Verify that the PR template is present at the correct path.

Verify that the issue templates are present at the correct paths.

Verify that the branch naming convention is documented.

Verify that the commit message convention is documented.

Verify that reviewers understand their responsibilities.

Verify that no unrelated files or secrets are included.

8.2 Testing Evidence

Record the results after performing the actual repository checks.

Validation Item

Expected Result

Actual Result

Main branch protection

Protection rule applies

Pending verification

Pull Request requirement

PR required before merging

Pending verification

Approval requirement

Approved review required

Pending verification

PR template

Correct template is available

Pending verification

Issue templates

Correct templates are available

Pending verification

Branch naming

Follows documented convention

Pending verification

Secret protection

No credentials committed

Pending verification

Do not mark a check as passed until it has been verified in GitHub.

9. Decisions and Agreements

The following repository practices are documented for team coordination:

The main branch is the primary integration branch.

Team members must use dedicated branches for their assigned tasks.

Direct pushes to main are not part of the team workflow.

Pull Requests are used to review and integrate changes.

Review responsibilities depend on the type of work being submitted.

GitHub Issues are used to track tasks, acceptance criteria, blockers, and completion evidence.

All repository contributions must follow the approved project requirements.

Sensitive credentials must never be committed to the repository.

Approval Note: Any configuration that has not yet been confirmed by the team or repository administrator must remain marked as proposed or pending verification.

10. Blockers and Follow-up Actions

Item

Description

Responsible Role

Status

Branch protection

Apply and verify the approved main protection rules

Scrum Master / Repository Admin

Pending

PR template

Create and verify the active PR template

Scrum Master

Pending

Issue templates

Create and verify active issue templates

Scrum Master

Pending

Team review

Confirm reviewer assignments and approval policy

Scrum Master

Pending

Validation

Capture configuration and workflow evidence

Scrum Master / Tester

Pending

If a blocker occurs, document it in the GitHub Issue and notify the affected team members.

11. Acceptance Criteria

The task will be considered complete when all of the following requirements have been satisfied:

Repository setup documentation is available in the repository.

Branch protection is configured according to approved project decisions.

Pull Request procedures are documented and followed.

Active Pull Request template is available.

Active GitHub Issue templates are available.

Team branch naming and commit conventions are documented.

Reviewer responsibilities are established.

Relevant validation and testing are completed.

Evidence of the completed configuration is recorded.

No unrelated files or secrets are included.

Pull Request is reviewed and approved.

PR link is recorded in the GitHub Issue.

12. Completion Notes

Task ID: S1-SM-01

Deliverable: Repository setup documentation and supporting GitHub workflow configuration.

Documentation File: docs/ScrumMaster/S1-SM-01_Repo_Setup.md

Pull Request: To be added after submission.

Test/Evidence: To be added after repository validation.

Blockers or Follow-up Issues: To be updated based on actual implementation and team coordination.

Final Status: In Progress — pending configuration, validation, and Pull Request approval.

13. Conclusion

The repository setup establishes a standardized process for managing contributions to the Hope, Inc. ERP project. By documenting branch protection, Pull Request procedures, issue templates, and team responsibilities, the Scrum Master provides a consistent workflow that supports collaboration, accountability, and code quality.

The implementation must be verified against the Hope Inc. ERP Student Guide and approved project decisions before the task can be marked complete.