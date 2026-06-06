export type AttendanceType = 'P' | 'A' | 'PL' | 'HD' | 'WO' | 'H' | 'WFH';

export interface SalaryStructure {
    basic: number;
    hra: number;
    conveyance: number;
    da: number;
    medical: number;
    otherAllowances: number;
    grossSalary: number;
}

export interface AttendanceSummary {
    present: number;
    absent: number;
    paidLeave: number;
    halfDay: number;
    weeklyOff: number;
    holiday: number;
    wfh: number;
    totalWorkingDays: number;
    payableDays: number;
}

export interface PayrollRecord {
    id: string;
    organizationCode: string;
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    designation: string;
    month: string; // e.g., "October"
    year: number;

    attendance: AttendanceSummary;
    salary: SalaryStructure;

    deductions: {
        lopDays: number;
        lopAmount: number;
        pf: number;
        esi: number;
        totalDeductions: number;
    };

    netSalary: number;
    status: 'Draft' | 'Processed' | 'Paid';
    processedDate?: string;
}
