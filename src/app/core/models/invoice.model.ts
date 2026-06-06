export type InvoiceStatus = 'Draft' | 'Sent' | 'Paid' | 'Partially Paid' | 'Overdue' | 'Cancelled';
export type PaymentMode = 'Cash' | 'Card' | 'UPI' | 'Bank Transfer' | 'Online Gateway';

export interface InvoiceItem {
    id: string;
    productName: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    discount: number; // Flat discount
    taxPercent: number;
    lineTotal: number;
}

export interface InvoicePayment {
    paymentId: string;
    paymentDate: string;
    amount: number;
    paymentMode: PaymentMode;
    referenceNo: string;
    // Metadata for specific channels
    cardType?: string;
    cardLast4?: string;
    upiId?: string;
    bankName?: string;
    transactionId?: string;
}

export interface Invoice {
    id: string;
    invoiceNumber: string;
    invoiceDate: string;
    dueDate: string;
    customerId: string;
    customerName: string;
    customerAddress?: string;
    customerEmail?: string;
    customerPhone?: string;
    customerTaxId?: string;

    sellerName: string;
    sellerAddress: string;
    sellerPhone?: string;
    sellerEmail?: string;
    sellerTaxId: string;
    sellerLogo?: string;

    items: InvoiceItem[];

    subtotal: number;
    taxAmount: number;
    discount: number; // Global invoice discount
    totalAmount: number;
    amountPaid: number;
    balanceDue: number;

    status: InvoiceStatus;
    paymentTerms?: string;
    notes?: string;
    termsConditions?: string;

    payments: InvoicePayment[];

    // Subscription & Payment Type Fields
    paymentType?: 'Subscription' | 'Asset Purchase';
    subscriptionId?: string;
    maintenancePeriod?: number; // 1-5 years for asset purchases
    autoRenew?: boolean; // For subscriptions
    durationYears?: number; // Subscription duration
}
