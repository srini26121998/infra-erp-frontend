import { Component, OnInit } from '@angular/core';
import { MainLayoutComponent } from '../main-layout/main-layout.component';
import { NavService } from '../../core/services/nav.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [MainLayoutComponent],
  template: `<app-main-layout></app-main-layout>`
})
export class AdminLayoutComponent implements OnInit {
  constructor(private navService: NavService) { }

  ngOnInit() {
    this.navService.setRole('admin');
  }
}
