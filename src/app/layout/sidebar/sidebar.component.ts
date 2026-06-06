import { Component, ChangeDetectionStrategy, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

import { LayoutService } from '../../core/services/layout.service';
import { NavService } from '../../core/services/nav.service';
import { ModalComponent } from '../../shared/ui/modal/modal.component';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { ToastService } from '../../shared/ui/toast/toast.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, ModalComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="bg-white h-screen flex flex-col z-20 transition-all duration-300 overflow-hidden"
           style="border-right:1px solid #ebebeb;"
           [class.w-64]="layoutService.isExpanded() || layoutService.isMobile()"
           [class.w-14]="layoutService.isCollapsed() && !layoutService.isMobile()">
      
      <!-- Logo Area -->
      <div class="h-14 flex items-center sticky top-0 z-10 transition-all duration-300 px-4"
           style="border-bottom: 1px solid #f0f0f0;">
        <div class="flex items-center gap-3 cursor-pointer">
          <div class="size-9 rounded-xl flex items-center justify-center shrink-0 bg-gradient-primary shadow-lg shadow-emerald-500/20">
            <span class="text-xs font-extrabold font-display text-white">IT</span>
          </div>
          <div class="flex flex-col overflow-hidden transition-all duration-300"
               [class.w-0]="layoutService.isCollapsed() && !layoutService.isMobile()"
               [class.opacity-0]="layoutService.isCollapsed() && !layoutService.isMobile()">
            <span class="text-md font-medium font-display tracking-tight text-surface-900 leading-tight whitespace-nowrap">InfraERP</span>
            <span class="text-xs font-medium tracking-wider font-sans text-surface-400  whitespace-nowrap">IT Management</span>
          </div>
        </div>
        
        <!-- Mobile Close Button -->
        <button *ngIf="layoutService.isMobile()" (click)="layoutService.closeMobileSidebar()" class="ml-auto p-2 text-gray-400 hover:text-gray-600 lg:hidden">
          <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>


      <!-- Navigation Content -->
      <nav class="flex-1 overflow-y-auto py-3 space-y-4 custom-scrollbar"
           [class.px-2]="layoutService.isCollapsed()"
           [class.px-2.5]="!layoutService.isCollapsed()">
        <div *ngFor="let group of navService.menuItems()" class="space-y-1">
              <div class="mb-1.5 overflow-hidden transition-all duration-300"
                   [class.px-2]="!layoutService.isCollapsed()"
                   [class.px-0]="layoutService.isCollapsed()"
                   [class.h-5]="!layoutService.isCollapsed()"
                   [class.h-0]="layoutService.isCollapsed()">
                <div class="flex items-center gap-2">
                  <span class="text-[10px] font-medium tracking-wide text-gray-400  whitespace-nowrap">{{ group.groupTitle }}</span>
                </div>
              </div>

              <div class="space-y-0.5">
                <ng-container *ngFor="let item of group.items">
                  <a [routerLink]="item.route" 
                     routerLinkActive="active-nav-item"
                     [routerLinkActiveOptions]="{exact: item.exactMatch || false}"
                     [title]="(layoutService.isCollapsed() && !layoutService.isMobile()) ? item.title : ''"
                     (click)="layoutService.isMobile() && layoutService.closeMobileSidebar()"
                     class="flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-all duration-150 group relative cursor-pointer"
                     style="color:#374151;"
                     [class.justify-center]="layoutService.isCollapsed() && !layoutService.isMobile()">
                    <div class="flex items-center gap-2">
                      <div class="size-7 rounded-lg flex items-center justify-center transition-colors shrink-0" style="color:#9ca3af;">
                        <ng-container [ngSwitch]="item.icon">

                          <svg *ngSwitchCase="'dashboard'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                          <svg *ngSwitchCase="'people'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 01-12 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                          <svg *ngSwitchCase="'receipt'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                          <svg *ngSwitchCase="'event_busy'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 14l4 4m0-4l-4 4" /></svg>
                          <svg *ngSwitchCase="'how_to_reg'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                          <svg *ngSwitchCase="'schedule'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          <svg *ngSwitchCase="'work'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                          <svg *ngSwitchCase="'payments'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                          <svg *ngSwitchCase="'pending_actions'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                          <svg *ngSwitchCase="'history'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          <svg *ngSwitchCase="'analytics'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>
                          <svg *ngSwitchCase="'support_agent'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                          <svg *ngSwitchCase="'notifications'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                          <svg *ngSwitchCase="'task'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                          <svg *ngSwitchCase="'info'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          <svg *ngSwitchCase="'person_add'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
                          <svg *ngSwitchCase="'add_circle'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 9v3m0 0v3m0-3h3m-3 0h-3m-9-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          <svg *ngSwitchCase="'list_alt'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m3 4h.01M9 16h.01" /></svg>
                          <svg *ngSwitchCase="'contact_support'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          <svg *ngSwitchCase="'move_to_inbox'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M8 4H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-2m-4-1v8m0 0l3-3m-3 3L9 8m-5 5h2.586a1 1 0 01.707.293l2.414 2.414a1 1 0 00.707.293h3.172a1 1 0 00.707-.293l2.414-2.414a1 1 0 01.707-.293H20" /></svg>
                          <svg *ngSwitchCase="'assignment_ind'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                          <svg *ngSwitchCase="'timer'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          <svg *ngSwitchCase="'bar_chart'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                          <svg *ngSwitchCase="'warning'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 17c-.77 1.333.192 3 1.732 3z" /></svg>
                          <svg *ngSwitchCase="'business_center'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                          <svg *ngSwitchCase="'auto_renew'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                          <svg *ngSwitchCase="'loyalty'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
                          <svg *ngSwitchCase="'business'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                          <svg *ngSwitchCase="'location_city'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                          <svg *ngSwitchCase="'assignment'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                          <svg *ngSwitchCase="'trending_up'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                          <svg *ngSwitchCase="'receipt_long'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                          <svg *ngSwitchCase="'handshake'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 10h4.757c1.27 0 2.539.6 3.443 1.5.904.9 1.5 2.167 1.5 3.438s-.6 2.538-1.5 3.438c-.904.9-2.173 1.5-3.443 1.5H9" /></svg>
                          <svg *ngSwitchCase="'history_toggle_off'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          <svg *ngSwitchCase="'security'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                          <svg *ngSwitchCase="'account_tree'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M7 16V4m0 12l-3-3m3 3l3-3M17 8V20m0-12l-3 3m3-3l3-3" /></svg>
                          <svg *ngSwitchCase="'description'" class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                          <svg *ngSwitchDefault class="size-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                        </ng-container>
                      </div>
                      <span class="text-[13px] font-medium font-sans whitespace-nowrap overflow-hidden transition-all duration-300"
                             [class.max-w-0]="layoutService.isCollapsed()"
                             [class.opacity-0]="layoutService.isCollapsed()">{{ item.title }}</span>
                    </div>
                  </a>
                </ng-container>
              </div>
        </div>
      </nav>

        <div class="px-2 py-2 flex items-center" style="border-top:1px solid #f0f0f0;"
           [class.justify-center]="layoutService.isCollapsed()"
           [class.justify-end]="!layoutService.isCollapsed()">
        <button (click)="cycleSidebar()" class="p-1.5 rounded-lg transition-all" style="color:#9ca3af;" [title]="layoutService.isCollapsed() ? 'Expand' : 'Collapse'"
          onmouseenter="this.style.backgroundColor='#f3f4f6'"
          onmouseleave="this.style.backgroundColor='transparent'">
          <svg class="size-4 transition-transform duration-300" [class.rotate-180]="layoutService.isCollapsed()" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
        </button>
      </div>

      <!-- User Footer -->
      <div class="py-2.5 relative transition-all duration-300" style="border-top:1px solid #f0f0f0;background:#f9fafb;"
           [class.px-2]="layoutService.isCollapsed()"
           [class.px-2.5]="!layoutService.isCollapsed()">
        <!-- Dropdown -->
        <div *ngIf="showUserMenu" 
             class="absolute bottom-full left-2 right-2 mb-2 bg-white rounded-xl overflow-hidden z-50"
             style="border:1px solid #e5e7eb;box-shadow:0 4px 16px rgba(0,0,0,0.1);">
          <a routerLink="/profile" (click)="showUserMenu = false" class="w-full flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors"
             style="border-bottom:1px solid #f3f4f6;color:#374151;font-size:13px;font-weight:500;"
             onmouseenter="this.style.background='#f9fafb'" onmouseleave="this.style.background=''">
            <svg class="size-4" style="color:#9ca3af;" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            View Profile
          </a>
          <a routerLink="/settings" (click)="showUserMenu = false" class="w-full flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors"
             style="border-bottom:1px solid #f3f4f6;color:#374151;font-size:13px;font-weight:500;"
             onmouseenter="this.style.background='#f9fafb'" onmouseleave="this.style.background=''">
            <svg class="size-4" style="color:#9ca3af;" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            Settings
          </a>
          <button (click)="openLogoutModal()" class="w-full flex items-center gap-3 px-4 py-3 transition-colors"
             style="color:#ef4444;font-size:13px;font-weight:500;"
             onmouseenter="this.style.background='#fef2f2'" onmouseleave="this.style.background=''">
            <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            Logout
          </button>
        </div>

        <!-- User trigger -->
        <div (click)="toggleUserMenu($event)"
             class="flex items-center rounded-lg cursor-pointer group active:scale-[0.98] relative p-2 transition-colors"
             style="gap:10px;"
             [class.justify-center]="layoutService.isCollapsed()"
             onmouseenter="this.style.background='#f3f4f6'" onmouseleave="this.style.background=''">
          <div class="size-7 rounded-lg flex items-center justify-center font-medium text-xs shrink-0" style="background: linear-gradient(135deg, #4ade80 0%, #10b981 100%); color:#fff;">
            {{ (authService.currentUser()?.name || 'SA').substring(0, 2).toUpperCase() }}
          </div>
          <ng-container *ngIf="!layoutService.isCollapsed()">
            <div class="flex flex-col min-w-0">
              <span class="text-base font-medium font-sans text-surface-900 truncate">{{ authService.currentUser()?.name || 'Admin User' }}</span>
              <span class="text-xs font-medium font-sans text-surface-500  tracking-wide leading-none mt-0.5">{{ navService.getRole() }}</span>
            </div>
            <svg class="ml-auto size-4 transition-all duration-200" [class.rotate-180]="showUserMenu" fill="none" viewBox="0 0 24 24" stroke="currentColor" style="color:#9ca3af;">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" />
            </svg>
          </ng-container>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    :host { display: block; }
    .custom-scrollbar::-webkit-scrollbar { width: 3px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
    .active-nav-item { background-color: #e8f5e9 !important; color: #1a1a1a !important; border-radius: 8px; }
    .active-nav-item div { color: #0f9d58 !important; }
    .active-nav-item span { color: #1a1a1a !important; font-weight: 600 !important; }
    .active-nav-item svg { color: #0f9d58 !important; stroke: #0f9d58 !important; }
    a:not(.active-nav-item):hover { background-color: #f5f5f5; color: #111827; }
  `]
})
export class SidebarComponent {
  private router = inject(Router);
  private toast = inject(ToastService);
  public authService = inject(AuthService);

  showUserMenu = false;

  constructor(
    public layoutService: LayoutService,
    public navService: NavService
  ) { }

  cycleSidebar() {
    this.layoutService.toggleSidebar();
  }

  @HostListener('document:click')
  closeUserMenu() {
    this.showUserMenu = false;
  }

  toggleUserMenu(event: Event) {
    event.stopPropagation();
    this.showUserMenu = !this.showUserMenu;
  }

  openLogoutModal() {
    this.showUserMenu = false;
    this.layoutService.showLogoutModal.set(true);
  }
}
