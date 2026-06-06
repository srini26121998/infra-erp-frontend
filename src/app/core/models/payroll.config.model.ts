export type PayCycle = 'Monthly' | 'Weekly' | 'Bi-Weekly';
export type CalculationBasis = 'CalendarDays' | 'WorkingDays' | 'Fixed30Days';

export interface StatutoryConfig {
    pfEnabled: boolean;
    pfRate: number; // e.g., 12 for 12%
    pfEmployerRate: number;
    esiEnabled: boolean;
    esiRate: number; // e.g., 0.75 for 0.75%
    esiEmployerRate: number; // e.g., 3.25
    ptEnabled: boolean; // Professional Tax
    tdsEnabled: boolean;
}

export interface SalaryComponentConfig {
    id: string;
    name: string; // e.g., "Basic", "HRA", "Special Allowance"
    type: 'Earning' | 'Deduction';
    calculationType: 'Fixed' | 'Percentage';
    baseComponentId?: string; // If Percentage, percentage of what? (e.g., % of Basic)
    percentageValue?: number;
    isTaxable: boolean;
    isStatutory: boolean; // If true, tied to statutory rules (like PF)
}

export interface CompanyPayrollConfig {
    companyId: string; // Links to Company ID
    payCycle: PayCycle;
    calculationBasis: CalculationBasis;
    statutory: StatutoryConfig;
    salaryComponents: SalaryComponentConfig[];
}

export interface EmployeePayrollMap {
    employeeId: string;
    companyId: string;
    pfNumber?: string;
    esiNumber?: string;
    bankAccount?: string;
    bankName?: string;
    ifscCode?: string;
    salaryStructure: {
        baseSalary: number; // The base amount (CTC or Gross) to calculate others from
        components: { [componentId: string]: number }; // Overrides or specific values
    };
}
