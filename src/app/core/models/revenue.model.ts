export interface RABill {
    id: string;
    billNumber: string;
    contractId: string;
    contractName: string;
    billPeriod: string;
    billDate: string;
    workCompletionPercentage: number;
    grossAmount: number;
    previousBillsAmount: number;
    advanceDeduction: number;
    retentionAmount: number;
    netBillAmount: number;
    gstPercentage: number;
    cgstAmount: number;
    sgstAmount: number;
    tdsPercentage: number;
    tdsAmount: number;
    totalInvoiceValue: number;
    status: 'Draft' | 'Submitted' | 'Approved' | 'Paid' | 'Authorized' | 'Audited';
}

export interface RevenueMetric {
    title: string;
    value: number;
    change: number;
    trend: 'up' | 'down';
    type: 'currency' | 'percentage' | 'number';
}
