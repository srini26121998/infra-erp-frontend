export interface AMCContract {
    id: number;
    amcNumber: string;
    amcName: string;
    customer: string;
    amcType: 'Comprehensive' | 'Non-Comprehensive';
    numberOfUnits: number;
    startDate: string;
    endDate: string;
    totalAmcValue: number;
    paymentFrequency: 'Monthly' | 'Quarterly Advance' | 'Annually';
    responseTimeSLA: number; // in hours
    resolutionTimeSLA: number; // in hours
    penaltyPerHour: number;
    autoRenewal: boolean;
    status: 'Active' | 'Expired' | 'Pending Renewal' | 'Verified' | 'Audited';
}

export interface ServiceTicket {
    id: number;
    ticketNumber: string;
    amcId: number;
    amcContractName: string;
    callDateTime: string;
    callType: 'Breakdown' | 'Preventive' | 'Inspection';
    equipmentUnit: string;
    reportedBy: string;
    contactNumber: string;
    problemDescription: string;
    priority: 'Low' | 'Medium' | 'High' | 'Critical';
    assignedTo: string;
    responseDueBy: string;
    resolutionDueBy: string;
    status: 'Open' | 'Assigned' | 'In Progress' | 'Resolved' | 'Closed';
    responseActualDateTime?: string;
    resolutionActualDateTime?: string;
}

export interface SLAParameter {
    parameter: string;
    standard: string;
    measurement: string;
    penaltyBonus: string;
}
