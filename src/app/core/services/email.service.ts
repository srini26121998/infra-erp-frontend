import { Injectable, signal, computed, inject } from '@angular/core';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { EmailLogEntry, Subscription } from '../models/subscription.model';
import { Invoice } from '../models/invoice.model';

@Injectable({
    providedIn: 'root'
})
export class EmailService {
    private toast = inject(ToastService);

    // Email log storage (in-memory)
    private _emailLogs = signal<EmailLogEntry[]>([]);
    emailLogs = computed(() => this._emailLogs());

    /**
     * Send subscription confirmation email (simulated)
     */
    sendSubscriptionConfirmation(subscription: Subscription): boolean {
        const emailLog: EmailLogEntry = {
            id: this.generateId(),
            type: 'confirmation',
            subscriptionId: subscription.id,
            recipientEmail: subscription.customer_email,
            subject: `Welcome! Your ${subscription.payment_type} has been activated`,
            sentAt: new Date().toISOString(),
            status: 'sent'
        };

        this._emailLogs.update(logs => [emailLog, ...logs]);

        console.log('📧 [EMAIL SERVICE] Sending Subscription Confirmation:', {
            to: subscription.customer_email,
            subject: emailLog.subject,
            subscriptionType: subscription.payment_type,
            plan: subscription.plan,
            startDate: subscription.start_date,
            endDate: subscription.end_date
        });

        this.toast.show(`Confirmation email sent to ${subscription.customer_email}`, 'success');
        return true;
    }

    /**
     * Send invoice notification email (simulated)
     */
    sendInvoiceNotification(invoice: Invoice, subscriptionId?: number): boolean {
        const emailLog: EmailLogEntry = {
            id: this.generateId(),
            type: 'invoice',
            subscriptionId: subscriptionId || 0,
            recipientEmail: invoice.customerEmail || '',
            subject: `Invoice ${invoice.invoiceNumber} - Payment Due`,
            sentAt: new Date().toISOString(),
            status: 'sent'
        };

        this._emailLogs.update(logs => [emailLog, ...logs]);

        console.log('📧 [EMAIL SERVICE] Sending Invoice Notification:', {
            to: invoice.customerEmail,
            invoiceNumber: invoice.invoiceNumber,
            totalAmount: invoice.totalAmount,
            dueDate: invoice.dueDate
        });

        this.toast.show(`Invoice email sent to ${invoice.customerEmail}`, 'success');
        return true;
    }

    /**
     * Send expiry warning email (simulated)
     */
    sendExpiryWarning(subscription: Subscription, daysRemaining: number): boolean {
        const emailLog: EmailLogEntry = {
            id: this.generateId(),
            type: 'expiry_warning',
            subscriptionId: subscription.id,
            recipientEmail: subscription.customer_email,
            subject: `⚠️ Your ${subscription.name} expires in ${daysRemaining} days`,
            sentAt: new Date().toISOString(),
            status: 'sent'
        };

        this._emailLogs.update(logs => [emailLog, ...logs]);

        console.log('📧 [EMAIL SERVICE] Sending Expiry Warning:', {
            to: subscription.customer_email,
            subscriptionName: subscription.name,
            daysRemaining,
            endDate: subscription.end_date,
            autoRenew: subscription.auto_renew
        });

        this.toast.show(`Expiry warning sent to ${subscription.customer_email}`, 'info');
        return true;
    }

    /**
     * Send subscription expired email (simulated)
     */
    sendSubscriptionExpired(subscription: Subscription): boolean {
        const emailLog: EmailLogEntry = {
            id: this.generateId(),
            type: 'expiry_warning',
            subscriptionId: subscription.id,
            recipientEmail: subscription.customer_email,
            subject: `🛑 Your ${subscription.name} subscription has EXPIRED`,
            sentAt: new Date().toISOString(),
            status: 'sent'
        };

        this._emailLogs.update(logs => [emailLog, ...logs]);

        console.log('📧 [EMAIL SERVICE] Sending Expiry Notification (EXPIRED):', {
            to: subscription.customer_email,
            subscriptionName: subscription.name,
            endDate: subscription.end_date
        });

        this.toast.show(`Expired notification sent to ${subscription.customer_email}`, 'error');
        return true;
    }

    /**
     * Send renewal reminder email (simulated)
     */
    sendRenewalReminder(subscription: Subscription): boolean {
        const days = this.getDaysUntilExpiry(subscription);

        if (subscription.status === 'EXPIRED' || days < 0) {
            return this.sendSubscriptionExpired(subscription);
        } else if (subscription.status === 'EXPIRING_SOON' || (days >= 0 && days <= 30)) {
            return this.sendExpiryWarning(subscription, days);
        } else {
            this.toast.show('Reminders are only sent for expired or expiring subscriptions', 'info');
            return false;
        }
    }

