// Payment Types
export type PaymentType = 'Subscription' | 'Asset Purchase';

// Subscription Statuses
export type SubscriptionStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'GRACE_PERIOD' | 'PENDING_ACTIVATION' | 'EXPIRING_SOON';

// Renewal Status
export type RenewalStatus = 'PENDING' | 'RENEWED' | 'NOT_RENEWED' | 'AUTO_RENEWED';

// Payment Transaction Status
export type PaymentStatus = 'SUCCESS' | 'FAILED' | 'PENDING' | 'REFUNDED' | 'FAILED_BUT_DEBITED';

// Payment Transaction Interface
export interface PaymentTransaction {
    transactionId: string;
    orderId: string;
    amount: number;
    status: PaymentStatus;
    gatewayResponse?: any;
    date: string;
}

// Subscription Interface (Aligned with Backend Snake Case)
export interface Subscription {
    id: number;
    name: string;
    provider: string;
    plan: string;

    // Payment Type
    payment_type: PaymentType;

    // Customer Info
    customer_name: string;
    customer_email: string;
    customer_phone?: string;

    // Dates
    start_date: string;
    end_date: string;
    duration_years: number;

    // Renewal
    renewal_status: RenewalStatus;
    auto_renew: boolean;

    // Financials
    monthly_cost: number;
    total_cost: number;

    // Status
    status: SubscriptionStatus;

    // For Asset Purchases
    maintenance_period?: number; // 1-5 years
    asset_description?: string;

    // Associations
    associated_invoice_id?: string;

    // Transactions
    transactions: PaymentTransaction[];

    // Metadata
    created_at: string;
    updated_at: string;
    notes?: string;
}

// Email Log Entry Interface
export interface EmailLogEntry {
    id: string;
    type: string;
    subscriptionId: number;
    recipientEmail: string;
    subject: string;
    sentAt: string;
    status: string;
}


// Subscription Form Data (for creating/editing)
export interface SubscriptionFormData {
    name: string;
    provider: string;
    plan: string;
    payment_type: PaymentType;
    customer_name: string;
    customer_email: string;
    customer_phone?: string;
    start_date: string;
    duration_years: number;
    monthly_cost: number;
    auto_renew: boolean;
    maintenance_period?: number;
    asset_description?: string;
    notes?: string;
}
