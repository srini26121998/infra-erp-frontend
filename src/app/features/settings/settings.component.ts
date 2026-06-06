import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CardComponent } from '../../shared/ui/card/card.component';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { InputComponent } from '../../shared/ui/input/input.component';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../shared/ui/toast/toast.component';
import { environment } from '../../../environments/environment.dev';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, CardComponent, ButtonComponent, InputComponent, ToastComponent],
  template: `
    <app-toast></app-toast>
    <div class="space-y-4 p-4 lg:p-6">
      <div>
        <h1 class="text-2xl font-medium text-surface-900">Settings</h1>
        <p class="text-surface-500">Manage your application preferences</p>
      </div>

      <div class="flex gap-2 overflow-x-auto mb-2">
        <button 
          *ngFor="let tab of tabs" 
          (click)="activeTab = tab.id"
          [class.bg-gradient-to-r]="activeTab === tab.id"
          [class.from-emerald-400]="activeTab === tab.id"
          [class.to-emerald-500]="activeTab === tab.id"
          [class.text-white]="activeTab === tab.id"
          [class.shadow-md]="activeTab === tab.id"
          [class.border-transparent]="activeTab === tab.id"
          [class.bg-white]="activeTab !== tab.id"
          [class.text-surface-500]="activeTab !== tab.id"
          [class.border-surface-200]="activeTab !== tab.id"
          class="px-5 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200 hover:shadow-sm active:scale-95">
          {{ tab.label }}
        </button>
      </div>

      <div [ngSwitch]="activeTab">
        <!-- General Settings -->
        <div *ngSwitchCase="'general'" class="space-y-4">
          <app-card title="Project Details">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <app-input label="Company Name" [(ngModel)]="settings.companyName" name="companyName" [noMargin]="true"></app-input>
              <app-input label="Company Email" [(ngModel)]="settings.companyEmail" name="companyEmail" [noMargin]="true"></app-input>
              <app-input label="Website" [(ngModel)]="settings.website" name="website" [noMargin]="true"></app-input>
              <div class="space-y-1.5">
                <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Timezone</label>
                <select [(ngModel)]="settings.timezone" class="w-full rounded-lg border-surface-200 bg-white px-4 py-2.5 text-sm focus:border-primary-500 focus:ring-primary-500">
                  <option value="Asia/Kolkata">(GMT+05:30) Mumbai, Kolkata</option>
                  <option value="UTC">(GMT+00:00) UTC</option>
                  <option value="America/New_York">(GMT-05:00) Eastern Time</option>
                  <option value="America/Chicago">(GMT-06:00) Central Time</option>
                  <option value="America/Los_Angeles">(GMT-08:00) Pacific Time</option>
                  <option value="Europe/London">(GMT+00:00) London</option>
                  <option value="Asia/Dubai">(GMT+04:00) Dubai</option>
                  <option value="Asia/Singapore">(GMT+08:00) Singapore</option>
                </select>
              </div>
              <div class="space-y-1.5">
                <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Currency</label>
                <select [(ngModel)]="settings.currency" class="w-full rounded-lg border-surface-200 bg-white px-4 py-2.5 text-sm focus:border-primary-500 focus:ring-primary-500">
                  <option value="INR">₹ INR (Indian Rupee)</option>
                  <option value="USD">$ USD (US Dollar)</option>
                  <option value="EUR">€ EUR (Euro)</option>
                  <option value="GBP">£ GBP (British Pound)</option>
                  <option value="AED">AED (UAE Dirham)</option>
                  <option value="SGD">SGD (Singapore Dollar)</option>
                </select>
              </div>
              <div class="space-y-1.5">
                <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Date Format</label>
                <select [(ngModel)]="settings.dateFormat" class="w-full rounded-lg border-surface-200 bg-white px-4 py-2.5 text-sm focus:border-primary-500 focus:ring-primary-500">
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
              <app-input label="Financial Year Start" [(ngModel)]="settings.financialYearStart" name="fyStart" placeholder="April" [noMargin]="true"></app-input>
            </div>
          </app-card>
        </div>

        <!-- Security Settings -->
        <div *ngSwitchCase="'security'" class="space-y-4">
          <app-card title="Change Password">
            <div class="max-w-md space-y-4">
              <app-input label="Current Password" type="password" [(ngModel)]="passwordForm.oldPassword" name="currPass" class="block" [noMargin]="true"></app-input>
              <app-input label="New Password" type="password" [(ngModel)]="passwordForm.newPassword" name="newPass" class="block" [noMargin]="true"></app-input>
              <app-input label="Confirm New Password" type="password" [(ngModel)]="passwordForm.confirmPassword" name="confPass" class="block" [noMargin]="true"></app-input>
              <div class="pt-2">
                <app-button (onClick)="updatePassword()" [loading]="updatingPassword" class="block">Update Password</app-button>
              </div>
            </div>
          </app-card>
        </div>

        <!-- Notification Settings -->
        <div *ngSwitchCase="'notifications'" class="space-y-4">
          <app-card title="Email Notifications">
            <div class="space-y-4">
              <div *ngFor="let n of notifications" class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3 sm:py-2">
                <div class="min-w-0 break-words">
                  <p class="font-medium text-surface-900">{{ n.title }}</p>
                  <p class="text-sm text-surface-500">{{ n.desc }}</p>
                </div>
                <label class="relative inline-flex items-center cursor-pointer shrink-0">
                  <input type="checkbox" [(ngModel)]="n.enabled" class="sr-only peer">
                  <div class="w-11 h-6 bg-surface-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
            </div>
          </app-card>
        </div>

        <!-- Escalation Settings -->
        <div *ngSwitchCase="'escalation'" class="space-y-6">
          <app-card title="SLA Configuration">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                 <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Default SLA Time</label>
                 <select [(ngModel)]="escalationSettings.defaultSla" class="w-full rounded-lg border-surface-200 bg-white px-4 py-2.5 text-sm focus:border-primary-500 focus:ring-primary-500">
                    <option value="6">6 Hours</option>
                    <option value="12">12 Hours</option>
                    <option value="24">24 Hours</option>
                    <option value="48">48 Hours</option>
                 </select>
              </div>
            </div>
          </app-card>
          
          <app-card title="Escalation Thresholds">
             <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
               <app-input label="Level 1 Escalation (Hours after Due)" type="number" [(ngModel)]="escalationSettings.l1Threshold" [noMargin]="true"></app-input>
               <app-input label="Level 2 Escalation (Hours after L1)" type="number" [(ngModel)]="escalationSettings.l2Threshold" [noMargin]="true"></app-input>
             </div>
          </app-card>

          <app-card title="SLA Priority Matrix">
            <div class="overflow-x-auto">
              <table class="w-full text-sm text-left">
                <thead class="text-[10px] font-medium text-surface-400  tracking-wide bg-surface-50">
                  <tr>
                    <th class="px-4 py-3">Priority</th>
                    <th class="px-4 py-3">Response SLA (Hrs)</th>
                    <th class="px-4 py-3">Resolution SLA (Hrs)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let p of priorityList" class="bg-white border-b hover:bg-surface-50">
                    <td class="px-4 py-3 font-medium text-surface-900">{{p}}</td>
                    <td class="px-4 py-3">
                      <input type="number" [(ngModel)]="slaMatrix[p].response" class="w-20 rounded-lg border-surface-200 py-1 px-2 text-sm focus:ring-primary-500">
                    </td>
                    <td class="px-4 py-3">
                      <input type="number" [(ngModel)]="slaMatrix[p].resolution" class="w-20 rounded-lg border-surface-200 py-1 px-2 text-sm focus:ring-primary-500">
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </app-card>

          <app-card title="Module Activation">
            <div class="space-y-4">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3 sm:py-2">
                    <div class="min-w-0 break-words">
                        <p class="font-medium text-surface-900">Helpdesk Module</p>
                        <p class="text-sm text-surface-500">Enable auto-escalation for support tickets</p>
                    </div>
                     <label class="relative inline-flex items-center cursor-pointer shrink-0">
                        <input type="checkbox" [(ngModel)]="escalationSettings.enableHelpdesk" class="sr-only peer">
                        <div class="w-11 h-6 bg-surface-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                     </label>
                </div>
                 <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3 sm:py-2">
                    <div class="min-w-0 break-words">
                        <p class="font-medium text-surface-900">Projects Module</p>
                        <p class="text-sm text-surface-500">Enable auto-escalation for project tasks</p>
                    </div>
                     <label class="relative inline-flex items-center cursor-pointer shrink-0">
                        <input type="checkbox" [(ngModel)]="escalationSettings.enableProjects" class="sr-only peer">
                        <div class="w-11 h-6 bg-surface-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                     </label>
                </div>
            </div>
          </app-card>
        </div>
      </div>

      <div class="flex flex-col sm:flex-row justify-end gap-3 mt-6">
        <app-button variant="secondary" (onClick)="restoreDefaults()" class="w-full sm:w-auto">Restore Defaults</app-button>
        <app-button (onClick)="saveSettings()" [loading]="saving" class="w-full sm:w-auto">
          Save Changes
        </app-button>
      </div>
    </div>
  `
})
export class SettingsComponent implements OnInit {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiBaseUrl}/settings`;

  activeTab = 'general';
  saving = false;
  loading = false;
  updatingPassword = false;

  tabs = [
    { id: 'general', label: 'General' },
    { id: 'security', label: 'Security' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'escalation', label: 'Escalation' }
  ];

  settings: any = {
    companyName: '',
    companyEmail: '',
    website: '',
    timezone: 'Asia/Kolkata',
    currency: 'INR',
    dateFormat: 'DD/MM/YYYY',
    financialYearStart: 'April'
  };

  passwordForm = {
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  notifications = [
    { title: 'Email Alerts', desc: 'Receive email alerts for critical events', enabled: true },
    { title: 'Project Updates', desc: 'Notify when project status changes', enabled: true },
    { title: 'Security Alerts', desc: 'Get notified about new login attempts', enabled: false },
    { title: 'Leave Updates', desc: 'Notifications for leave approvals and rejections', enabled: true },
    { title: 'Payroll Alerts', desc: 'Receive alerts when payroll is processed', enabled: true }
  ];

  priorityList: ('Low' | 'Medium' | 'High' | 'Critical')[] = ['Critical', 'High', 'Medium', 'Low'];
  slaMatrix: Record<string, { response: number, resolution: number }> = {
    'Critical': { response: 1, resolution: 4 },
    'High': { response: 4, resolution: 12 },
    'Medium': { response: 8, resolution: 24 },
    'Low': { response: 24, resolution: 72 }
  };

  escalationSettings = {
    defaultSla: '24',
    l1Threshold: '4',
    l2Threshold: '8',
    enableHelpdesk: true,
    enableProjects: false
  };

  constructor(private toast: ToastService) { }

  ngOnInit() {
    this.loadSettings();
  }

  /** Load settings from backend API */
  loadSettings() {
    this.loading = true;
    this.http.get<any>(`${this.apiUrl}/global`).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const d = res.data;
          this.settings = {
            companyName: d.company_name || '',
            companyEmail: d.company_email || '',
            website: d.website || '',
            timezone: d.timezone || 'Asia/Kolkata',
            currency: d.currency || 'INR',
            dateFormat: d.date_format || 'DD/MM/YYYY',
            financialYearStart: d.financial_year_start || 'April'
          };

          // Load escalation settings if present
          if (d.escalation_rules) {
            const rules = typeof d.escalation_rules === 'string' ? JSON.parse(d.escalation_rules) : d.escalation_rules;
            this.escalationSettings = {
              defaultSla: rules.defaultSla || '24',
              l1Threshold: rules.l1Threshold || '4',
              l2Threshold: rules.l2Threshold || '8',
              enableHelpdesk: rules.enableHelpdesk ?? true,
              enableProjects: rules.enableProjects ?? false
            };
            if (rules.slaMatrix) {
              this.slaMatrix = rules.slaMatrix;
            }
          }
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        // Use defaults if API fails (first-time setup)
      }
    });
  }

  /** Save all settings to backend API */
  saveSettings() {
    this.saving = true;
    const payload = {
      company_name: this.settings.companyName,
      company_email: this.settings.companyEmail,
      website: this.settings.website,
      logo_url: null,
      currency: this.settings.currency,
      timezone: this.settings.timezone,
      date_format: this.settings.dateFormat,
      financial_year_start: this.settings.financialYearStart,
      smtp_config: null,
      approval_matrix: null,
      escalation_rules: JSON.stringify({
        defaultSla: this.escalationSettings.defaultSla,
        l1Threshold: this.escalationSettings.l1Threshold,
        l2Threshold: this.escalationSettings.l2Threshold,
        enableHelpdesk: this.escalationSettings.enableHelpdesk,
        enableProjects: this.escalationSettings.enableProjects,
        slaMatrix: this.slaMatrix
      })
    };

    this.http.put<any>(`${this.apiUrl}/global`, payload).subscribe({
      next: (res) => {
        this.saving = false;
        if (res.success) {
          this.toast.show('Settings saved successfully', 'success');
        }
      },
      error: (err) => {
        this.saving = false;
        this.toast.show(err.error?.message || 'Failed to save settings', 'error');
      }
    });
  }

  /** Update password via backend API */
  updatePassword() {
    if (!this.passwordForm.oldPassword || !this.passwordForm.newPassword) {
      this.toast.show('Please fill in all password fields', 'error');
      return;
    }

    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      this.toast.show('New password and confirmation do not match', 'error');
      return;
    }

    if (this.passwordForm.newPassword.length < 8) {
      this.toast.show('New password must be at least 8 characters', 'error');
      return;
    }

    this.updatingPassword = true;
    this.http.post<any>(`${environment.apiBaseUrl}/auth/change-password`, {
      oldPassword: this.passwordForm.oldPassword,
      newPassword: this.passwordForm.newPassword
    }).subscribe({
      next: (res) => {
        this.updatingPassword = false;
        this.toast.show('Password updated successfully', 'success');
        this.passwordForm = { oldPassword: '', newPassword: '', confirmPassword: '' };
      },
      error: (err) => {
        this.updatingPassword = false;
        this.toast.show(err.error?.message || 'Failed to update password', 'error');
      }
    });
  }

  /** Restore default settings */
  restoreDefaults() {
    this.settings = {
      companyName: 'IT Infra ERP',
      companyEmail: 'admin@it-infra.com',
      website: 'https://it-infra.erp',
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      dateFormat: 'DD/MM/YYYY',
      financialYearStart: 'April'
    };
    this.escalationSettings = {
      defaultSla: '24',
      l1Threshold: '4',
      l2Threshold: '8',
      enableHelpdesk: true,
      enableProjects: false
    };
    this.slaMatrix = {
      'Critical': { response: 1, resolution: 4 },
      'High': { response: 4, resolution: 12 },
      'Medium': { response: 8, resolution: 24 },
      'Low': { response: 24, resolution: 72 }
    };
    this.toast.show('Settings restored to defaults. Click Save to apply.', 'info');
  }
}