    private getDaysUntilExpiry(subscription: Subscription): number {
        const endDate = new Date(subscription.end_date);
        const now = new Date();
        return Math.floor((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    }

    /**
     * Get email template HTML for preview
     */
    getConfirmationTemplate(subscription: Subscription): string {
        return `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">🎉 Welcome to InfraERP</h1>
                </div>
                <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 16px 16px;">
                    <p style="color: #374151; font-size: 16px;">Dear <strong>${subscription.customer_name}</strong>,</p>
                    <p style="color: #6b7280; line-height: 1.6;">Your ${subscription.payment_type} has been successfully activated!</p>
                    
                    <div style="background: #f9fafb; border-radius: 12px; padding: 20px; margin: 20px 0;">
                        <h3 style="color: #111827; margin: 0 0 15px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Subscription Details</h3>
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr><td style="color: #6b7280; padding: 8px 0;">Plan:</td><td style="color: #111827; font-weight: 600;">${subscription.plan}</td></tr>
                            <tr><td style="color: #6b7280; padding: 8px 0;">Type:</td><td style="color: #111827; font-weight: 600;">${subscription.payment_type}</td></tr>
                            <tr><td style="color: #6b7280; padding: 8px 0;">Start Date:</td><td style="color: #111827; font-weight: 600;">${subscription.start_date}</td></tr>
                            <tr><td style="color: #6b7280; padding: 8px 0;">End Date:</td><td style="color: #111827; font-weight: 600;">${subscription.end_date}</td></tr>
                            <tr><td style="color: #6b7280; padding: 8px 0;">Duration:</td><td style="color: #111827; font-weight: 600;">${subscription.duration_years} Year(s)</td></tr>
                            ${subscription.auto_renew ? '<tr><td style="color: #6b7280; padding: 8px 0;">Auto-Renew:</td><td style="color: #22c55e; font-weight: 600;">Enabled ✓</td></tr>' : ''}
                        </table>
                    </div>
                    
                    <p style="color: #6b7280; font-size: 14px;">If you have any questions, please contact our support team.</p>
                    <p style="color: #374151; margin-top: 20px;">Best regards,<br><strong>InfraERP Team</strong></p>
                </div>
            </div>
        `;
    }

    getExpiredTemplate(subscription: Subscription): string {
        return `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #111827 0%, #374151 100%); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">🚫 Subscription Expired</h1>
                </div>
                <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 16px 16px;">
                    <p style="color: #374151; font-size: 16px;">Dear <strong>${subscription.customer_name}</strong>,</p>
                    <p style="color: #6b7280; line-height: 1.6;">Your subscription for <strong>${subscription.name}</strong> has expired on <span style="color: #111827; font-weight: bold;">${subscription.end_date}</span>.</p>
                    
                    <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 20px; margin: 20px 0; text-align: center;">
                        <p style="color: #991b1b; font-size: 16px; font-weight: 600; margin: 0;">Access to premium features has been suspended.</p>
                    </div>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="#" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600;">Renew to Restore Access</a>
                    </div>
                    
                    <p style="color: #374151; margin-top: 20px;">Best regards,<br><strong>InfraERP Team</strong></p>
                </div>
            </div>
        `;
    }

    getExpiryWarningTemplate(subscription: Subscription, daysRemaining: number): string {
        return `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">⚠️ Subscription Expiring Soon</h1>
                </div>
                <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 16px 16px;">
                    <p style="color: #374151; font-size: 16px;">Dear <strong>${subscription.customer_name}</strong>,</p>
                    <p style="color: #6b7280; line-height: 1.6;">Your <strong>${subscription.name}</strong> subscription will expire in <span style="color: #ef4444; font-weight: bold;">${daysRemaining} days</span>.</p>
                    
                    <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 12px; padding: 20px; margin: 20px 0; text-align: center;">
                        <p style="color: #92400e; font-size: 18px; font-weight: 600; margin: 0;">Expires: ${subscription.end_date}</p>
                    </div>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="#" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600;">Renew Now</a>
                    </div>
                    
                    <p style="color: #374151; margin-top: 20px;">Best regards,<br><strong>InfraERP Team</strong></p>
                </div>
            </div>
        `;
    }

    getInvoiceTemplate(invoice: Invoice): string {
        return `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">📄 Invoice ${invoice.invoiceNumber}</h1>
                </div>
                <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 16px 16px;">
                    <p style="color: #374151; font-size: 16px;">Dear <strong>${invoice.customerName}</strong>,</p>
                    <p style="color: #6b7280; line-height: 1.6;">Please find your invoice details below.</p>
                    
                    <div style="background: #f9fafb; border-radius: 12px; padding: 20px; margin: 20px 0;">
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr><td style="color: #6b7280; padding: 8px 0;">Invoice Date:</td><td style="color: #111827; font-weight: 600;">${invoice.invoiceDate}</td></tr>
                            <tr><td style="color: #6b7280; padding: 8px 0;">Due Date:</td><td style="color: #111827; font-weight: 600;">${invoice.dueDate}</td></tr>
                            <tr><td style="color: #6b7280; padding: 8px 0;">Subtotal:</td><td style="color: #111827; font-weight: 600;">₹${invoice.subtotal.toLocaleString()}</td></tr>
                            <tr><td style="color: #6b7280; padding: 8px 0;">Tax:</td><td style="color: #111827; font-weight: 600;">₹${invoice.taxAmount.toLocaleString()}</td></tr>
                            <tr style="border-top: 2px solid #e5e7eb;"><td style="color: #111827; padding: 12px 0; font-weight: 700;">Total Amount:</td><td style="color: #10b981; font-weight: 700; font-size: 18px;">₹${invoice.totalAmount.toLocaleString()}</td></tr>
                        </table>
                    </div>
                    
                    <p style="color: #374151; margin-top: 20px;">Best regards,<br><strong>InfraERP Team</strong></p>
                </div>
            </div>
        `;
    }

    private generateId(): string {
        return 'EMAIL-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    /**
     * Send OTP for verification (simulated)
     */
    sendOtp(email: string, type: string): string {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        console.log(`📧 [EMAIL SERVICE] Sending ${type} verification OTP to ${email}: ${otp}`);
        this.toast.show(`OTP sent to ${email} (Check console for ${type} OTP: ${otp})`, 'success');
        return otp;
    }
}
