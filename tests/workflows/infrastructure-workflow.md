# Workflow Test Scenario: Infrastructure Management (Assets & AMC)

## Overview
Infrastructure Management tracks company assets, hardware distribution, and Annual Maintenance Contracts (AMC).

---

## Positive Flow Test Cases

### 1. Asset Lifecycle Tracking
- **Scenario:** Viewing asset health.
- **Action:** Navigate to `Assets > Company Assets`.
- **Expected:**
  - Metrics (Uptime, Total Assets) match the Dashboard figures.
  - Table displays all assets with status indicators (Active, In-Repair, Retired).

### 2. AMC Contract Monitoring
- **Scenario:** Auditing service protection status.
- **Action:** View "Service Protection" metric on Dashboard or AMC list.
- **Expected:**
  - Contracts nearing expiry are flagged with a "Warning" badge.
  - Clicking "View" opens full contract terms.

---

## Negative Flow Test Cases

### 1. Expired Contract Alert
- **Scenario:** Contract has passed its end date.
- **Action:** Simulate a contract with an end date in the past.
- **Expected:**
  - Badge color changes to "Danger" (Red).
  - System flags it in the Dashboard "System Overdue" count.

---

## Technical Audit Notes
- **Theme Sync:** Verify that AMC badges use neutral/sophisticated colors (not vibrant teal).
- **Redirection:** Ensure "Authorize Now" on Dashboard correctly leads to the Payroll/Asset disbursement flow.
