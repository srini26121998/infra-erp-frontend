import { Component, OnInit } from '@angular/core';
import { MainLayoutComponent } from '../main-layout/main-layout.component';
import { NavService } from '../../core/services/nav.service';

@Component({
  selector: 'app-super-admin-layout',
  standalone: true,
  imports: [MainLayoutComponent],
  template: `<app-main-layout></app-main-layout>`
})
export class SuperAdminLayoutComponent implements OnInit {
  constructor(private navService: NavService) { }

  ngOnInit() {
    this.navService.setRole('super-admin');
  }
}
