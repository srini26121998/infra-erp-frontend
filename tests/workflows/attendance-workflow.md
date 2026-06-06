# Workflow Test Scenario: Attendance Management

## Overview
The Attendance module tracks employee daily clock-in/out status, including "Work From Home" (WFH) toggle and automated session tracking.

---

## Positive Flow Test Cases

### 1. Daily Check-In Protocol
- **Scenario:** Employee starting their workday.
- **Action:** 
  1. Navigate to `/attendance`.
  2. Toggle "Work From Home" if applicable.
  3. Click "Check In".
- **Expected:**
  - "Check In" button disappears.
  - "Check Out" button becomes visible immediately.
  - A success toast "Checked in successfully" appears.
  - New record is appended to the attendance history table.

### 2. Daily Check-Out Protocol
- **Scenario:** Employee ending their workday.
- **Action:** Click "Check Out".
- **Expected:**
  - "Check Out" button disappears.
  - "Check In" button reappears.
  - Success toast appears.
  - The history table reflects the updated check-out timestamp.

### 3. Global Filter & Search
- **Scenario:** Searching for specific records.
- **Action:** Enter an employee name in the search bar.
- **Expected:**
  - Loader appears for max 300ms.
  - Table filters records in real-time.

---

## Negative Flow Test Cases

### 1. Duplicate Session Prevention
- **Scenario:** Attempting to check in when already active.
- **Action:** (Simulated via UI state) Verify that "Check In" is not visible if `isCheckedIn` is true.
- **Expected:** Button is physically absent from the DOM (`*ngIf` logic), preventing double-entry.

### 2. Service Failure Handling
- **Scenario:** Backend/Service error during state update.
- **Action:** Simulate service error.
- **Expected:**
  - UI remains consistent.
  - Error toast "Failed to update attendance" alerts the user.
  - Buttons do not toggle until success is confirmed.

---

## Technical Audit Notes
- **State Persistence:** Verify that reloading the page after check-in preserves the "Check Out" button state (LocalStorage sync).
- **Responsive Design:** Verify the "Work From Home" toggle alignment on mobile screens.
