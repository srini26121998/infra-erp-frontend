# Workflow Test Scenario: Workforce Ledger (Employee Directory)

## Overview
The Workforce Ledger is the central repository for all talent records, professional profiles, and organizational hierarchy.

---

## Positive Flow Test Cases

### 1. Advanced Employee Onboarding
- **Scenario:** Adding a new professional to the organization.
- **Action:**
  1. Click "Add Employee" (New Slate-900 styled button).
  2. Fill in Full Name, Email, Designation, and Department.
  3. Click "Save Professional Record".
- **Expected:**
  - Success toast "Employee added successfully" appears.
  - New employee record is immediately visible in the directory table.

### 2. Global Directory Search
- **Scenario:** Searching for a specific employee.
- **Action:** Enter a name or ID in the search field.
- **Expected:**
  - Loader briefly shows (max 300ms).
  - Results are filtered instantaneously.

---

## Negative Flow Test Cases

### 1. Duplicate ID Validation
- **Scenario:** Adding employee with an existing ID.
- **Action:** Use an ID already present in the ledger.
- **Expected:**
  - System prevents submission.
  - Error message "Employee ID already exists" is displayed.

### 2. Invalid Email Format
- **Scenario:** Entering malformed email.
- **Action:** Enter "test.com" in the email field.
- **Expected:**
  - Form validation flags the field in red.
  - "Save" button remains disabled.

---

## Technical Audit Notes
- **UI Aesthetic:** Verify that all directory cards use the neutral light-theme (no emerald gradients).
- **Performance:** Table pagination should handle 100+ records smoothly with the optimized 300ms delay.
