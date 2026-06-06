# Workflow Test Scenario: Payroll Processing

## Overview
The Payroll module automates salary generation, deduction calculations (PF/ESI/LOP), and disbursements based on attendance and salary structures.

---

## Positive Flow Test Cases

### 1. New Payroll Generation
- **Scenario:** Processing salaries for the month.
- **Action:**
  1. Navigate to `/payroll`.
  2. Click "Generate Payroll".
  3. Select an employee and fill in basic salary.
  4. Move to "Earnings" and "Deductions".
  5. Click "Generate Payroll" (Finish Step).
- **Expected:**
  - Net salary is calculated correctly: `Gross - Deductions`.
  - Success toast "New payroll generated" appears.
  - Record appears in the payroll history table.

### 2. Salary Structure Configuration
- **Scenario:** Defining pay components for a role.
- **Action:**
  1. Navigate to `Payroll Services > Salary Structure`.
  2. Click "Add Structure".
- **Expected:**
  - Form allows defining HRA, DA, and Special Allowances.
  - Structure can be assigned to specific designations.

---

## Negative Flow Test Cases

### 1. Duplicate Generation
- **Scenario:** Generating payroll for the same employee twice in one month.
- **Action:** Attempt to save a second record for "Feb 2026" for the same ID.
- **Expected:**
  - Validation error "Payroll already processed for this period".

### 2. Negative Net Salary
- **Scenario:** Deductions exceeding Gross salary.
- **Action:** Enter LOP amount greater than total earnings.
- **Expected:**
  - Net salary shows 0 or flags a warning.
  - "Generate" button prevents submission of invalid financial records.

---

## Technical Audit Notes
- **UI:** Ensure buttons use the **Slate-900** theme (no legacy emerald gradients).
- **Precision:** Currency fields must show 2 decimal places and correct symbol formatting.
