import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { InputComponent } from '../../../shared/ui/input/input.component';
import { ModalComponent } from '../../../shared/ui/modal/modal.component';
import { ToastService } from '../../../shared/ui/toast/toast.service';
import { SubscriptionService } from '../../../core/services/subscription.service';

@Component({
   selector: 'app-payment-simulation',
   standalone: true,
   imports: [CommonModule, FormsModule, CardComponent, ButtonComponent, InputComponent, ModalComponent],
   template: `
    <div class="relative py-4 bg-surface-50/30 min-h-screen flex items-center justify-center px-4 font-sans">
      <!-- Escape Sequence -->
      <button (click)="goBack()" class="absolute top-6 left-6 size-9 rounded-xl bg-surface-50 border border-surface-200 flex items-center justify-center text-surface-400 hover:bg-white hover:text-emerald-600 transition-all shadow-sm shrink-0 cursor-pointer active:scale-95 z-50">
         <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M15 19l-7-7 7-7" /></svg>
      </button>

      <div class="w-full max-w-md animate-fade-in">
        
        <div class="text-center mb-6">
           <div class="size-10 bg-emerald-600 rounded-lg flex items-center justify-center mx-auto mb-3 shadow-lg shadow-emerald-500/20">
              <svg class="size-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                <path d="M12 15V3m0 12l-4-4m4 4l4-4M2 17l.621 2.485A2 2 0 004.561 21h14.878a2 2 0 001.94-1.515L22 17" />
              </svg>
           </div>
           <h2 class="text-base font-medium text-surface-950  tracking-tight">Secure Payment Authorization</h2>
           <p class="text-[10px] text-surface-400 font-medium  mt-1 tracking-wide">Activating <span class="text-emerald-600">{{planName}}</span> subscription</p>
        </div>

        <div class="bg-white border border-surface-200 rounded-xl shadow-sm overflow-hidden">
           <div class="p-6 space-y-5">
              
              <!-- Order Summary -->
              <div class="bg-surface-50/50 rounded-lg p-4 border border-surface-100">
                 <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-1.5">
                    <span class="text-[9px] font-medium text-surface-400  tracking-wide">Selected Plan</span>
                    <span class="text-[9px] font-medium text-emerald-600 cursor-pointer hover:underline  tracking-wide" (click)="goBack()">Change Plan</span>
                 </div>
                 <div class="flex items-center justify-between">
                    <span class="text-sm font-medium text-surface-950  tracking-tight">{{planName}}</span>
                    <span class="text-lg font-medium text-surface-950 tabular-nums">₹{{amount | number}}</span>
                 </div>
              </div>

              <!-- High-Density Card Form -->
              <div class="space-y-4">
                 <div class="space-y-1">
                    <app-input 
                       label="Cardholder Name" 
                       placeholder="Enter full name" 
                       [(ngModel)]="cardData.name" 
                       name="cardName"
                       class="text-xs"
                       (input)="errors.name = ''">
                    </app-input>
                    <p *ngIf="errors.name" class="text-[8px] font-medium text-rose-500  tracking-tighter ml-1 animate-fade-in">{{errors.name}}</p>
                 </div>
                 
                 <div class="relative space-y-1">
                    <app-input 
                       label="Card Number" 
                       placeholder="XXXX XXXX XXXX XXXX" 
                       [(ngModel)]="cardData.number" 
                       name="cardNumber"
                       inputmode="numeric"
                       (input)="onCardNumberInput($event)">
                    </app-input>
                    <div class="absolute top-[34px] right-3 flex gap-1.5" *ngIf="cardData.number.length > 0">
                       <div *ngIf="getCardType() === 'visa'" class="text-blue-600 font-medium text-[9px]">VISA</div>
                       <div *ngIf="getCardType() === 'mastercard'" class="flex gap-1">
                          <div class="size-3 rounded-full bg-red-500 opacity-80"></div>
                          <div class="size-3 rounded-full bg-yellow-500 -ml-2 opacity-80"></div>
                       </div>
                    </div>
                    <p *ngIf="errors.number" class="text-[8px] font-medium text-rose-500  tracking-tighter ml-1 animate-fade-in">{{errors.number}}</p>
                 </div>

                 <div class="grid grid-cols-2 gap-4">
                    <div class="space-y-1">
                       <app-input 
                          label="Expiration Date" 
                          placeholder="MM/YY" 
                          [(ngModel)]="cardData.expiry" 
                          name="cardExpiry"
                          inputmode="numeric"
                          (input)="onExpiryInput($event)">
                       </app-input>
                       <p *ngIf="errors.expiry" class="text-[8px] font-medium text-rose-500  tracking-tighter ml-1 animate-fade-in">{{errors.expiry}}</p>
                    </div>
                    <div class="space-y-1">
                       <app-input 
                          label="CVV Code" 
                          placeholder="***" 
                          type="password" 
                          [(ngModel)]="cardData.cvv" 
                          name="cardCvv"
                          inputmode="numeric"
                          (input)="onCvvInput($event)">
                       </app-input>
                       <p *ngIf="errors.cvv" class="text-[8px] font-medium text-rose-500  tracking-tighter ml-1 animate-fade-in">{{errors.cvv}}</p>
                    </div>
                 </div>
              </div>

              <!-- Processing Indicator -->
               <div *ngIf="isProcessing" class="text-center py-4 space-y-3">
                  <div class="size-8 mx-auto relative">
                     <div class="absolute inset-0 rounded-full border-2 border-emerald-100"></div>
                     <div class="absolute inset-0 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin"></div>
                  </div>
                  <p class="text-[9px] font-medium text-emerald-600  tracking-[0.2em] animate-pulse">Processing Payment Authorization...</p>
               </div>

               <button 
                 *ngIf="!isProcessing"
                 (click)="processPayment()"
                 class="w-full h-10 bg-emerald-600 text-white font-medium rounded-lg  tracking-wide transition-all shadow-lg shadow-emerald-500/10 hover:bg-emerald-700 active:scale-[0.98] cursor-pointer text-[10px]">
                 Authorize {{amount | currency}}
               </button>

              <div class="text-center">
                 <p class="text-[8px] font-medium text-surface-400  tracking-[0.2em] flex items-center justify-center gap-1.5 opacity-60">
                    <svg class="size-3 text-emerald-500" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 4.946-2.563 9.303-6.446 11.854a.75.75 0 01-.854 0A11.952 11.952 0 012 7.001c0-.681.057-1.35.166-2.001zm11.53 3.22a.75.75 0 00-1.06-1.06L9 10.836 7.364 9.2a.75.75 0 00-1.06 1.06l2.167 2.167a.75.75 0 001.06 0l4.166-4.166z" /></svg>
                    SECURE SSL ENCRYPTED TRANSACTION
                 </p>
              </div>
           </div>
        </div>

        <!-- Abort Action -->
        <button (click)="goBack()" class="mt-6 text-surface-400 hover:text-rose-600 transition-colors text-[9px] font-medium  tracking-wide flex items-center gap-2 mx-auto cursor-pointer">
           Cancel Transaction
        </button>
      </div>

      <!-- Receipt / Success Modal -->
      <app-modal *ngIf="showReceipt" [isOpen]="true" title="Payment Successful" (closeEvent)="finish()">
         <div class="p-6 text-center">
            <div class="size-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100">
                <svg class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                    <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
            </div>
            
            <h2 class="text-sm font-medium text-surface-950  tracking-tight mb-1">Transaction Details</h2>
            <p class="text-[10px] text-surface-400 mb-6 font-medium  tracking-wide">Subscription activation complete</p>

            <div class="bg-surface-50 rounded-lg border border-surface-100 overflow-hidden mb-6">
                <div class="p-4 space-y-2.5">
                    <div class="flex justify-between text-[9px] font-medium  tracking-wide">
                        <span class="text-surface-400">Transaction ID</span>
                        <span class="text-surface-900">{{receiptData.transactionId}}</span>
                    </div>
                    <div class="flex justify-between text-[9px] font-medium  tracking-wide">
                        <span class="text-surface-400">Date & Time</span>
                        <span class="text-surface-900">{{receiptData.date | date:'short'}}</span>
                    </div>
                    <div class="flex justify-between text-[9px] font-medium  tracking-wide">
                        <span class="text-surface-400">Plan Selected</span>
                        <span class="text-surface-900">{{planName}}</span>
                    </div>
                </div>
                <div class="bg-surface-100/50 p-4 flex justify-between items-center border-t border-surface-100">
                    <span class="font-medium text-surface-900  tracking-wide text-[10px]">Total Paid</span>
                    <span class="text-lg font-medium text-emerald-600 tabular-nums">{{amount | currency}}</span>
                </div>
            </div>

            <button (click)="finish()" class="w-full h-10 bg-emerald-600 text-white font-medium rounded-lg  tracking-wide transition-all shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 active:scale-95 text-[10px] cursor-pointer">
                Go to Dashboard
            </button>
         </div>
      </app-modal>
    </div>
    `,
   styles: [`
    :host { font-family: 'Inter', 'system-ui', sans-serif; }
  `]
})
export class PaymentSimulationComponent implements OnInit {
   private route = inject(ActivatedRoute);
   private router = inject(Router);
   private toast = inject(ToastService);
   private subscriptionService = inject(SubscriptionService);

