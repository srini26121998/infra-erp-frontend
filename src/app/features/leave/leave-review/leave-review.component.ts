import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { ToastComponent } from '../../../shared/ui/toast/toast.component';
import { LeaveService } from '../../../core/services/leave.service';
import { LeaveRequest } from '../../../core/models/leave.model';

@Component({
   selector: 'app-leave-review',
   standalone: true,
   imports: [
      CommonModule,
      FormsModule,
      RouterModule,
      ButtonComponent,
      ModalComponent,
      ToastComponent
   ],
   template: `
    <app-toast></app-toast>
    <div *ngIf="request" class="max-w-[1400px] mx-auto space-y-6 pb-12 px-4 md:px-6">
      
      <!-- IDENTITY HUB (White Card) -->
      <div class="bg-white rounded-xl p-6 md:p-8 border border-surface-200 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
        
        <!-- Avatar -->
        <div class="size-16 rounded-xl border border-surface-200 flex items-center justify-center text-2xl font-medium text-surface-400 bg-surface-50 shrink-0">
          {{request.employeeName.substring(0,1)}}
        </div>
        
        <div class="flex-1 space-y-4 text-center md:text-left">
          <div class="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <h1 class="text-2xl font-medium text-surface-900 tracking-tight">
              {{request.employeeName}}
            </h1>
            <span class="px-2.5 py-1 bg-surface-50 text-surface-500 text-[10px] font-medium rounded-lg border border-surface-200  tracking-wide">
              {{request.status}}
            </span>
          </div>

          <!-- Metadata -->
          <div class="flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-2">
            <div class="space-y-0.5">
              <span class="block text-[10px] font-medium text-surface-400  tracking-wide">Designation</span>
              <span class="text-sm font-medium text-surface-700">{{request.designationName || 'N/A'}}</span>
            </div>
            <div class="space-y-0.5">
              <span class="block text-[10px] font-medium text-surface-400  tracking-wide">Department</span>
              <span class="text-sm font-medium text-surface-700">{{request.departmentName || 'N/A'}}</span>
            </div>
            <div class="space-y-0.5">
              <span class="block text-[10px] font-medium text-surface-400  tracking-wide">System ID</span>
              <span class="text-sm font-medium text-surface-700 font-mono">{{request.employeeId}}</span>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-2">
             <app-button variant="secondary" size="sm" (onClick)="goBack()">REGISTRY</app-button>
             
             <!-- Approve/Reject buttons for Pending leaves -->
             <ng-container *ngIf="request.status === 'Pending'">
                <app-button variant="primary" size="sm" (onClick)="promptApprove()">APPROVE</app-button>
                <app-button variant="danger" size="sm" (onClick)="promptReject()">REJECT</app-button>
             </ng-container>

             <app-button variant="ghost" size="sm" (onClick)="editRequest()">MODIFY</app-button>
             <app-button variant="ghost" size="sm" (onClick)="promptDelete()">DELETE</app-button>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Left Analysis -->
        <div class="lg:col-span-8 space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Core Parameters -->
            <div class="bg-white rounded-xl p-6 border border-surface-200">
               <h3 class="text-[10px] font-medium text-surface-400  tracking-wide mb-6">Core Parameters</h3>
               <div class="space-y-4">
                  <div class="flex items-center justify-between pb-3 border-b border-surface-100">
                     <span class="text-xs font-medium text-surface-500">Classification</span>
                     <span class="text-sm font-medium text-surface-900">{{request.type}}</span>
                  </div>
                  <div class="flex items-center justify-between pb-3 border-b border-surface-100">
                     <span class="text-xs font-medium text-surface-500">Initialization</span>
                     <span class="text-sm font-medium text-surface-900 font-mono">{{request.startDate | date:'yyyy.MM.dd'}}</span>
                  </div>
                  <div class="flex items-center justify-between pb-3 border-b border-surface-100">
                     <span class="text-xs font-medium text-surface-500">Termination</span>
                     <span class="text-sm font-medium text-surface-900 font-mono">{{request.endDate | date:'yyyy.MM.dd'}}</span>
                  </div>
                  <div class="flex items-center justify-between pt-2">
                     <span class="text-xs font-medium text-primary-600">Cycle Count</span>
                     <span class="text-xl font-medium text-primary-600 font-mono">{{ cycleCount }} <small class="text-xs font-medium">Days</small></span>
                  </div>
               </div>
            </div>

            <!-- Proxy Handover -->
            <div class="bg-white rounded-xl p-6 border border-surface-200">
               <h3 class="text-[10px] font-medium text-surface-400  tracking-wide mb-6">Proxy Handover</h3>
               <div class="space-y-3">
                  <div class="p-4 bg-white border border-surface-200 rounded-xl flex items-center justify-between">
                     <div>
                        <span class="block text-[10px] font-medium text-emerald-600  tracking-wide">Assigned Support</span>
                        <span class="text-sm font-medium text-surface-900">{{ request.backupSupportName || 'N/A' }}</span>
                     </div>
                  </div>
                  <div class="p-4 bg-white border border-surface-200 rounded-xl flex items-center justify-between">
                     <div>
                        <span class="block text-[10px] font-medium text-surface-400  tracking-wide">Protocol Node ID</span>
                        <span class="text-sm font-medium text-surface-900 font-mono">{{ request.backupSupportId || 'N/A' }}</span>
                     </div>
                  </div>
               </div>
            </div>
          </div>

          <!-- Rationale -->
          <div class="bg-white rounded-xl p-6 border border-surface-200">
             <h3 class="text-[10px] font-medium text-surface-400  tracking-wide mb-4">Administrative Rationale</h3>
             <div class="p-4 bg-white border border-surface-200 rounded-xl">
                <p class="text-sm text-surface-600 leading-relaxed italic">"{{ request.reason }}"</p>
             </div>
          </div>

          <!-- Manager Remarks -->
          <div *ngIf="request.status !== 'Pending' && request.managerComment" class="bg-white rounded-xl p-6 border border-surface-200 mt-6">
             <h3 class="text-[10px] font-medium text-surface-400  tracking-wide mb-4">Manager Remarks</h3>
             <div class="p-4 rounded-lg border" [ngClass]="request.status === 'Approved' ? 'bg-emerald-50/50 border-emerald-100' : 'bg-rose-50/50 border-rose-100'">
                <p class="text-sm font-medium leading-relaxed" [ngClass]="request.status === 'Approved' ? 'text-emerald-800' : 'text-rose-800'">
                   {{ request.managerComment }}
                </p>
             </div>
          </div>
        </div>

        <!-- Right Side: Balance -->
        <div class="lg:col-span-4">
           <div class="bg-white rounded-xl p-6 border border-surface-200 h-full flex flex-col">
             <h3 class="text-[10px] font-medium text-surface-400  tracking-wide mb-8">Leave Balance Audit</h3>
             
             <div class="space-y-4 mb-8">
                <div class="p-5 bg-white border border-surface-200 rounded-xl text-center">
                   <p class="text-[10px] font-medium text-surface-400  tracking-wide mb-1">Accrued Balance</p>
                   <p class="text-3xl font-medium text-surface-900 font-mono">{{ balance?.totalBalance || '0' }} <small class="text-xs text-surface-400">Days</small></p>
                </div>
                <div class="p-5 bg-white border border-primary-100 rounded-xl text-center">
                   <p class="text-[10px] font-medium text-primary-600  tracking-wide mb-1">Remaining Vector</p>
                   <p class="text-3xl font-medium text-primary-600 font-mono">{{ balance?.remainingBalance || '0' }} <small class="text-xs text-primary-400">Days</small></p>
                </div>
             </div>

             <div class="flex-1 space-y-4">
                <div class="space-y-3">
                   <div *ngFor="let item of [
                      { label: 'Approved Requests', val: balance?.usedBalance || '0' },
                      { label: 'Current System Status', val: 'Validated' }
                   ]" class="flex items-center justify-between text-xs">
                      <span class="text-surface-400 font-medium">{{item.label}}</span>
                      <span class="text-surface-900 font-medium  tracking-wide">{{item.val}}</span>
                   </div>
                </div>
                <div class="pt-6 border-t border-surface-100 mt-auto">
                   <p class="text-[10px] font-medium text-surface-300  tracking-wide mb-1">Trace Identifier</p>
                   <p class="text-[10px] text-surface-300 font-mono">SECURE_LOG: #LV-{{request.id}}-BAL</p>
                </div>
             </div>
           </div>
        </div>
      </div>
      
      <!-- Delete Modal -->
      <app-modal [isOpen]="isDeleteModalOpen" title="Confirm Delete" (closeEvent)="closeDeleteModal()">
        <div class="p-6 text-center space-y-6">
           <div class="space-y-2">
              <h3 class="text-lg font-medium text-surface-900">Confirm Deletion?</h3>
              <p class="text-xs text-surface-500 leading-relaxed">Permanent removal of request [ID: {{request.id}}] from audit records.</p>
           </div>
           <div class="flex gap-3">
              <app-button variant="secondary" size="sm" (onClick)="closeDeleteModal()" class="flex-1">CANCEL</app-button>
              <app-button variant="danger" size="sm" (onClick)="confirmDelete()" class="flex-1">CONFIRM DELETE</app-button>
           </div>
        </div>
      </app-modal>

      <!-- Approve Modal -->
      <app-modal [isOpen]="isApproveModalOpen" title="Approve Leave Request" (closeEvent)="closeApproveModal()" [showFooter]="false">
        <div class="p-6 space-y-6">
           <div class="text-center space-y-2">
              <div class="size-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                 <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
              </div>
              <h3 class="text-lg font-medium text-surface-900">Approve Leave Request?</h3>
              <p class="text-xs text-surface-500 leading-relaxed">This will transition the leave request status to Approved and adjust the employee's remaining balance.</p>
           </div>
           
           <div class="space-y-1.5">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Remarks / Approval Comment (Optional)</label>
              <textarea 
                 [(ngModel)]="managerComment" 
                 placeholder="e.g. Approved. Project tasks handed over to proxy support." 
                 rows="3" 
                 class="w-full px-3.5 py-2.5 bg-white border border-surface-200 rounded-xl text-xs font-medium text-surface-800 placeholder-surface-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 resize-none transition-all duration-200">
              </textarea>
           </div>

           <div class="flex gap-3">
              <app-button variant="secondary" size="sm" (onClick)="closeApproveModal()" class="flex-1">CANCEL</app-button>
              <app-button variant="primary" size="sm" (onClick)="confirmApprove()" class="flex-1">CONFIRM APPROVAL</app-button>
           </div>
        </div>
      </app-modal>

      <!-- Reject Modal -->
      <app-modal [isOpen]="isRejectModalOpen" title="Reject Leave Request" (closeEvent)="closeRejectModal()" [showFooter]="false">
        <div class="p-6 space-y-6">
           <div class="text-center space-y-2">
              <div class="size-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-2">
                 <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </div>
              <h3 class="text-lg font-medium text-surface-900">Reject Leave Request?</h3>
              <p class="text-xs text-surface-500 leading-relaxed">This will transition the leave request status to Rejected. A rejection reason is required.</p>
           </div>
           
           <div class="space-y-1.5">
              <label class="block text-[10px] font-medium text-surface-400  tracking-wide">Rejection Reason (Required)</label>
              <textarea 
                 [(ngModel)]="managerComment" 
                 placeholder="e.g. Denied due to critical production release during these dates." 
                 rows="3" 
                 class="w-full px-3.5 py-2.5 bg-white border border-surface-200 rounded-xl text-xs font-medium text-surface-800 placeholder-surface-400 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 resize-none transition-all duration-200">
              </textarea>
           </div>

           <div class="flex gap-3">
              <app-button variant="secondary" size="sm" (onClick)="closeRejectModal()" class="flex-1">CANCEL</app-button>
              <app-button variant="danger" size="sm" (onClick)="confirmReject()" class="flex-1">CONFIRM REJECTION</app-button>
           </div>
        </div>
      </app-modal>
    </div>
  `,
   styles: [`
    :host { display: block; min-height: 100vh; @apply font-sans bg-surface-50; }
  `]
})
export class LeaveReviewComponent implements OnInit {
   private route = inject(ActivatedRoute);
   private router = inject(Router);
   private toast = inject(ToastService);
   private leaveService = inject(LeaveService);

