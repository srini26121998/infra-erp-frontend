import { Injectable, signal, computed, inject, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment.dev';
import {
    Subscription,
    SubscriptionStatus,
    PaymentType,
    PaymentTransaction,
    SubscriptionFormData,
    RenewalStatus
} from '../models/subscription.model';
import { EmailService } from './email.service';
import { NotificationService } from './notification.service';

@Injectable({
    providedIn: 'root'
})
export class SubscriptionService implements OnDestroy {
    private http = inject(HttpClient);
    private emailService = inject(EmailService);
    private notificationService = inject(NotificationService);

    private apiUrl = `${environment.apiBaseUrl}/subscriptions`;
    private _subscriptions = signal<Subscription[]>([]);
    private _processedOrders = new Set<string>(); // For Idempotency
    private expiryCheckInterval: any;

    subscriptions = computed(() => this._subscriptions());

    // Computed signals for filtering
    activeSubscriptions = computed(() =>
        this._subscriptions().filter(s => s.status === 'ACTIVE')
    );

    expiringSubscriptions = computed(() =>
        this._subscriptions().filter(s => s.status === 'EXPIRING_SOON')
    );

    expiredSubscriptions = computed(() =>
        this._subscriptions().filter(s => s.status === 'EXPIRED')
    );

    constructor() {
        this.loadSubscriptions();
        // Start background expiry monitoring after a short delay
        setTimeout(() => this.startExpiryMonitor(), 3000);
    }

    ngOnDestroy() {
        if (this.expiryCheckInterval) {
            clearInterval(this.expiryCheckInterval);
        }
    }

    /**
     * Load subscriptions from API
     */
    async loadSubscriptions() {
        try {
            const response = await firstValueFrom(this.http.get<{ success: boolean, data: { rows: Subscription[] } }>(this.apiUrl));
            if (response.success) {
                this._subscriptions.set(response.data.rows);
            }
        } catch (error) {
            console.error('Error loading subscriptions:', error);
        }
    }

    /**
     * Get subscriptions by status (from API)
     */
    async fetchSubscriptionsByStatus(status: SubscriptionStatus) {
        try {
            const response = await firstValueFrom(this.http.get<{ success: boolean, data: { rows: Subscription[] } }>(`${this.apiUrl}?status=${status}`));
            return response.success ? response.data.rows : [];
        } catch (error) {
            console.error(`Error fetching subscriptions for status ${status}:`, error);
            return [];
        }
    }

    /**
     * Get subscriptions by payment type
     */
    async fetchSubscriptionsByPaymentType(paymentType: PaymentType) {
        try {
            const response = await firstValueFrom(this.http.get<{ success: boolean, data: { rows: Subscription[] } }>(`${this.apiUrl}?paymentType=${paymentType}`));
            return response.success ? response.data.rows : [];
        } catch (error) {
            console.error(`Error fetching subscriptions for payment type ${paymentType}:`, error);
            return [];
        }
    }

    /**
     * Start background expiry monitoring
     */
    startExpiryMonitor() {
        // Initial check via API (let the backend handle the logic)
        this.loadSubscriptions();

        // Set up interval (every 5 minutes for real app)
        this.expiryCheckInterval = setInterval(() => {
            this.loadSubscriptions();
        }, 300000);
    }

    /**
     * Add new subscription
     */
    async addSubscription(formData: SubscriptionFormData): Promise<Subscription | null> {
        try {
            const response = await firstValueFrom(this.http.post<{ success: boolean, data: Subscription }>(this.apiUrl, formData));
            if (response.success) {
                const newSub = response.data;
                this._subscriptions.update(prev => [newSub, ...prev]);
                return newSub;
            }
            return null;
        } catch (error) {
            console.error('Error adding subscription:', error);
            return null;
        }
    }

    /**
     * Update existing subscription
     */
    async updateSubscription(id: number, updates: Partial<Subscription>) {
        try {
            const response = await firstValueFrom(this.http.put<{ success: boolean, data: Subscription }>(`${this.apiUrl}/${id}`, updates));
            if (response.success) {
                const updatedSub = response.data;
                this._subscriptions.update(prev =>
                    prev.map(s => s.id === id ? updatedSub : s)
                );
                return updatedSub;
            }
            return null;
        } catch (error) {
            console.error(`Error updating subscription ${id}:`, error);
            return null;
        }
    }

    /**
     * Delete subscription
     */
    async deleteSubscription(id: number) {
        try {
            const response = await firstValueFrom(this.http.delete<{ success: boolean }>(`${this.apiUrl}/${id}`));
            if (response.success) {
                this._subscriptions.update(prev => prev.filter(s => s.id !== id));
                return true;
            }
            return false;
        } catch (error) {
            console.error(`Error deleting subscription ${id}:`, error);
            return false;
        }
    }

    /**
     * Renew subscription
     */
    async renewSubscription(id: number): Promise<boolean> {
        try {
            const response = await firstValueFrom(this.http.post<{ success: boolean, data: Subscription }>(`${this.apiUrl}/${id}/renew`, {}));
            if (response.success) {
                const renewedSub = response.data;
                this._subscriptions.update(prev => prev.map(s => s.id === id ? renewedSub : s));
                return true;
            }
            return false;
        } catch (error) {
            console.error(`Error renewing subscription ${id}:`, error);
            return false;
        }
    }

    /**
     * Send manual reminder email
     */
    async sendReminder(id: number): Promise<boolean> {
        try {
            const response = await firstValueFrom(this.http.post<{ success: boolean }>(`${this.apiUrl}/${id}/reminder`, {}));
            return response.success;
        } catch (error) {
            console.error(`Error sending reminder for ${id}:`, error);
            return false;
        }
    }

    /**
     * Initiate payment
     */
    async initiatePayment(plan: any): Promise<string | null> {
        try {
            const response = await firstValueFrom(this.http.post<{ success: boolean, data: { checkoutUrl: string } }>(`${this.apiUrl}/payment/initiate`, {
                subscriptionId: plan.id,
                amount: plan.priceMonthly || plan.totalCost
            }));
            return response.success ? response.data.checkoutUrl : null;
        } catch (error) {
            console.error('Error initiating payment:', error);
            return null;
        }
    }

    /**
     * List Plans from API
     */
    async listPlans() {
        try {
            const response = await firstValueFrom(this.http.get<{ success: boolean, data: any[] }>(`${this.apiUrl}/plans`));
            return response.success ? response.data.map(p => ({
                ...p,
                priceMonthly: p.price_monthly || p.priceMonthly || p.price
            })) : [];
        } catch (error) {
            console.error('Error listing plans:', error);
            return [];
        }
    }

    /**
     * Create Plan
     */
    async createPlan(plan: any): Promise<any> {
        try {
            const response = await firstValueFrom(this.http.post<{ success: boolean, data: any }>(`${this.apiUrl}/plans`, plan));
            return response.success ? response.data : null;
        } catch (error) {
            console.error('Error creating plan:', error);
            return null;
        }
    }

    /**
     * Update Plan
     */
    async updatePlan(id: string, plan: any): Promise<any> {
        try {
            const response = await firstValueFrom(this.http.put<{ success: boolean, data: any }>(`${this.apiUrl}/plans/${id}`, plan));
            return response.success ? response.data : null;
        } catch (error) {
            console.error('Error updating plan:', error);
            return null;
        }
    }

    /**
     * Delete Plan
     */
    async deletePlanAPI(id: string): Promise<boolean> {
        try {
            const response = await firstValueFrom(this.http.delete<{ success: boolean }>(`${this.apiUrl}/plans/${id}`));
            return response.success;
        } catch (error) {
            console.error('Error deleting plan:', error);
            return false;
        }
    }

    /**
     * Get subscription by ID
     */
    async getSubscriptionById(id: number): Promise<Subscription | null> {
        try {
            const response = await firstValueFrom(this.http.get<{ success: boolean, data: Subscription }>(`${this.apiUrl}/${id}`));
            return response.success ? response.data : null;
        } catch (error) {
            console.error(`Error getting subscription ${id}:`, error);
            return null;
        }
    }
}

