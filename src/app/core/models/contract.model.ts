export interface Contract {
    id: number;
    contractNumber: string;
    contractName: string;
    contractType: 'Lump Sum' | 'Unit Rate' | 'Cost Plus' | 'EPC' | 'BOT' | 'AMC';
    client: string;
    contractValue: number;
    contractDate: string;
    startDate: string;
    endDate: string;
    projectManager: string;
    paymentTerms: 'Monthly RA Bills' | 'RA Milestone' | 'Time & Material';
    retentionPercentage: number;
    mobilizationAdvPercentage: number;
    escalationClause: boolean;
    penaltyClause: boolean;
    location: string[];
    status: 'Pre-Award' | 'Award' | 'Mobilization' | 'Execution' | 'Closure' | 'Verified' | 'Audited';
    createdAt: string;
    updatedAt: string;
}

export interface ContractWorkflowStep {
    stage: string;
    activities: string[];
    approvalRequired: string;
    documents: string[];
}
