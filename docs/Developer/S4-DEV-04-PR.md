# S4-DEV-04 — Reports Module, Part 1

## Issue
#148

## Description
Implement the first part of the Reports module with four reports: Product Master List, Active Employees, All Employees, and Employee Job History. Each report must have its own permission control and support printing and saving as PDF.

## Requirements

### 1. Product Master List
- Display product records.
- Include relevant product information.
- Follow existing product visibility and access rules.

### 2. Active Employees
- Display employees currently classified as active.
- Include relevant employee information.

### 3. All Employees
- Display all employee records, including inactive and separated employees.
- Include relevant employment information.

### 4. Employee Job History
- Display employee promotion and transfer history.
- Include effective dates and relevant job details.
- Restrict salary information according to the View Job History right.

### 5. Report Permissions
- Provide a separate permission for each report.
- Check permissions on the server side.
- Prevent unauthorized users from viewing or exporting restricted reports.
- Follow the existing role and rights management system.

### 6. Print and PDF
- Provide a Print option for each authorized report.
- Provide a Save as PDF option.
- Ensure printed and PDF reports have readable layouts.
- Include appropriate report titles and generation dates.
- Apply the same access restrictions to exported reports.

## Acceptance Criteria
- All four reports display accurate information.
- Active Employees excludes inactive and separated employees.
- All Employees includes all employee records.
- Employee Job History displays records in chronological order.
- Each report has its own permission check.
- Unauthorized users cannot view, print, or export restricted reports.
- Print and PDF outputs are readable and accurate.
- Existing application functionality remains intact.

## Testing Checklist
- [ ] Verify Product Master List.
- [ ] Verify Active Employees.
- [ ] Verify All Employees.
- [ ] Verify Employee Job History.
- [ ] Test each report's individual permission.
- [ ] Test unauthorized direct access.
- [ ] Test Print functionality.
- [ ] Test Save as PDF functionality.
- [ ] Verify exported report information.
- [ ] Verify salary visibility restrictions.
- [ ] Test server-side authorization.

## Notes
Implementation must follow existing project architecture, database conventions, reporting standards, and authorization rules.
