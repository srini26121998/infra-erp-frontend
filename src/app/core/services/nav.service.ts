import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NavGroup, UserRole } from '../models/navigation.model';
import { environment } from '../../../environments/environment.dev';
import { catchError, of, tap } from 'rxjs';
import { AuthService } from '../auth/auth.service';

@Injectable({
    providedIn: 'root'
})
export class NavService {
    private http = inject(HttpClient);
    private authService = inject(AuthService);

    private getInitialRole(): UserRole {
        const user = this.authService.currentUser();
        // Fallback to super-admin if no user or role is found, but normally should be user's role
        return (user?.role as UserRole) || 'super-admin';
    }

    private currentRole = signal<UserRole>(this.getInitialRole());
    private actualRole = signal<UserRole>(this.getInitialRole());
    private dynamicMenuItems = signal<NavGroup[]>([]);

    public menuItems = computed(() => {
        const rawItems = this.dynamicMenuItems().length > 0
            ? this.dynamicMenuItems()
            : this.getMenuItemsByRole(this.currentRole());
        return this.mapToUserFriendly(rawItems);
    });

    private mapToUserFriendly(groups: NavGroup[]): NavGroup[] {
        const groupMappings: { [key: string]: string } = {
            'Main': 'Overview',
            'HR & Management': 'HR & Employee Directory',
            'Leave Management': 'Leave & Attendance',
            'Payroll': 'Payroll & Compensation',
            'Setup': 'System Configurations',
            'Contracts': 'Client Contracts',
            'Administration': 'System Administration',
            'Organization': 'Corporate Setup',
            'Projects': 'Project Workspace',
            'IT Assets & Support': 'IT Infrastructure & Support',
            'Finance': 'Financial Ledgers',
            'Revenue': 'Revenue Operations',
            'AMC & Services': 'Service Agreements',
            'Client Portal': 'Client Portal Workspace',
            'Helpdesk Support': 'Helpdesk Support Operations',
            'Employee Workspace': 'Employee Workspace',
            'Management Portal': 'Management Portal Workspace'
        };

        const itemMappings: { [key: string]: string } = {
            'Dashboard': 'Dashboard',
            'Employees': 'Employee',
            'Performance Appraisals': 'Performance Appraisals',
            'Training & Certifications': 'Training & Certifications',
            'Attendance': 'Attendance',
            'Leave Management': 'Leave Management',
            'Leave Approvals': 'Approval Workspace',
            'Payroll': 'Payroll Registers',
            'Departments': 'Departments',
            'Designations': 'Designations',
            'Job Openings': 'Job Openings',
            'Salary Structures': 'Salary Structures',
            'All Projects': 'All Projects',
            'Employee Assets': 'Employee Assets',
            'Company Assets': 'Company Assets',
            'Asset Maintenance': 'Asset Maintenance',
            'Asset Audits': 'Asset Audits',
            'Software Subscriptions': 'Software Subscriptions',
            'Subscription Plans': 'Subscription Plans',
            'Helpdesk Tickets': 'Helpdesk Tickets',
            'Companies': 'Companies',
            'Branches': 'Branches',
            'Invoices': 'Invoices',
            'Contracts': 'Contracts',
            'Revenue Dashboard': 'Revenue Dashboard',
            'RA Bills': 'RA Bills',
            'AMC Contracts': 'AMC Contracts',
            'Timesheets': 'Employee Timesheets',
            'Roles & Permissions': 'Access Control',
            'Workflows': 'Business Workflows',
            'Escalation Rules': 'Escalation Protocols',
            'System Reports': 'Analytical Reports',
            'Audit Logs': 'Activity Audits',
            'Create Request': 'Raise Support Case',
            'My Requests': 'My Cases History',
            'Support Profile': 'Contact Helpdesk',
            'Support Dashboard': 'Support Metrics',
            'Incoming Tickets': 'Incoming Support Cases',
            'Task Allocation': 'Assign Support Tasks',
            'Team Directory': 'Support Team Directory',
            'SLA Tracking': 'SLA Protocols',
            'Performance Reports': 'Performance Analytics',
            'My Tasks': 'Assigned Tasks',
            'Task Details': 'Task Information',
            'Support Center': 'Support Center Hub',
            'Asset List': 'My Allocated Assets',
            'Manager Dashboard': 'Manager Overview',
            'Approvals': 'Pending Approvals',
            'Leave Requests': 'Leave Review Workspace',
            'Approval History': 'Approval Log History',
            'Team Analytics': 'Team Metrics',
            'System Settings': 'Application Settings'
        };

        return groups.map(group => ({
            ...group,
            groupTitle: groupMappings[group.groupTitle] || group.groupTitle,
            items: group.items.map(item => {
                let mappedRoute = item.route;
                if (mappedRoute === '/amc/contracts') {
                    mappedRoute = '/amc';
                }
                return {
                    ...item,
                    title: itemMappings[item.title] || item.title,
                    route: mappedRoute
                };
            })
        }));
    }

