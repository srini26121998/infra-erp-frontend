import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { InputComponent } from '../../../../shared/ui/input/input.component';

@Component({
   selector: 'app-submit-work',
   standalone: true,
   imports: [CommonModule, RouterModule, InputComponent],
   template: `
    <div class="min-h-screen bg-surface-50 p-4 sm:p-6 lg:p-12 animate-in fade-in duration-700">
      <div class="w-full max-w-[1400px] mx-auto space-y-10">

        
        <!-- Premium Section Header -->
        <header class="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-8 bg-white p-6 sm:p-8 rounded-2xl border border-surface-200 shadow-sm">
          <div class="space-y-4 max-w-2xl">
            <div class="flex flex-wrap items-center gap-3">
              <span class="px-2.5 py-1 bg-white text-emerald-600 rounded-lg text-[10px] font-medium  tracking-[0.2em] border border-surface-200 shadow-sm">Execution Phase</span>
              <div class="h-4 w-px bg-surface-200 hidden sm:block"></div>
              <span class="text-surface-400 text-[10px] font-medium  tracking-[0.2em]">Protocol: #SUB-991</span>
            </div>
            <h1 class="text-3xl sm:text-4xl font-medium text-surface-900 tracking-tight leading-none ">Submit <span class="text-emerald-600">Work</span></h1>
            <p class="text-sm sm:text-base text-surface-500 font-medium border-l-4 border-emerald-500/20 pl-6 py-2 mt-6 max-w-xl leading-relaxed">
              Finalize your technical operation by uploading verified evidence and certifying completion of the assigned protocol.
            </p>
          </div>
          
          <button routerLink="/workflow/employee/details" class="w-full xl:w-auto px-6 py-4 bg-white border-2 border-surface-100 text-surface-600 rounded-xl hover:bg-surface-50 font-medium text-xs  tracking-wide shadow-sm transition-all active:scale-95 flex items-center justify-center gap-3">
             <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15 19l-7-7 7-7" /></svg>
             Return to Intel
          </button>
        </header>

        <div class="bg-white border border-surface-200 rounded-2xl shadow-xl overflow-hidden">
           <div class="p-6 sm:p-10 lg:p-16 space-y-12">
              
              <!-- Segment 1: Technical Summary -->
              <div class="space-y-8">
                 <div class="flex items-center gap-4">
                    <div class="size-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 font-medium italic border border-emerald-100 shadow-sm shrink-0">01</div>
                    <h3 class="text-lg sm:text-xl font-medium text-surface-900 tracking-tight  tracking-wide">Operation Report</h3>
                 </div>
                 <div class="sm:pl-14">
                    <app-input 
                       label="Detailed Execution steps" 
                       type="textarea" 
                       placeholder="Describe the technical steps taken, parts replaced, and final verification checks performed..."
                       class="text-base sm:text-lg">
                    </app-input>
                 </div>
              </div>

              <!-- Segment 2: Evidence Upload -->
              <div class="space-y-8 pt-12 border-t border-surface-100">
                 <div class="flex items-center gap-4">
                    <div class="size-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 font-medium italic border border-emerald-100 shadow-sm shrink-0">02</div>
                    <h3 class="text-lg sm:text-xl font-medium text-surface-900 tracking-tight  tracking-wide">Evidence Localization</h3>
                 </div>
                 
                 <div class="sm:pl-14">
                    <div class="group relative border-2 border-dashed border-surface-200 bg-surface-50 rounded-2xl p-8 sm:p-16 text-center hover:bg-white hover:border-emerald-300 transition-all cursor-pointer">
                       <div class="size-16 sm:size-20 bg-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-md border border-surface-100 group-hover:scale-110 transition-transform text-emerald-500">
                          <svg class="size-8 sm:size-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                             <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                          </svg>
                       </div>
                       <p class="text-lg sm:text-xl font-medium text-surface-900 tracking-tight">Drop Completion Evidence Here</p>
                       <p class="text-xs sm:text-sm text-surface-400 font-medium  tracking-wide mt-3">Upload technical logs, photos, or certification (Max 50MB)</p>
                    </div>
                 </div>
              </div>

              <!-- Action Section -->
              <div class="pt-12 flex flex-col lg:flex-row items-center justify-between gap-8 border-t border-surface-100">
                 <div class="flex items-center gap-4">
                    <div class="size-8 rounded-full bg-emerald-50 flex items-center justify-center border border-emerald-100">
                       <div class="size-2.5 rounded-full bg-emerald-500 pulse"></div>
                    </div>
                    <p class="text-[10px] font-medium text-surface-400  tracking-[0.2em] italic">All protocols ready for transmission</p>
                 </div>
                 
                 <button class="w-full lg:w-auto px-12 py-5 bg-surface-900 text-white rounded-2xl hover:bg-black font-medium text-xs  tracking-[0.2em] shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-4">
                    Transmit Completion Data
                    <svg class="size-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                 </button>
              </div>
           </div>
        </div>

      </div>
    </div>
  `,
   styles: [`
    .pulse { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
    @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .5; transform: scale(1.2); } }
  `]
})
export class SubmitWorkComponent { }



