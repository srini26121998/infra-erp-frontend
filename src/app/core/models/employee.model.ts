export interface Employee {
    id: string | number;
    employeeId: string;
    name: string;
    role: string;
    department: string;
    designation: string;
    branch: string;
    status: 'Active' | 'Inactive' | 'On Leave';

    // Verification
    aadhaarNumber?: string;
    panNumber?: string;

    // Bank Details
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;

    // Contact Info
    email: string;
    personalEmail?: string;
    phoneNumber: string;

    // Employment Details
    joinDate: string;
    relievingDate?: string;

    // Salary Details
    grossSalary: number;
    netSalary: number;

    // Documents
    documents?: {
        aadhaar?: EmployeeDocument;
        pan?: EmployeeDocument;
        certificate?: EmployeeDocument;
        addressProof?: EmployeeDocument;
    };
}

export interface EmployeeDocument {
    name: string;
    type: string;
    size: number;
    url?: string;
    content?: string; // Base64 content for local preview
    lastModified?: number;
}
