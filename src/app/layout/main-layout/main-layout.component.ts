import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';
import { LayoutService } from '../../core/services/layout.service';
import { ModalComponent } from '../../shared/ui/modal/modal.component';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { AuthService } from '../../core/auth/auth.service';
import { ToastService } from '../../shared/ui/toast/toast.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, HeaderComponent, ModalComponent, ButtonComponent],
  template: `
    <div class="flex h-screen overflow-hidden bg-[#f4f4f6] font-sans">
      <!-- Backdrop for mobile sidebar -->
      <div *ngIf="layoutService.isMobile() && layoutService.mobileSidebarOpen()"
           class="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity duration-300"
           (click)="layoutService.closeMobileSidebar()">
      </div>

      <!-- Sidebar -->
      <app-sidebar class="fixed inset-y-0 left-0 z-50 lg:static lg:block transition-transform duration-300 transform"
                  [class.-translate-x-full]="layoutService.isMobile() && !layoutService.mobileSidebarOpen()"
                  [class.translate-x-0]="!layoutService.isMobile() || layoutService.mobileSidebarOpen()">
      </app-sidebar>

      <!-- Main Content -->
      <div class="flex-1 flex flex-col min-w-0 transition-all duration-300 relative">
        <app-header class="relative z-[100]"></app-header>
        
        <main class="flex-1 overflow-y-auto bg-[#f4f4f6]">
          <div class="w-full h-full">
            <router-outlet></router-outlet>
          </div>
        </main>
      </div>
    </div>

    <!-- Redesigned Global Logout Modal -->
    <app-modal [isOpen]="layoutService.showLogoutModal()" title="CONFIRM LOGOUT" (closeEvent)="layoutService.showLogoutModal.set(false)">
      <div class="text-center py-4">
        <!-- Premium Icon Container -->
        <div class="relative mx-auto size-20 mb-6">
          <div class="absolute inset-0 bg-red-100 rounded-2xl rotate-6 opacity-40"></div>
          <div class="absolute inset-0 bg-red-50 rounded-2xl -rotate-3 transition-transform duration-500"></div>
          <div class="relative size-20 bg-white rounded-2xl shadow-sm border border-red-100 flex items-center justify-center text-red-500 overflow-hidden">
             <div class="absolute inset-0 bg-gradient-to-br from-red-50 to-white opacity-60"></div>
             <svg class="size-9 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
               <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
             </svg>
          </div>
        </div>

        <h4 class="text-xl font-medium text-gray-900 mb-2">Ready to leave?</h4>
        <p class="text-gray-500 max-w-[280px] mx-auto text-sm leading-relaxed">
          Are you sure you want to log out of <span class="font-medium text-emerald-600">IT Infra ERP</span>? You'll need to sign in again to access your account.
        </p>
      </div>

      <div footer class="flex w-full gap-3">
        <app-button variant="secondary" class="flex-1 !tracking-normal !normal-case" (onClick)="layoutService.showLogoutModal.set(false)">
          Stay Logged In
        </app-button>
        <app-button variant="danger" class="flex-1 !tracking-normal !normal-case shadow-lg shadow-red-100" (onClick)="confirmLogout()">
          Yes, Logout
        </app-button>
      </div>
    </app-modal>
  `
})
export class MainLayoutComponent {
  public layoutService = inject(LayoutService);
  private router = inject(Router);
  private authService = inject(AuthService);
  private toast = inject(ToastService);

  confirmLogout() {
    this.layoutService.showLogoutModal.set(false);
    
    this.authService.logout().subscribe({
      next: () => {
        this.toast.show('Logged out successfully', 'success');
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        console.error('Logout error:', err);
        // Still logout locally even if API fails
        this.authService.clearStorage();
        this.toast.show('Logged out', 'success');
        this.router.navigate(['/auth/login']);
      }
    });
  }
}

