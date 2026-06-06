# Workflow Test Scenario: Leave Management

## Overview
The Leave Management module handles leave applications, balance tracking, and multi-step approval workflows using a wizard interface.

---

## Positive Flow Test Cases

### 1. Leave Application Wizard
- **Scenario:** Employee applying for a new leave.
- **Action:**
  1. Click "New Request".
  2. Select "Casual Leave" from the classification registry.
  3. Select dates and add a reason.
  4. Select a backup employee.
  5. Click "Submit Request".
- **Expected:**
  - "AI overlap analysis" displays no conflicts (Positive prompt).
  - "Finish & Save" navigates back to the list view.
  - New leave entry appears in the list with "Pending" status.

### 2. Admin Approval Workflow
- **Scenario:** HR/Manager approving a request.
- **Action:**
  1. Navigate to "Leave Requests" list.
  2. Click "View/Edit" on a pending request.
  3. Click "Confirm Approval".
- **Expected:**
  - Status updates to "Approved" with professional success feedback.
  - Leave balance is updated correctly in the summary metrics.

---

## Negative Flow Test Cases

### 1. Insufficient Balance Check
- **Scenario:** Requesting more days than available.
- **Action:** Select 10 days when balance is 5.
- **Expected:**
  - UI displays a warning "Insufficient leave balance".
  - "Submit" button is disabled or triggers a validation error toast.

### 2. Missing Required Fields
- **Scenario:** Submitting empty form.
- **Action:** Click "Submit" without reason or backup employee.
- **Expected:**
  - Validation messages appear under respective fields.
  - Form does not submit.

---

## Technical Audit Notes
- **Wizard State:** Ensure the "classification registry" (leave types) uses the new Slate-900 ring highlight for selection.
- **Feedback Loop:** Verify that the "Finish & Save" action provides immediate UI feedback to prevent double-clicks.
