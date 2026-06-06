export interface TimesheetEntry {
    id?: string | number;
    employeeId: string;
    projectId?: string;
    amcId?: string;
    workDate: string;
    hoursWorked: number;
    description?: string;
    status: 'Draft' | 'Submitted' | 'Approved' | 'Rejected';
    approvedBy?: string;
    approvedAt?: string;
}

export interface WeeklyTimesheetRow {
    project?: string;
    projectId?: string;
    amcId?: string;
    hours: number[]; // 7 days
    taskType: 'Billable' | 'Non-Billable' | 'Overhead';
    costCode: string;
}
