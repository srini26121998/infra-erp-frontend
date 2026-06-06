# Workflow Test Scenario: Helpdesk & Ticketing

## Overview
The Helpdesk module manages internal support requests, SLA tracking, and ticket escalation workflows.

---

## Positive Flow Test Cases

### 1. Support Ticket Lifecycle
- **Scenario:** Employee reporting a system issue.
- **Action:**
  1. Navigate to `/tickets`.
  2. Click "Create Ticket".
  3. Enter Category (e.g., Software), Priority (High), and Description.
- **Expected:**
  - Ticket ID is generated (e.g., #TKT-1001).
  - Status is set to "Open".
  - Notification sent to Helpdesk Admin.

### 2. Admin Assignment & Resolution
- **Scenario:** Admin assigning and closing a ticket.
- **Action:**
  1. Admin views incoming ticket.
  2. Click "Assign" and select an agent.
  3. Once fixed, click "Resolve".
- **Expected:**
  - Status updates to "Resolved".
  - Resolution time is recorded for SLA metrics.

---

## Negative Flow Test Cases

### 1. Mandatory Field Validation
- **Scenario:** Submitting ticket without description.
- **Action:** Click "Create" with empty fields.
- **Expected:**
  - Red validation rings appear on required fields.
  - Submission is blocked.

### 2. Unauthorized Status Change
- **Scenario:** Employee trying to change ticket priority after submission.
- **Action:** Open an existing ticket as a standard user.
- **Expected:**
  - "Priority" and "Category" fields are read-only.

---

## Technical Audit Notes
- **SLA Tracking:** Verify that "SLA / Deadlines" menu correctly calculates time remaining based on the "Created At" timestamp.
- **Aesthetics:** Ensure priority badges (Low, Medium, High) use distinct, professional colors (e.g., Slate-500, Amber-600, Rose-600).