    constructor() {
        this.fetchMenu().subscribe();
    }

    fetchMenu(role?: string) {
        const query = role ? `?role=${role}` : '';
        return this.http.get<any>(`${environment.apiBaseUrl}/navigation/menu${query}`).pipe(
            tap(res => {
                if (res.success && res.data) {
                    this.dynamicMenuItems.set(res.data);
                }
            }),
            catchError(() => of(null))
        );
    }

    setRole(role: UserRole) {
        this.currentRole.set(role);
        this.fetchMenu(role).subscribe();
    }

    getRole() {
        return this.currentRole();
    }

    setActualRole(role: UserRole) {
        this.actualRole.set(role);
        // Usually, initializing with actual role also sets the current simulation role
        this.currentRole.set(role);
        this.fetchMenu(role).subscribe();
    }

    getActualRole() {
        return this.actualRole();
    }

    private getMenuItemsByRole(role: UserRole): NavGroup[] {
        const commonMain: NavGroup = {
            groupTitle: 'Main',
            items: [
                { title: 'Dashboard', icon: 'dashboard', route: '/dashboard' }
            ]
        };

        const hrmGroup: NavGroup = {
            groupTitle: 'HR & Management',
            items: [
                { title: 'Employees', icon: 'people', route: '/employees', exactMatch: true },
                { title: 'Performance Appraisals', icon: 'stars', route: '/employees/performance' },
                { title: 'Training & Certifications', icon: 'school', route: '/employees/certifications' },
                { title: 'Attendance', icon: 'schedule', route: '/attendance' },
                { title: 'Leave Management', icon: 'event_busy', route: '/leave', exactMatch: true },
                { title: 'Leave Approvals', icon: 'how_to_reg', route: '/leave/approval' },
                { title: 'Payroll', icon: 'payments', route: '/payroll', exactMatch: true },
                { title: 'Departments', icon: 'business', route: '/departments' },
                { title: 'Designations', icon: 'badge', route: '/designations' },
                { title: 'Job Openings', icon: 'work_outline', route: '/jobs' }
            ]
        };

        const payrollServicesGroup: NavGroup = {
            groupTitle: 'Payroll',
            items: [
                { title: 'Salary Structures', icon: 'account_balance_wallet', route: '/payroll/salary-structure' }
            ]
        };

        const projectsGroup: NavGroup = {
            groupTitle: 'Projects',
            items: [
                { title: 'All Projects', icon: 'folder_shared', route: '/projects' }
            ]
        };

        const itInfraGroup: NavGroup = {
            groupTitle: 'IT Assets & Support',
            items: [
                { title: 'Employee Assets', icon: 'person_add', route: '/assets/employee' },
                { title: 'Company Assets', icon: 'business_center', route: '/assets/company' },
                { title: 'Asset Maintenance', icon: 'build', route: '/assets/maintenance' },
                { title: 'Asset Audits', icon: 'plagiarism', route: '/assets/audits' },
                { title: 'Software Subscriptions', icon: 'auto_renew', route: '/subscriptions', exactMatch: true },
                { title: 'Subscription Plans', icon: 'loyalty', route: '/subscriptions/plans' },
                { title: 'Helpdesk Tickets', icon: 'support_agent', route: '/tickets' }
            ]
        };

        const organizationalGroup: NavGroup = {
            groupTitle: 'Organization',
            items: [
                { title: 'Companies', icon: 'business', route: '/companies' },
                { title: 'Branches', icon: 'location_city', route: '/branches' }
            ]
        };

        const financeGroup: NavGroup = {
            groupTitle: 'Finance',
            items: [
                { title: 'Invoices', icon: 'receipt', route: '/invoices' }
            ]
        };

        const contractsGroup: NavGroup = {
            groupTitle: 'Contracts',
            items: [
                { title: 'Contracts', icon: 'assignment', route: '/contracts' }
            ]
        };

        const revenueGroup: NavGroup = {
            groupTitle: 'Revenue',
            items: [
                { title: 'Revenue Dashboard', icon: 'trending_up', route: '/revenue', exactMatch: true },
                { title: 'RA Bills', icon: 'receipt_long', route: '/revenue/ra-bills' }
            ]
        };

        const amcGroup: NavGroup = {
            groupTitle: 'AMC & Services',
            items: [
                { title: 'AMC Contracts', icon: 'handshake', route: '/amc' },
                { title: 'Timesheets', icon: 'history_toggle_off', route: '/payroll/timesheet' }
            ]
        };

        const adminGroup: NavGroup = {
            groupTitle: 'Administration',
            items: [
                { title: 'Roles & Permissions', icon: 'security', route: '/roles' },
                { title: 'Workflows', icon: 'account_tree', route: '/workflow' },
                { title: 'Escalation Rules', icon: 'warning', route: '/escalations' },
                { title: 'System Reports', icon: 'description', route: '/reports' },
                { title: 'Audit Logs', icon: 'history', route: '/audit-logs' }
            ]
        };

        const companyGroup: NavGroup = {
            groupTitle: 'Client Portal',
            items: [
                { title: 'Dashboard', icon: 'dashboard', route: '/workflow/company/dashboard' },
                { title: 'Create Request', icon: 'add_circle', route: '/workflow/company/create' },
                { title: 'My Requests', icon: 'list_alt', route: '/workflow/company/requests' },
                { title: 'Notifications', icon: 'notifications', route: '/workflow/company/notifications' },
                { title: 'Support Profile', icon: 'contact_support', route: '/workflow/company/profile' }
            ]
        };

        const helpdeskGroup: NavGroup = {
            groupTitle: 'Helpdesk Support',
            items: [
                { title: 'Support Dashboard', icon: 'dashboard', route: '/workflow/helpdesk/dashboard' },
                { title: 'Incoming Tickets', icon: 'move_to_inbox', route: '/workflow/helpdesk/incoming' },
                { title: 'Task Allocation', icon: 'assignment_ind', route: '/workflow/helpdesk/assign' },
                { title: 'Team Directory', icon: 'people', route: '/workflow/helpdesk/employees' },
                { title: 'SLA Tracking', icon: 'timer', route: '/workflow/helpdesk/sla' },
                { title: 'Escalations', icon: 'warning', route: '/escalations' },
                { title: 'Performance Reports', icon: 'bar_chart', route: '/workflow/helpdesk/reports' },
                { title: 'Notifications', icon: 'notifications', route: '/workflow/helpdesk/notifications' }
            ]
        };

        const workflowEmployeeGroup: NavGroup = {
            groupTitle: 'Employee Workspace',
            items: [
                { title: 'Dashboard', icon: 'dashboard', route: '/workflow/employee/dashboard' },
                { title: 'My Tasks', icon: 'task', route: '/workflow/employee/tasks' },
                { title: 'Task Details', icon: 'info', route: '/workflow/employee/details' },
                { title: 'Support Center', icon: 'support_agent', route: '/tickets' },
                { title: 'Asset List', icon: 'person_add', route: '/assets/employee' },
                { title: 'Notifications', icon: 'notifications', route: '/workflow/employee/notifications' }
            ]
        };

        const workflowManagerGroup: NavGroup = {
            groupTitle: 'Management Portal',
            items: [
                { title: 'Manager Dashboard', icon: 'dashboard', route: '/workflow/manager/dashboard' },
                { title: 'Approvals', icon: 'pending_actions', route: '/workflow/manager/pending' },
                { title: 'Leave Requests', icon: 'how_to_reg', route: '/leave/approval' },
                { title: 'Approval History', icon: 'history', route: '/workflow/manager/history' },
                { title: 'Team Analytics', icon: 'analytics', route: '/workflow/manager/reports' },
                { title: 'Support Center', icon: 'support_agent', route: '/tickets' },
                { title: 'Notifications', icon: 'notifications', route: '/workflow/manager/notifications' }
            ]
        };

        const setupGroup: NavGroup = {
            groupTitle: 'Setup',
            items: [
                { title: 'System Settings', icon: 'settings', route: '/settings' }
            ]
        };

        const analyticsReportsGroup: NavGroup = {
            groupTitle: 'Reports',
            items: [
                { title: 'All Reports', icon: 'analytics', route: '/reports' }
            ]
        };

        switch (role) {
            case 'super-admin':
                return [commonMain, setupGroup, hrmGroup, financeGroup, analyticsReportsGroup, payrollServicesGroup, projectsGroup, itInfraGroup, contractsGroup, revenueGroup, amcGroup, organizationalGroup, adminGroup];

            case 'admin':
                return [commonMain, hrmGroup, payrollServicesGroup, projectsGroup, itInfraGroup, organizationalGroup, financeGroup, {
                    groupTitle: 'Admin',
                    items: [
                        { title: 'Reports', icon: 'description', route: '/reports' },
                        { title: 'Audit Logs', icon: 'history', route: '/audit-logs' }
                    ]
                }];

            case 'hr':
                return [commonMain, hrmGroup, payrollServicesGroup, projectsGroup, organizationalGroup];

            case 'manager':
                return [workflowManagerGroup];

            case 'employee':
                return [workflowEmployeeGroup];

            case 'company':
                return [companyGroup];

            case 'helpdesk':
                return [helpdeskGroup];

            default:
                return [commonMain];
        }
    }
}
