# Workflow Test Scenario: Dashboard

## Overview
The Dashboard serves as the central operational hub for IT Infrastructure ERP. It provides high-level metrics, real-time analytics, and access to critical system states.

---

## Positive Flow Test Cases

### 1. Metric Accuracy & Data Fetching
- **Scenario:** Initial page load.
- **Action:** Navigate to `/dashboard`.
- **Expected:** 
  - All metrics (Workforce, Assets, AMC, Payroll, Revenue) display values derived from their respective services.
  - "Operational Intelligence" line chart renders correctly with historical data.
  - No flickering or empty states visible for more than 300ms.

### 2. Navigation Node Connectivity
- **Scenario:** Clicking metric cards for deep-linking.
- **Action:** Click on "Workforce Ledger" card.
- **Expected:** System redirects to `/employees` with the sidebar reflecting the correct active state.

### 3. Real-time Ticket Stream
- **Scenario:** Monitoring recent activity.
- **Action:** Locate the "Operational Event Stream" table.
- **Expected:** 
  - Displays the most recent service tickets.
  - Clicking a row opens the "Strategic Intelligence Briefing" modal with full ticket details.

---

## Negative Flow Test Cases

### 1. Empty Data State
- **Scenario:** System has no records.
- **Action:** Clear LocalStorage and reload dashboard.
- **Expected:**
  - Metrics display "0" gracefully.
  - Charts show "No data available" or empty axes without crashing the UI.
  - Tables display a professional "No records found" message.

### 2. Unauthorized Access Prevention
- **Scenario:** Session expiry or manual route entry.
- **Action:** Clear 'isLoggedIn' from LocalStorage and attempt to navigate to `/dashboard`.
- **Expected:**
  - Auth Guard intercepts the request.
  - User is immediately redirected to `/auth/login`.

---

## Technical Audit Notes
- **Theme Consistency:** Ensure all borders use `border-surface-200` and primary buttons use `bg-slate-900`.
- **Responsive Behavior:** Verify chart resizing when collapsing the sidebar.
