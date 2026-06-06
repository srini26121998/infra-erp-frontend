export type LeaveType = 'Off-day' | 'Full Day' | 'Permission';
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface LeaveRequest {
    id: number;
    employeeId: string;
    employeeName: string;
    type: LeaveType;
    startDate: string;
    endDate: string;
    startTime?: string; // For Permission
    endTime?: string;   // For Permission
    reason: string;
    status: LeaveStatus;
    managerId?: string;
    managerComment?: string;
    appliedDate: string;
    updatedAt: string;
    backupSupportId?: string;
    backupSupportName?: string;
    departmentName?: string;
    designationName?: string;
}

export interface LeaveFormData {
    type: LeaveType;
    startDate: string;
    endDate: string;
    startTime?: string;
    endTime?: string;
    reason: string;
    backupSupportId?: string;
}
