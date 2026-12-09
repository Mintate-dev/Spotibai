Create the documentation for GitHub Issue #36: S1-TST-02 — Test cases: register, login and logout, set and reset password (expired and reused token).

File: `docs/Tester/S1-TST-02-Authentication-Test-Cases.md`

Repository: Hope-Inc. ERP

### Objective

Prepare a detailed authentication testing document covering registration, login, logout, password setup, and password reset, including expired and reused password-reset tokens.

### Required Sections

1. Document Information
2. Testing Objectives
3. Testing Scope
4. Test Environment and Preconditions
5. Test Data Preparation
6. Detailed Test Cases

Include test cases for:

- Successful user registration.
- Registration with invalid email.
- Registration with an existing email.
- Registration with missing required fields.
- Registration with an invalid or weak password, according to actual validation rules.
- Successful login.
- Login with an incorrect password.
- Login with an unregistered email.
- Login with empty required fields.
- Successful logout.
- Session termination after logout.
- Password setup using a valid token.
- Password reset using a valid token.
- Password reset using an expired token.
- Attempt to reuse an already-consumed reset token.
- Password reset with mismatched passwords.
- Login using the newly updated password.
- Verification that the previous password no longer works.

For each test case, provide:

- Test Case ID
- Test Scenario
- Preconditions
- Test Steps
- Test Data
- Expected Result
- Actual Result
- Status (Not Run / Passed / Failed)
- Evidence / Remarks

7. Acceptance Criteria
8. Defect Reporting
9. Test Execution Summary
10. Issues and Recommendations

### Important Instructions

- Inspect the actual authentication implementation, frontend validation, Supabase Auth integration, and existing project documentation before writing.
- Follow the Hope Inc. ERP Student Guide and approved project decisions.
- Base expected results on actual system behavior and requirements.
- Do not invent functionality or claim that tests passed without execution.
- Mark all unexecuted tests as Not Run.
- Clearly distinguish password setup from password recovery if the application implements them differently.
- For expired and reused tokens, document the expected secure rejection behavior and identify any limitations in the current implementation.
- Use safe test accounts and a designated test environment. Never use or modify real user credentials.
- Do not expose passwords, access tokens, or reset tokens in the documentation.
- Only create or modify the specified Markdown file. Do not modify application source code or unrelated files.