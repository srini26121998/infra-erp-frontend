import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TableComponent, Column } from '../../../shared/ui/table/table.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { Employee } from '../../../core/models/employee.model';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableComponent,
    ButtonComponent
  ],
  template: `
    <div class="space-y-5 p-6 lg:p-8">
      <!-- Header -->
      <div class='flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6'>
        <div>
           <h1 class="text-xl font-medium text-surface-900 tracking-tight">Employee Directory</h1>
           <p class="text-sm text-surface-500 mt-0.5 font-medium">Manage organization talent and professional records</p>
        </div>
        <button (click)="openAdd()" class="inline-flex items-center gap-2 bg-gradient-primary text-white px-4 py-2.5 rounded-xl text-sm font-medium shadow-sm hover:shadow-md hover:brightness-105 transition-all duration-300 active:scale-[0.97] border-0">
          <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Add Employee 
        </button>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <!-- Total Talent -->
        <div 
          (click)="statusFilter.set('All')"
          [ngClass]="{'ring-2 ring-primary-500 bg-primary-50/10': statusFilter() === 'All'}"
          class="bg-white rounded-xl p-4 border border-surface-200 shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer">
           <div class="flex justify-between items-start">
             <div class="size-8 bg-surface-100 rounded-lg flex items-center justify-center text-surface-700 group-hover:scale-105 transition-transform duration-300">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
             </div>
             <span class="text-[10px] font-medium text-surface-400  tracking-wide">Total</span>
           </div>
           <div class="mt-3">
             <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ employees().length }}</p>
             <p class="text-xs font-medium text-surface-500  tracking-wide mt-2">Talent Pool</p>
           </div>
        </div>

        <!-- Active -->
        <div 
          (click)="statusFilter.set('Active')"
          [ngClass]="{'ring-2 ring-emerald-500 bg-emerald-50/10': statusFilter() === 'Active'}"
          class="bg-white rounded-xl p-4 border border-surface-200 shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer">
           <div class="flex justify-between items-start">
             <div class="size-8 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600 group-hover:scale-105 transition-transform duration-300">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
             </div>
             <span class="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Active</span>
           </div>
           <div class="mt-3">
             <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ getStatusCount('Active') }}</p>
             <p class="text-xs font-medium text-surface-500  tracking-wide mt-2">Currently Active</p>
           </div>
        </div>

        <!-- On Leave -->
        <div 
          (click)="statusFilter.set('On Leave')"
          [ngClass]="{'ring-2 ring-amber-500 bg-amber-50/10': statusFilter() === 'On Leave'}"
          class="bg-white rounded-xl p-4 border border-surface-200 shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer">
           <div class="flex justify-between items-start">
             <div class="size-8 bg-amber-50 rounded-lg flex items-center justify-center text-amber-600 group-hover:scale-105 transition-transform duration-300">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
             </div>
             <span class="text-[10px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Leave</span>
           </div>
           <div class="mt-3">
             <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ getStatusCount('On Leave') }}</p>
             <p class="text-xs font-medium text-surface-500  tracking-wide mt-2">Away Today</p>
           </div>
        </div>

        <!-- Inactive -->
        <div 
          (click)="statusFilter.set('Inactive')"
          [ngClass]="{'ring-2 ring-surface-400 bg-surface-50': statusFilter() === 'Inactive'}"
          class="bg-white rounded-xl p-4 border border-surface-200 shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer">
           <div class="flex justify-between items-start">
             <div class="size-8 bg-surface-100 rounded-lg flex items-center justify-center text-surface-500 group-hover:scale-105 transition-transform duration-300">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
             </div>
             <span class="text-[10px] font-medium text-surface-500 bg-surface-100 px-2 py-0.5 rounded-full">Off</span>
           </div>
           <div class="mt-3">
             <p class="text-2xl font-medium text-surface-900 tracking-tight leading-none">{{ getStatusCount('Inactive') }}</p>
             <p class="text-xs font-medium text-surface-500  tracking-wide mt-2">Inactive Nodes</p>
           </div>
        </div>
      </div>

      <!-- Table Section -->
      <div class="mt-6">
        <app-table  class="text-xs md:text-sm"
          [data]="filteredEmployees()" 
          [columns]="columns" 
          [actions]="tableActions"
          (action)="handleAction($event)"
          (rowClick)="handleRowClick($event)">
        </app-table>
      </div>
    </div>
  `
})
export class EmployeeListComponent {
  private router = inject(Router);
  private toast = inject(ToastService);
  private employeeService = inject(EmployeeService);

  employees = this.employeeService.employees;
  statusFilter = signal<string>('All');

  filteredEmployees = computed(() => {
    const filter = this.statusFilter();
    const all = this.employees();
    if (filter === 'All') return all;
    return all.filter((e: Employee) => e.status === filter);
  });

  columns: Column[] = [
    { key: 'employeeId', label: 'Employee ID', type: 'text' },
    { key: 'name', label: 'Employee Name', type: 'text' },
    { key: 'role', label: 'Role', type: 'text' },
    { key: 'department', label: 'Department', type: 'text' },
    { key: 'netSalary', label: 'Net Salary', type: 'currency' },
    { key: 'status', label: 'Status', type: 'badge' },
    { key: 'joinDate', label: 'Join Date', type: 'date' }
  ];

  tableActions = [
    { key: 'view', label: 'View Profile', icon: 'view' },
    { key: 'edit', label: 'Edit Record', icon: 'edit' },
    { key: 'delete', label: 'Delete Employee', icon: 'delete' }
  ];

  ngOnInit() {
    this.employeeService.fetchEmployees().subscribe({
      error: (err) => {
        this.toast.show('Failed to fetch employees', 'error');
      }
    });
  }

  handleRowClick(row: any) {
    this.router.navigate(['/employees', row.id]);
  }

  handleAction(event: { key: string, row: any }) {
    switch (event.key) {
      case 'view':
        this.router.navigate(['/employees', event.row.id]);
        break;
      case 'edit':
        this.router.navigate(['/employees/edit', event.row.id]);
        break;
      case 'delete':
        this.deleteEmployee(event.row);
        break;
    }
  }

  deleteEmployee(employee: Employee) {
    if (confirm(`Are you sure you want to delete ${employee.name}?`)) {
      this.employeeService.deleteEmployee(employee.id).subscribe({
        next: (res) => {
          if (res.success) {
            this.toast.show('Employee deleted successfully', 'success');
            this.employeeService.fetchEmployees().subscribe();
          }
        },
        error: (err) => {
          this.toast.show('Failed to delete employee', 'error');
        }
      });
    }
  }

  openAdd() {
    this.router.navigate(['/employees/new']);
  }

  getStatusCount(status: string): number {
    return this.employees().filter((e: Employee) => e.status === status).length;
  }
}