   request: LeaveRequest | null = null;
   balance: any = null;
   isDeleteModalOpen = false;
   isApproveModalOpen = false;
   isRejectModalOpen = false;
   managerComment = '';
   cycleCount = '0.0';

   ngOnInit() {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
         this.leaveService.getLeaveById(id).subscribe(res => {
            if (res.success && res.data) {
               this.request = res.data;
               this.calculateCycleCount();
               if (this.request?.employeeId) {
                  this.fetchBalance(this.request.employeeId);
               }
            } else {
               this.toast.show('Failed to load leave request', 'error');
            }
         });
      }
   }

   calculateCycleCount() {
      if (this.request?.startDate && this.request?.endDate) {
         const start = new Date(this.request.startDate);
         const end = new Date(this.request.endDate);
         const diffTime = Math.abs(end.getTime() - start.getTime());
         const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
         this.cycleCount = diffDays.toFixed(1);
      } else {
         this.cycleCount = '1.0';
      }
   }

   fetchBalance(employeeId: string) {
      this.leaveService.getLeaveBalance(employeeId).subscribe(res => {
         if (res.success) {
            this.balance = res.data;
         }
      });
   }

   goBack() {
      this.router.navigate(['/leave/approval']);
   }

   editRequest() {
      if (this.request) {
         this.router.navigate(['/leave/approval/edit', this.request.id]);
      }
   }

   promptDelete() {
      this.isDeleteModalOpen = true;
   }

   closeDeleteModal() {
      this.isDeleteModalOpen = false;
   }

   confirmDelete() {
      if (this.request) {
         this.leaveService.deleteLeave(this.request.id).subscribe(res => {
            if (res.success) {
               this.toast.show(`Leave request [ID:${this.request!.id}] deleted successfully`, 'success');
               this.closeDeleteModal();
               setTimeout(() => this.goBack(), 1000);
            } else {
               this.toast.show(res.message || 'Failed to delete', 'error');
               this.closeDeleteModal();
            }
         });
      }
   }

   promptApprove() {
      this.managerComment = '';
      this.isApproveModalOpen = true;
   }

   closeApproveModal() {
      this.isApproveModalOpen = false;
   }

   confirmApprove() {
      if (this.request) {
         this.leaveService.updateLeaveStatus(this.request.id, 'Approved', this.managerComment).subscribe(res => {
            if (res.success) {
               this.toast.show(`Leave request [ID:${this.request!.id}] approved successfully`, 'success');
               if (this.request) {
                  this.request.status = 'Approved';
                  this.request.managerComment = this.managerComment;
                  if (this.request.employeeId) {
                     this.fetchBalance(this.request.employeeId);
                  }
               }
               this.closeApproveModal();
            } else {
               this.toast.show(res.message || 'Failed to approve leave request', 'error');
            }
         });
      }
   }

   promptReject() {
      this.managerComment = '';
      this.isRejectModalOpen = true;
   }

   closeRejectModal() {
      this.isRejectModalOpen = false;
   }

   confirmReject() {
      if (this.request) {
         if (!this.managerComment.trim()) {
            this.toast.show('Please provide a reason/comment for rejection', 'error');
            return;
         }
         this.leaveService.updateLeaveStatus(this.request.id, 'Rejected', this.managerComment).subscribe(res => {
            if (res.success) {
               this.toast.show(`Leave request [ID:${this.request!.id}] rejected successfully`, 'success');
               if (this.request) {
                  this.request.status = 'Rejected';
                  this.request.managerComment = this.managerComment;
                  if (this.request.employeeId) {
                     this.fetchBalance(this.request.employeeId);
                  }
               }
               this.closeRejectModal();
            } else {
               this.toast.show(res.message || 'Failed to reject leave request', 'error');
            }
         });
      }
   }
}