   planId = '';
   planName = '';
   amount = 0;

   isProcessing = false;
   isSuccess = false;
   showReceipt = false;

   cardData = {
      name: '',
      number: '',
      expiry: '',
      cvv: ''
   };

   receiptData = {
      transactionId: '',
      date: new Date(),
      last4: ''
   };

   errors: any = {
      name: '',
      number: '',
      expiry: '',
      cvv: ''
   };

   checkoutUrl: string | null = null;


   async ngOnInit() {
      this.route.queryParams.subscribe(async params => {
         this.planId = params['planId'];
         this.planName = params['name'];
         this.amount = +params['amount'];

         // In a real scenario, this returns a URL to redirect to
         this.checkoutUrl = await this.subscriptionService.initiatePayment({ id: this.planId, priceMonthly: this.amount });
      });
   }

   getCardType(): 'visa' | 'mastercard' | 'unknown' {
      const raw = this.cardData.number.replace(/\s/g, '');
      if (raw.startsWith('4')) return 'visa';
      if (raw.startsWith('5') || raw.startsWith('2')) return 'mastercard';
      return 'unknown';
   }

   onCardNumberInput(event: any) {
      this.errors.number = '';
      let value = event.target.value.replace(/\D/g, '');
      if (value.length > 16) value = value.slice(0, 16);
      const parts = [];
      for (let i = 0; i < value.length; i += 4) {
         parts.push(value.substring(i, i + 4));
      }
      this.cardData.number = parts.join(' ');
      event.target.value = this.cardData.number;
   }

