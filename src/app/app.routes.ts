import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        component: MainLayoutComponent,
        canActivate: [authGuard],
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            {
                path: 'dashboard',
                loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
            },
            {
                path: 'employees',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./features/employees/employee-list/employee-list.component').then(m => m.EmployeeListComponent)
                    },
                    {
                        path: 'performance',
                        children: [
                            {
                                path: '',
                                loadComponent: () => import('./features/employees/employee-performance/employee-performance.component').then(m => m.EmployeePerformanceComponent)
                            },
                            {
                                path: 'new',
                                loadComponent: () => import('./features/employees/employee-performance/performance-form/performance-form.component').then(m => m.PerformanceFormComponent)
                            },
                            {
                                path: ':id',
                                loadComponent: () => import('./features/employees/employee-performance/performance-form/performance-form.component').then(m => m.PerformanceFormComponent)
                            }
                        ]
                    },
                    {
                        path: 'certifications',
                        children: [
                            {
                                path: '',
                                loadComponent: () => import('./features/employees/employee-certifications/employee-certifications.component').then(m => m.EmployeeCertificationsComponent)
                            },
                            {
                                path: 'new',
                                loadComponent: () => import('./features/employees/employee-certifications/certification-form/certification-form.component').then(m => m.CertificationFormComponent)
                            },
                            {
                                path: ':id',
                                loadComponent: () => import('./features/employees/employee-certifications/certification-form/certification-form.component').then(m => m.CertificationFormComponent)
                            }
                        ]
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./features/employees/employee-form/employee-form.component').then(m => m.EmployeeFormComponent)
                    },
                    {
                        path: 'edit/:id',
                        loadComponent: () => import('./features/employees/employee-form/employee-form.component').then(m => m.EmployeeFormComponent)
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./features/employees/employee-view/employee-view.component').then(m => m.EmployeeViewComponent)
                    }
                ]
            },
            {
                path: 'assets',
                children: [
                    {
                        path: 'employee',
                        children: [
                            {
                                path: '',
                                loadComponent: () => import('./features/assets/employee-assets/employee-assets.component').then(m => m.EmployeeAssetsComponent)
                            },
                            {
                                path: 'new',
                                loadComponent: () => import('./features/assets/employee-assets/employee-asset-form/employee-asset-form.component').then(m => m.EmployeeAssetFormComponent)
                            },
                            {
                                path: 'edit/:id',
                                loadComponent: () => import('./features/assets/employee-assets/employee-asset-form/employee-asset-form.component').then(m => m.EmployeeAssetFormComponent)
                            },
                            {
                                path: ':id',
                                loadComponent: () => import('./features/assets/employee-assets/employee-asset-form/employee-asset-form.component').then(m => m.EmployeeAssetFormComponent)
                            }
                        ]
                    },
                    {
                        path: 'company',
                        children: [
                            {
                                path: '',
                                loadComponent: () => import('./features/assets/company-assets/company-assets.component').then(m => m.CompanyAssetsComponent)
                            },
                            {
                                path: 'new',
                                loadComponent: () => import('./features/assets/company-assets/company-asset-form/company-asset-form.component').then(m => m.CompanyAssetFormComponent)
                            },
                            {
                                path: 'edit/:id',
                                loadComponent: () => import('./features/assets/company-assets/company-asset-form/company-asset-form.component').then(m => m.CompanyAssetFormComponent)
                            },
                            {
                                path: ':id',
                                loadComponent: () => import('./features/assets/company-assets/company-asset-form/company-asset-form.component').then(m => m.CompanyAssetFormComponent)
                            }
                        ]
                    },
                    {
                        path: 'maintenance',
                        loadComponent: () => import('./features/assets/asset-maintenance/asset-maintenance.component').then(m => m.AssetMaintenanceComponent)
                    },
                    {
                        path: 'audits',
                        loadComponent: () => import('./features/assets/asset-audits/asset-audits.component').then(m => m.AssetAuditsComponent)
                    }
                ]
            },
            {
                path: 'subscriptions',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./features/subscriptions/subscription-list/subscription-list.component').then(m => m.SubscriptionListComponent)
                    },
                    {
                        path: 'plans',
                        loadComponent: () => import('./features/subscriptions/subscription-plans/subscription-plans.component').then(m => m.SubscriptionPlansComponent)
                    },
                    {
                        path: 'payment',
                        loadComponent: () => import('./features/subscriptions/payment-simulation/payment-simulation.component').then(m => m.PaymentSimulationComponent)
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./features/subscriptions/subscription-form/subscription-form.component').then(m => m.SubscriptionFormComponent)
                    },
                    {
                        path: 'edit/:id',
                        loadComponent: () => import('./features/subscriptions/subscription-form/subscription-form.component').then(m => m.SubscriptionFormComponent)
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./features/subscriptions/subscription-view/subscription-view.component').then(m => m.SubscriptionViewComponent)
                    }
                ]
            },
            {
                path: 'projects',
                loadComponent: () => import('./features/projects/project-list/project-list.component').then(m => m.ProjectListComponent)
            },
            {
                path: 'tickets',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./features/tickets/ticket-list/ticket-list.component').then(m => m.TicketListComponent)
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./features/tickets/ticket-form/ticket-form.component').then(m => m.TicketFormComponent)
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./features/tickets/ticket-view/ticket-view.component').then(m => m.TicketViewComponent)
                    }

                ],
            },
            {
                path: 'escalations',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./features/escalation/escalation-manager/escalation-manager.component').then(m => m.EscalationManagerComponent)
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./features/escalation/escalation-detail/escalation-detail.component').then(m => m.EscalationDetailComponent)
                    }
                ]
            },
            {
                path: 'projects',
                loadComponent: () => import('./features/projects/project-list/project-list.component').then(m => m.ProjectListComponent)
            },
            {
                path: 'attendance',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./features/attendance/attendance-list/attendance-list.component').then(m => m.AttendanceListComponent)
                    },
                    {
                        path: ':id/insights',
                        loadComponent: () => import('./features/attendance/attendance-list/attendance-insights/attendance-insights.component').then(m => m.AttendanceInsightsComponent)
                    }
                ]
            },
            {
                path: 'departments',
                loadComponent: () => import('./features/departments/department-list/department-list.component').then(m => m.DepartmentListComponent)
            },
            {
                path: 'designations',
                loadComponent: () => import('./features/designations/designation-list/designation-list.component').then(m => m.DesignationListComponent)
            },
            {
                path: 'jobs',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./features/jobs/job-list/job-list.component').then(m => m.JobListComponent)
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./features/jobs/job-form/job-opening-form.component').then(m => m.JobOpeningFormComponent)
                    },
                    {
                        path: 'edit/:id',
                        loadComponent: () => import('./features/jobs/job-form/job-opening-form.component').then(m => m.JobOpeningFormComponent)
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./features/jobs/job-form/job-opening-form.component').then(m => m.JobOpeningFormComponent)
                    }
                ]
            },
            {
                path: 'leave',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./features/leave/leave-list/leave-list.component').then(m => m.LeaveListComponent)
                    },
                    {
                        path: 'approval',
                        children: [
                            {
                                path: '',
                                loadComponent: () => import('./features/leave/leave-approval/leave-approval.component').then(m => m.LeaveApprovalComponent)
                            },
                            {
                                path: 'new',
                                loadComponent: () => import('./features/leave/leave-form/leave-form.component').then(m => m.LeaveFormWizardComponent)
                            },
                            {
                                path: 'edit/:id',
                                loadComponent: () => import('./features/leave/leave-form/leave-form.component').then(m => m.LeaveFormWizardComponent)
                            },
                            {
                                path: 'review/:id',
                                loadComponent: () => import('./features/leave/leave-review/leave-review.component').then(m => m.LeaveReviewComponent)
                            }
                        ]
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./features/leave/leave-form/leave-form.component').then(m => m.LeaveFormWizardComponent)
                    }
                ]
            },
            {
                path: 'contracts',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./features/contracts/contract-list/contract-list.component').then(m => m.ContractListComponent)
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./features/contracts/contract-form/contract-form.component').then(m => m.ContractFormComponent)
                    },
                    {
                        path: 'edit/:id',
                        loadComponent: () => import('./features/contracts/contract-form/contract-form.component').then(m => m.ContractFormComponent)
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./features/contracts/contract-form/contract-form.component').then(m => m.ContractFormComponent)
                    }
                ]
            },
            {
                path: 'revenue',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./features/revenue/revenue-dashboard/revenue-dashboard.component').then(m => m.RevenueDashboardComponent)
                    },
                    {
                        path: 'ra-bills',
                        children: [
                            {
                                path: '',
                                loadComponent: () => import('./features/revenue/ra-bill-list/ra-bill-list.component').then(m => m.RaBillListComponent)
                            },
                            {
                                path: 'new',
                                loadComponent: () => import('./features/revenue/ra-bill-form/ra-bill-form.component').then(m => m.RaBillFormComponent)
                            },
                            {
                                path: 'edit/:id',
                                loadComponent: () => import('./features/revenue/ra-bill-form/ra-bill-form.component').then(m => m.RaBillFormComponent)
                            },
                            {
                                path: ':id',
                                loadComponent: () => import('./features/revenue/ra-bill-form/ra-bill-form.component').then(m => m.RaBillFormComponent)
                            }
                        ]
                    }
                ]
            },
            {
                path: 'amc',
                children: [
                    {
                        path: '',
                        children: [
                            {
                                path: '',
                                loadComponent: () => import('./features/amc/amc-list/amc-list.component').then(m => m.AmcListComponent)
                            },
                            {
                                path: 'new',
                                loadComponent: () => import('./features/amc/amc-form/amc-form.component').then(m => m.AmcFormComponent)
                            },
                            {
                                path: 'edit/:id',
                                loadComponent: () => import('./features/amc/amc-form/amc-form.component').then(m => m.AmcFormComponent)
                            },
                            {
                                path: ':id',
                                loadComponent: () => import('./features/amc/amc-form/amc-form.component').then(m => m.AmcFormComponent)
                            }
                        ]
                    },
                    {
                        path: 'tickets',
                        children: [
                            {
                                path: '',
                                loadComponent: () => import('./features/amc/service-ticket-list/service-ticket-list.component').then(m => m.ServiceTicketListComponent)
                            },
                            {
                                path: 'new',
                                loadComponent: () => import('./features/amc/service-ticket-form/service-ticket-form.component').then(m => m.ServiceTicketFormComponent)
                            },
                            {
                                path: 'edit/:id',
                                loadComponent: () => import('./features/amc/service-ticket-form/service-ticket-form.component').then(m => m.ServiceTicketFormComponent)
                            },
                            {
                                path: ':id',
                                loadComponent: () => import('./features/amc/service-ticket-form/service-ticket-form.component').then(m => m.ServiceTicketFormComponent)
                            }
                        ]
                    }
                ]
            },
            {
                path: 'payroll',
                children: [
                    {
                        path: 'timesheet',
                        loadComponent: () => import('./features/payroll/timesheet/timesheet.component').then(m => m.TimesheetComponent)
                    },
                    {
                        path: '',
                        loadComponent: () => import('./features/payroll/payroll-list/payroll-list.component').then(m => m.PayrollListComponent)
                    },
                    {
                        path: 'process',
                        loadComponent: () => import('./features/payroll/payroll-process/payroll-process.component').then(m => m.PayrollProcessComponent)
                    },
                    {
                        path: 'view/:id',
                        loadComponent: () => import('./features/payroll/payroll-detail/payroll-detail.component').then(m => m.PayrollDetailComponent)
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./features/payroll/payroll-form/payroll-form.component').then(m => m.PayrollFormComponent)
                    },
                    {
                        path: 'edit/:id',
                        loadComponent: () => import('./features/payroll/payroll-form/payroll-form.component').then(m => m.PayrollFormComponent)
                    },
                    {
                        path: 'salary-structure',
                        children: [
                            {
                                path: '',
                                loadComponent: () => import('./features/payroll/salary-structure/salary-structure.component').then(m => m.SalaryStructureComponent)
                            },
                            {
                                path: 'view/:id',
                                loadComponent: () => import('./features/payroll/salary-view/salary-view.component').then(m => m.SalaryViewComponent)
                            },
                            {
                                path: 'edit/:id',
                                loadComponent: () => import('./features/payroll/salary-form/salary-form.component').then(m => m.SalaryFormComponent)
                            }
                        ]
                    },
                    {
                        path: 'payslip/:id',
                        loadComponent: () => import('./features/payroll/payslip-view/payslip-view.component').then(m => m.PayslipViewComponent)
                    },
                    {
                        path: 'settings',
                        loadComponent: () => import('./features/payroll/payroll-settings/payroll-settings.component').then(m => m.PayrollSettingsComponent)
                    }
                ]
            },
            {
                path: 'companies',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./features/companies/company-list/company-list.component').then(m => m.CompanyListComponent)
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./features/companies/company-form/company-form.component').then(m => m.CompanyFormComponent)
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./features/companies/company-view/company-view.component').then(m => m.CompanyViewComponent)
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./features/companies/company-form/company-form.component').then(m => m.CompanyFormComponent)
                    }
                ]
            },
            {
                path: 'branches',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./features/branches/branch-list/branch-list.component').then(m => m.BranchListComponent)
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./features/branches/branch-form/branch-form.component').then(m => m.BranchFormComponent)
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./features/branches/branch-view/branch-view.component').then(m => m.BranchViewComponent)
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./features/branches/branch-form/branch-form.component').then(m => m.BranchFormComponent)
                    }
                ]
            },
            {
                path: 'reports',
                loadComponent: () => import('./features/reports/report-list/report-list.component').then(m => m.ReportListComponent)
            },
            {
                path: 'invoices',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./features/invoices/invoice-list/invoice-list.component').then(m => m.InvoiceListComponent)
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./features/invoices/invoice-form/invoice-form.component').then(m => m.InvoiceFormComponent)
                    },
                    {
                        path: 'edit/:id',
                        loadComponent: () => import('./features/invoices/invoice-form/invoice-form.component').then(m => m.InvoiceFormComponent)
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./features/invoices/invoice-details/invoice-details.component').then(m => m.InvoiceDetailsComponent)
                    }
                ]
            },
            {
                // Tracking routes
                path: 'tracking',
                children: [
                    {
                        path: 'live',
                        loadComponent: () => import('./features/tracking/live-tracking/live-tracking.component').then(m => m.LiveTrackingComponent)
                    }
                ]
            },
            {
                path: 'workflow',
                children: [
                    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
                    { path: 'company', redirectTo: 'company/dashboard', pathMatch: 'full' },
                    { path: 'helpdesk', redirectTo: 'helpdesk/dashboard', pathMatch: 'full' },
                    { path: 'employee', redirectTo: 'employee/dashboard', pathMatch: 'full' },
                    { path: 'manager', redirectTo: 'manager/dashboard', pathMatch: 'full' },
                    {
                        path: 'dashboard',
                        loadComponent: () => import('./features/workflow/workflow-list/workflow-list.component').then(m => m.WorkflowListComponent)
                    },
                    // Company Routes
                    { path: 'company/dashboard', loadComponent: () => import('./features/workflow/company/dashboard/dashboard.component').then(m => m.CompanyDashboardComponent) },
                    { path: 'company/create', loadComponent: () => import('./features/workflow/company/create-request/create-request.component').then(m => m.CreateRequestComponent) },
                    { path: 'company/requests', loadComponent: () => import('./features/workflow/company/request-list/request-list.component').then(m => m.RequestListComponent) },
                    { path: 'company/notifications', loadComponent: () => import('./features/notifications/notification-list/notification-list.component').then(m => m.NotificationListComponent) },
                    { path: 'company/profile', loadComponent: () => import('./features/employees/profile/profile.component').then(m => m.ProfileComponent) },

                    // Helpdesk Routes
                    { path: 'helpdesk/dashboard', loadComponent: () => import('./features/workflow/helpdesk/dashboard/dashboard.component').then(m => m.HelpdeskDashboardComponent) },
                    { path: 'helpdesk/incoming', loadComponent: () => import('./features/workflow/helpdesk/incoming-requests/incoming-requests.component').then(m => m.IncomingRequestsComponent) },
                    { path: 'helpdesk/assign', loadComponent: () => import('./features/workflow/helpdesk/assign-tasks/assign-tasks.component').then(m => m.AssignTasksComponent) },
                    { path: 'helpdesk/employees', loadComponent: () => import('./features/employees/employee-list/employee-list.component').then(m => m.EmployeeListComponent) },
                    { path: 'helpdesk/sla', loadComponent: () => import('./features/workflow/helpdesk/sla-setup/sla-setup.component').then(m => m.SlaSetupComponent) },
                    { path: 'helpdesk/reports', loadComponent: () => import('./features/reports/report-list/report-list.component').then(m => m.ReportListComponent) },
                    { path: 'helpdesk/notifications', loadComponent: () => import('./features/notifications/notification-list/notification-list.component').then(m => m.NotificationListComponent) },

                    // Employee Routes
                    { path: 'employee/dashboard', loadComponent: () => import('./features/workflow/employee/dashboard/dashboard.component').then(m => m.EmployeeDashboardComponent) },
                    { path: 'employee/tasks', loadComponent: () => import('./features/workflow/employee/task-list/task-list.component').then(m => m.TaskListComponent) },
                    { path: 'employee/details', loadComponent: () => import('./features/workflow/employee/task-details/task-details.component').then(m => m.TaskDetailsComponent) },
                    { path: 'employee/submit', loadComponent: () => import('./features/workflow/employee/submit-work/submit-work.component').then(m => m.SubmitWorkComponent) },
                    { path: 'employee/notifications', loadComponent: () => import('./features/notifications/notification-list/notification-list.component').then(m => m.NotificationListComponent) },

                    // Manager Routes
                    { path: 'manager/dashboard', loadComponent: () => import('./features/workflow/manager/dashboard/dashboard.component').then(m => m.ManagerDashboardComponent) },
                    { path: 'manager/pending', loadComponent: () => import('./features/workflow/manager/pending-approvals/pending-approvals.component').then(m => m.PendingApprovalsComponent) },
                    { path: 'manager/history', loadComponent: () => import('./features/workflow/manager/approval-history/approval-history.component').then(m => m.ApprovalHistoryComponent) },
                    { path: 'manager/reports', loadComponent: () => import('./features/reports/report-list/report-list.component').then(m => m.ReportListComponent) },
                    { path: 'manager/notifications', loadComponent: () => import('./features/notifications/notification-list/notification-list.component').then(m => m.NotificationListComponent) }
                ]
            },
            {
                path: 'roles',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./features/admin/role-list/role-list.component').then(m => m.RoleListComponent)
                    },
                    {
                        path: 'new',
                        loadComponent: () => import('./features/admin/role-form/role-form.component').then(m => m.RoleFormComponent)
                    },
                    {
                        path: ':id',
                        loadComponent: () => import('./features/admin/role-view/role-view.component').then(m => m.RoleViewComponent)
                    },
                    {
                        path: ':id/edit',
                        loadComponent: () => import('./features/admin/role-form/role-form.component').then(m => m.RoleFormComponent)
                    }
                ]
            },
            {
                path: 'audit-logs',
                loadComponent: () => import('./features/admin/audit-logs/audit-logs.component').then(m => m.AuditLogsComponent)
            },
            {
                path: 'settings',
                loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent)
            },
            {
                path: 'profile',
                loadComponent: () => import('./features/employees/profile/profile.component').then(m => m.ProfileComponent)
            },
            {
                path: 'notifications',
                loadComponent: () => import('./features/notifications/notification-list/notification-list.component').then(m => m.NotificationListComponent)
            }
        ]
    },
    {
        path: 'auth',
        children: [
            { path: 'login', loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent) },
            { path: 'signup', loadComponent: () => import('./auth/signup/signup.component').then(m => m.SignUpComponent) },
            { path: 'forgot-password', loadComponent: () => import('./auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent) },
            { path: 'verify-otp', loadComponent: () => import('./auth/verify-otp/verify-otp.component').then(m => m.VerifyOtpComponent) },
            { path: 'reset-password', loadComponent: () => import('./auth/reset-password/reset-password.component').then(m => m.ResetPasswordComponent) },
            { path: '', redirectTo: 'login', pathMatch: 'full' }
        ]
    },
    { path: '**', redirectTo: 'auth/login' }
];
