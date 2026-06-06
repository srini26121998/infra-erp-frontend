import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from './shared/ui/toast/toast.component';
import { LoaderComponent } from './shared/ui/loader/loader.component';
import { NotificationService } from './core/services/notification.service';
import { AuthService } from './core/auth/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastComponent, LoaderComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'it-infra-erp-frontend';
  
  notificationService = inject(NotificationService);
  authService = inject(AuthService);

  ngOnInit() {
    if (this.authService.isLoggedIn()) {
      this.notificationService.fetchNotifications();
      this.notificationService.fetchUnreadCount();
    }
  }
}