   onExpiryInput(event: any) {
      this.errors.expiry = '';
      let value = event.target.value.replace(/\D/g, '');
      if (value.length > 4) value = value.slice(0, 4);
      let formatted = value;
      if (value.length > 2) {
         formatted = value.substring(0, 2) + '/' + value.substring(2);
      }
      this.cardData.expiry = formatted;
      event.target.value = formatted;
   }

   onCvvInput(event: any) {
      this.errors.cvv = '';
      let value = event.target.value.replace(/\D/g, '');
      if (value.length > 3) value = value.slice(0, 3);
      event.target.value = value;
      this.cardData.cvv = value;
   }

   async processPayment() {
      let hasErrors = false;
      this.errors = { name: '', number: '', expiry: '', cvv: '' };

      // Name validation
      if (!this.cardData.name || this.cardData.name.trim().length < 3) {
         this.errors.name = 'Valid cardholder name required';
         hasErrors = true;
      }

      // Card number validation
      const rawNumber = this.cardData.number.replace(/\s/g, '');
      if (rawNumber.length !== 16) {
         this.errors.number = '16-digit card number required';
         hasErrors = true;
      }

      // Expiry validation
      if (!this.cardData.expiry || !/^\d{2}\/\d{2}$/.test(this.cardData.expiry)) {
         this.errors.expiry = 'Use MM/YY format';
         hasErrors = true;
      } else {
         const [mm, yy] = this.cardData.expiry.split('/').map(n => parseInt(n));
         const now = new Date();
         const currentMonth = now.getMonth() + 1;
         const currentYear = parseInt(now.getFullYear().toString().slice(-2));

         if (mm < 1 || mm > 12) {
            this.errors.expiry = 'Invalid month';
            hasErrors = true;
         } else if (yy < currentYear || (yy === currentYear && mm < currentMonth)) {
            this.errors.expiry = 'Card has expired';
            hasErrors = true;
         }
      }

      // CVV validation
      if (this.cardData.cvv.length !== 3) {
         this.errors.cvv = '3-digit CVV required';
         hasErrors = true;
      }

      if (hasErrors) {
         this.toast.show('Please correct the highlighted errors', 'error');
         return;
      }

      this.isProcessing = true;

      // Simulate Gateway Processing Delay
      setTimeout(async () => {
         this.isProcessing = false;
         this.isSuccess = true;

         const rawNumber = this.cardData.number.replace(/\s/g, '');
         this.receiptData = {
            transactionId: 'TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            date: new Date(),
            last4: rawNumber.substr(-4)
         };

         // Since this is a simulation, we just show success. 
         // In reality, the backend webhook would have triggered the subscription update.
         this.showReceipt = true;
         this.toast.show('Payment processed successfully', 'success');
      }, 2000);
   }

   finish() {
      this.router.navigate(['/subscriptions']);
   }

   goBack() {
      this.router.navigate(['/subscriptions/plans']);
   }
}
