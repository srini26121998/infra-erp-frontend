import { Injectable, signal, computed, inject } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map, shareReplay } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';

export type SidebarState = 'expanded' | 'collapsed';

@Injectable({
    providedIn: 'root'
})
export class LayoutService {
    private breakpointObserver = inject(BreakpointObserver);

    sidebarState = signal<SidebarState>('expanded');
    mobileSidebarOpen = signal<boolean>(false);
    showLogoutModal = signal<boolean>(false);

    // Detect mobile viewport (below 1024px)
    isMobile = toSignal(
        this.breakpointObserver.observe('(max-width: 1023px)').pipe(
            map(result => result.matches),
            shareReplay()
        ),
        { initialValue: false }
    );

    isExpanded = computed(() => this.sidebarState() === 'expanded' && !this.isMobile());
    isCollapsed = computed(() => this.sidebarState() === 'collapsed' && !this.isMobile());

    toggleSidebar() {
        if (this.isMobile()) {
            this.mobileSidebarOpen.set(!this.mobileSidebarOpen());
        } else {
            const current = this.sidebarState();
            this.sidebarState.set(current === 'expanded' ? 'collapsed' : 'expanded');
        }
    }

    setSidebarState(isOpen: boolean) {
        if (this.isMobile()) {
            this.mobileSidebarOpen.set(isOpen);
        } else {
            this.sidebarState.set(isOpen ? 'expanded' : 'collapsed');
        }
    }

    closeMobileSidebar() {
        this.mobileSidebarOpen.set(false);
    }
}

