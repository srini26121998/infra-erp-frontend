import { Component, ChangeDetectionStrategy, signal, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LayoutService } from '../../core/services/layout.service';
import { NavService } from '../../core/services/nav.service';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { filter } from 'rxjs';
import { UserRole } from '../../core/models/navigation.model';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="h-14 bg-white flex items-center justify-between px-5 sticky top-0 z-[100] border-b font-sans"
      style="border-color:#f0f0f0;"
    >
      <div class="flex items-center gap-3 md:gap-5">
        <button
          (click)="toggleSidebar()"
          class="p-2 rounded-lg transition-all hover:bg-gray-100 text-gray-500"
        >
          <svg
            class="w-6 h-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>

        <!-- Breadcrumbs - Responsive management -->
        <nav class="flex items-center gap-1 md:gap-2 overflow-hidden">
          <a
            routerLink="/dashboard"
            class="hidden xs:flex items-center justify-center size-7 md:size-8 rounded-lg hover:bg-surface-100 text-surface-400 text-value hover:text-primary-600 transition-all shrink-0"
          >
            <svg
              class="size-3.5 md:size-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
          </a>

          <ng-container *ngFor="let crumb of breadcrumbs(); let last = last">
            <svg
              class="size-2.5 text-surface-300 mx-0.5 md:mx-1 shrink-0"
              [class.hidden]="crumb === breadcrumbs()[0] && breadcrumbs().length > 2 && layoutService.isMobile()"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5l7 7-7 7"
              />
            </svg>

            <a
              *ngIf="!last"
              [routerLink]="crumb.url"
              class="hidden md:inline text-sm font-normal text-surface-400 hover:text-primary-600 transition-colors whitespace-nowrap"
            >
              {{ crumb.label }}
            </a>

            <span
              *ngIf="last"
              class="text-xs md:text-sm font-medium text-surface-900 whitespace-nowrap max-w-[100px] xs:max-w-[150px] md:max-w-none truncate"
            >
              {{ crumb.label }}
            </span>
          </ng-container>
        </nav>
      </div>

      <!-- Right Actions -->
      <div class="flex items-center gap-1.5 md:gap-3">
        <!-- Role Switcher -->
        <div class="relative">
          <button
            [disabled]="!isAllowedToSwitch()"
            (click)="toggleRoleMenu($event)"
            class="flex items-center gap-1 md:gap-1.5 px-2 py-1.5 md:px-3 md:py-1.5 rounded-lg transition-all text-[10px] md:text-xs font-medium text-surface-500 bg-surface-50 border border-surface-200 disabled:opacity-100 disabled:cursor-not-allowed"
            [class.active:scale-95]="isAllowedToSwitch()"
          >
            <span class=" tracking-wide hidden sm:inline">{{ navService.getActualRole().replace('-', ' ') }}</span>
            <span class=" tracking-wide sm:hidden truncate max-w-[40px]">{{ navService.getActualRole().substring(0,3) }}</span>
            <svg
              *ngIf="isAllowedToSwitch()"
              class="size-2.5 md:size-3 transition-transform duration-200"
              [class.rotate-180]="isRoleMenuOpen()"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
 
          <!-- Role Dropdown Menu -->
          <div *ngIf="isRoleMenuOpen() && isAllowedToSwitch()" 
               class="absolute right-0 top-full mt-2 w-44 md:w-48 bg-white rounded-xl shadow-xl border border-surface-100 overflow-hidden py-1 animate-in fade-in slide-in-from-top-2 duration-200 z-[110]">
            <div class="px-3 py-2 border-b border-surface-50">
              <span class="text-[9px] md:text-[10px] font-medium text-surface-400  tracking-wide">Interface Role</span>
            </div>
            <button 
              *ngFor="let role of filteredRoles"
              (click)="switchRole(role)"
              class="w-full flex items-center justify-between px-3 md:px-4 py-2 md:py-2.5 text-[11px] md:text-xs font-medium transition-all hover:bg-primary-50 hover:text-primary-600"
              [class.text-primary-600]="navService.getActualRole() === role"
              [class.bg-primary-50]="navService.getActualRole() === role"
              [class.text-surface-600]="navService.getActualRole() !== role"
            >
              <span class="">{{ role.replace('-', ' ') }}</span>
              <svg *ngIf="navService.getActualRole() === role" class="size-3 md:size-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
              </svg>
            </button>
          </div>
        </div>


        <!-- Notifications -->
        <div class="relative">
          <button
            (click)="toggleNotifications($event)"
            class="p-1.5 md:p-2 rounded-lg text-surface-400 hover:text-primary-600 hover:bg-primary-50 transition-all relative"
          >
            <span
              *ngIf="notificationService.unreadCount() > 0"
              class="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 md:h-4 md:w-4 rounded-full bg-red-500 text-[9px] md:text-[10px] text-white flex items-center justify-center font-medium shadow-sm"
            >
              {{ notificationService.unreadCount() }}
            </span>

            <svg
              class="h-4.5 w-4.5 md:h-5 md:w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
          </button>

          <!-- Notifications Dropdown -->
          <div *ngIf="isNotificationsOpen" 
               class="fixed inset-x-4 top-14 sm:absolute sm:inset-auto sm:right-0 sm:top-full mt-2 w-auto sm:w-[400px] md:w-[500px] bg-white rounded-xl shadow-2xl border border-surface-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-[110]">
            <div class="px-4 py-3 md:px-5 md:py-4 border-b border-surface-50 flex items-center justify-between bg-surface-50/50">
              <span class="text-[10px] md:text-[11px] font-medium text-surface-900  tracking-wide">Notifications</span>
              <span class="px-2 py-0.5 bg-emerald-100 text-emerald-600 text-[9px] md:text-[10px] font-medium rounded-full ">{{ notificationService.unreadCount() }} New</span>
            </div>
            
            <div class="max-h-[400px] overflow-y-auto">
              <div *ngFor="let note of notificationService.notifications().slice(0, 5)" 
                   (click)="markAsRead(note)"
                   class="px-5 py-4 border-b border-surface-50 hover:bg-surface-50 transition-all cursor-pointer group relative">
                <div *ngIf="!note.isRead" class="absolute left-0 top-0 bottom-0 w-1 bg-primary-500 shrink-0"></div>
                <div class="flex items-start gap-4">
                  <div class="size-10 rounded-xl bg-surface-100 flex items-center justify-center text-surface-500 group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors shrink-0">
                    <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-surface-900 truncate tracking-tight">{{ note.title }}</p>
                    <p class="text-xs text-surface-500 line-clamp-2 mt-0.5 leading-relaxed">{{ note.message }}</p>
                    <p class="text-[10px] text-surface-400 mt-2  font-medium tracking-tighter">{{ note.timestamp | date:'shortTime' }}</p>
                  </div>
                </div>
              </div>
              
              <div *ngIf="notificationService.notifications().length === 0" class="px-5 py-12 text-center">
                <p class="text-sm font-medium text-surface-400">No active signals found.</p>
              </div>
            </div>
            
            <a routerLink="/notifications" 
               (click)="isNotificationsOpen = false"
               class="block w-full py-3.5 text-center text-xs font-medium text-emerald-600 bg-surface-50 hover:bg-emerald-50 transition-all  tracking-wide">
              View All Notifications
            </a>
          </div>
        </div>

        <!-- Sign Up Button (Admins only) -->
        <button
          *ngIf="isAllowedToSignUp()"
          routerLink="/auth/signup"
          class="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 md:px-3.5 md:py-1.5 rounded-lg transition-all active:scale-95 text-[11px] md:text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100"
        >
          <svg class="size-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-9-3.75h.008v.008H12V6.75z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9a3 3 0 100-6 3 3 0 000 6zM21 21v-1a5 5 0 00-4.54-4.975A5.962 5.962 0 0012 15a5.962 5.962 0 00-4.46 1.025A5 5 0 003 20v1" />
          </svg>
          <span class=" tracking-wide">Sign Up</span>
        </button>

        <!-- Settings -->
        <button
          routerLink="/settings"
          class="hidden sm:flex p-2 rounded-lg text-surface-400 hover:text-primary-600 hover:bg-primary-50 transition-all"
        >
          <svg
            class="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
        </button>

        <!-- Profile -->
        <button
          routerLink="/profile"
          class="flex items-center gap-2 px-2 py-1 rounded-xl hover:bg-surface-50 transition-all group"
        >
          <div class="text-right hidden lg:block">
            <p class="text-sm font-medium text-surface-800 group-hover:text-primary-600 transition-colors">
              {{ authService.currentUser()?.name || 'Admin User' }}
            </p>
            <p class="text-[11px] font-medium text-surface-400  tracking-wide mt-0.5">
              {{ navService.getActualRole().replace('-', ' ') }}
            </p>
          </div>

          <div
            class="size-8 rounded-xl bg-gradient-to-tr from-primary-500 to-primary-600 text-surface-900 flex items-center justify-center text-xs font-medium shadow-md"
          >
            {{ (authService.currentUser()?.name || 'AD').substring(0, 2).toUpperCase() }}
          </div>
        </button>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  authService = inject(AuthService);
  isNotificationsOpen = false;
  isRoleMenuOpen = signal(false);
  breadcrumbs = signal<{ label: string; url: string }[]>([]);
  roles: UserRole[] = ['super-admin', 'admin', 'hr', 'manager', 'employee', 'company', 'helpdesk'];

  get filteredRoles(): UserRole[] {
    const actualRole = this.navService.getActualRole();
    if (actualRole === 'super-admin') {
      return this.roles;
    } else if (actualRole === 'admin') {
      return this.roles.filter(r => r !== 'super-admin');
    } else {
      return [actualRole];
    }
  }

  isAllowedToSwitch(): boolean {
    const actualRole = this.navService.getActualRole();
    return actualRole === 'super-admin' || actualRole === 'admin';
  }

  isAllowedToSignUp(): boolean {
    const actualRole = this.navService.getActualRole();
    return actualRole === 'super-admin' || actualRole === 'admin';
  }

  private readonly routeMap: Record<string, string> = {
    employees: 'Employees',
    attendance: 'Attendance',
    leave: 'Leave Management',
    approval: 'Leave Approvals',
    payroll: 'Payroll',
    assets: 'Assets',
    company: 'Company Assets',
    employee: 'Employee Assets',
    subscriptions: 'Subscriptions',
    plans: 'Service Plans',
    tickets: 'Helpdesk Tickets',
    escalations: 'Escalations',
    revenue: 'Revenue',
    'ra-bills': 'RA Billing',
    amc: 'AMC Contracts',
    timesheet: 'Timesheets',
    roles: 'Roles & Permissions',
    permissions: 'Permissions',
    workflow: 'Workflow',
    reports: 'Reports',
    'audit-logs': 'Audit Logs',
    new: 'New',
    edit: 'Edit',
    review: 'Review',
    insights: 'Attendance Detail',
    view: 'View',
    branches: 'Branches',
    companies: 'Companies',
    invoices: 'Invoices',
    departments: 'Departments',
    designations: 'Designations',
    jobs: 'Job Openings',
    settings: 'Settings',
    contracts: 'Contracts',
    dashboard: 'Dashboard',
    profile: 'My Profile',
    notifications: 'Notifications',
  };

  constructor(
    public layoutService: LayoutService,
    public navService: NavService,
    public notificationService: NotificationService,
    private router: Router,
  ) {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.updateBreadcrumbs(event.urlAfterRedirects);
      });
  }

  private updateBreadcrumbs(url: string) {
    const segments = url.split('/').filter((s) => s && s !== '');

    // Always start with Dashboard if not on dashboard
    const trail: { label: string; url: string }[] = [];

    let currentUrl = '';

    segments.forEach((segment) => {
      currentUrl += `/${segment}`;

      // Skip dynamic IDs or technical workflow segments
      if (
        !isNaN(Number(segment)) ||
        segment.length > 20 ||
        /^[0-9a-fA-F-]+$/.test(segment) ||
        ['workflow', 'employee', 'manager', 'helpdesk', 'company'].includes(segment.toLowerCase())
      ) {
        return;
      }

      const label =
        this.routeMap[segment] ||
        segment.charAt(0).toUpperCase() + segment.slice(1);
      trail.push({ label, url: currentUrl });
    });

    this.breadcrumbs.set(trail);
  }

  @HostListener('document:click')
  closeMenus() {
    this.isRoleMenuOpen.set(false);
    this.isNotificationsOpen = false;
  }

  toggleSidebar() {
    this.layoutService.toggleSidebar();
  }

  toggleNotifications(event: Event) {
    event.stopPropagation();
    this.isRoleMenuOpen.set(false);
    this.isNotificationsOpen = !this.isNotificationsOpen;
  }

  private toastService = inject(ToastService);

  toggleRoleMenu(event: Event) {
    event.stopPropagation();
    this.isNotificationsOpen = false;
    this.isRoleMenuOpen.set(!this.isRoleMenuOpen());
  }

  switchRole(role: UserRole) {
    this.navService.setActualRole(role);
    this.isRoleMenuOpen.set(false);

    this.toastService.show(`Switched to ${role.replace('-', ' ')} interface`, 'info');

    // Redirect to respective dashboard after role switch
    let targetRoute = '/dashboard';
    if (role === 'employee') targetRoute = '/workflow/employee/dashboard';
    else if (role === 'company') targetRoute = '/workflow/company/dashboard';
    else if (role === 'helpdesk') targetRoute = '/workflow/helpdesk/dashboard';
    else if (role === 'manager') targetRoute = '/workflow/manager/dashboard';

    this.router.navigate([targetRoute]);
  }

  markAsRead(notification: any) {
    this.notificationService.markAsRead(notification.id);
  }
}


