# IT Infra ERP: Master Testing Connectivity & Menu Scenarios

## Overview
This document outlines the end-to-end functional connectivity between the ERP's disparate modules. It serves as the primary "Source of Truth" for system-wide validation.

---

## 1. HRM & Payroll Lifecycle (The Core Workflow)
**Connectivity:** `Employees` -> `Attendance` -> `Leave` -> `Payroll`

### Menu: Employees (Workforce Ledger)
- **Scenario:** Add a new employee with "Active" status.
- **Connection:** New employee must immediately appear in the **Attendance** personnel dropdown and **Payroll** generation list.

### Menu: Attendance
- **Scenario:** Mark "Check In" for an employee.
- **Connection:** Valid check-in data must reflect in the **Dashboard** "compliance" metrics and the **Payroll** "Payable Days" calculation.

### Menu: Leave Management
- **Scenario:** Submit a "Casual Leave" request.
- **Connection:** Once approved, the leave must:
  1. Update the **Attendance** record as "On Leave".
  2. Appear in the **Payroll** "LOP / Absence" summary if applicable.

### Menu: Payroll
- **Scenario:** Generate payroll for the current month.
- **Connection:** Must aggregate data from **Salary Structure**, **Attendance** (Payable days), and **Approved Leaves**.

---

## 2. Infrastructure & Asset Continuity
**Connectivity:** `Company Assets` -> `Employee Assets` -> `Helpdesk`

### Menu: Company Assets
- **Scenario:** Register a new high-value hardware asset (e.g., Laptop).
- **Connection:** Must be available in the **Employee Asset** assignment dropdown.

### Menu: Employee Assets
- **Scenario:** Assign an asset to a specific personnel ID.
- **Connection:** Assignment status must update in **Audit Logs** and be visible in the employee's "My Assets" profile view.

### Menu: Helpdesk (Tickets)
- **Scenario:** Raise a "Hardware Issue" ticket.
- **Connection:** Ticket must link to the assigned **Employee Asset** ID for lifecycle maintenance tracking.

---

## 3. Revenue & Contract Governance
**Connectivity:** `Contracts` -> `Timesheet` -> `RA Billing` -> `Invoices`

### Menu: Contract Master
- **Scenario:** Upload and activate a new client service contract.
- **Connection:** Contract value and terms must populate the **Revenue Dashboard** projection metrics.

### Menu: Timesheet / AMC
- **Scenario:** Log work hours against a contract.
- **Connection:** Hours must be validated against the **Contract** budget and be available for **RA Billing**.

### Menu: RA Billing & Invoices
- **Scenario:** Generate a bill from verified timesheet hours.
- **Connection:** Final bill must generate an **Invoice** record with auto-incremented tax compliance numbers.

---

## 4. Admin & Security Audit
**Connectivity:** `Roles` -> `Workflow` -> `Audit Logs`

### Menu: Roles & Permissions
- **Scenario:** Change a user role from "Employee" to "Manager".
- **Connection:** Sidebar menus must immediately update via **NavService** to show "Pending Approvals" and "Manager Reports".

### Menu: Audit Logs
- **Scenario:** View recent system activity.
- **Connection:** Every change made in **Payroll** or **Assets** must generate a persistent trace in this ledger.

---

## Technical Connectivity Map (Signals Flow)
```mermaid
graph TD
    A[AuthService: Login] --> B[NavService: Menu Render]
    B --> C[AttendanceService: Signal Update]
    C --> D[Dashboard: Real-time Stats]
    C --> E[PayrollService: Gross Calc]
    F[LeaveService: Approved] --> E
    F --> C
    G[AssetService] --> H[TicketService: Lifecycle]
```
