import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-task-details',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-surface-50 p-4 sm:p-6 lg:p-12 animate-in fade-in duration-700">
      <div class="w-full max-w-[1400px] mx-auto space-y-10">

        
        <!-- Premium Section Header -->
        <header class="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-8 bg-white p-6 sm:p-8 rounded-2xl border border-surface-200 shadow-sm">
          <div class="space-y-4 max-w-2xl">
            <div class="flex flex-wrap items-center gap-3">
              <span class="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-[10px] font-medium  tracking-[0.2em] border border-emerald-100 shadow-sm">Task Intel</span>
              <div class="h-4 w-px bg-surface-200 hidden sm:block"></div>
              <span class="text-surface-400 text-[10px] font-medium  tracking-[0.2em]">Objective ID: #TKT-402</span>
            </div>
            <h1 class="text-3xl sm:text-4xl font-medium text-surface-900 tracking-tight leading-none ">Task <span class="text-emerald-600">Details</span></h1>
            <p class="text-sm sm:text-base text-surface-500 font-medium border-l-4 border-emerald-500/20 pl-6 py-2 mt-6 max-w-xl leading-relaxed">
              Comprehensive technical breakdown and operational log for critical infrastructure maintenance protocols.
            </p>
          </div>
          
          <div class="flex flex-col sm:flex-row gap-4 w-full xl:w-auto">
             <button routerLink="/workflow/employee/tasks" class="px-6 py-4 bg-white border-2 border-surface-100 text-surface-600 rounded-xl hover:bg-surface-50 font-medium text-xs  tracking-wide shadow-sm transition-all active:scale-95 flex items-center justify-center gap-3">
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15 19l-7-7 7-7" /></svg>
                Return to Hub
             </button>
             <button routerLink="/workflow/employee/submit" class="px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl hover:shadow-lg hover:shadow-emerald-500/20 font-medium text-xs  tracking-wide shadow-md hover:-translate-y-0.5 transition-all active:scale-95 flex items-center justify-center gap-3 select-none cursor-pointer border border-white/20">
                Execute Submission
                <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
             </button>
          </div>
        </header>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <!-- Main Content Area -->
          <div class="lg:col-span-2 space-y-8">
            <!-- Task Overview Card -->
            <div class="bg-white border border-surface-200 rounded-2xl p-6 sm:p-10 shadow-xl relative overflow-hidden">
               <div class="absolute top-0 right-0 p-6 sm:p-8">
                 <span class="px-4 py-1.5 bg-amber-50 text-amber-700 rounded-full text-[9px] font-medium  tracking-wide border border-amber-200 shadow-sm">Protocol Active</span>
               </div>

               <div class="space-y-8">
                 <div class="space-y-3">
                     <p class="text-[10px] font-medium text-emerald-600  tracking-[0.3em]">Operational Priority</p>
                    <h2 class="text-2xl sm:text-3xl font-medium text-surface-900 tracking-tight">Repair Server Node #402</h2>
                 </div>

                 <div class="prose prose-slate max-w-none">
                    <p class="text-base sm:text-lg text-surface-600 leading-relaxed font-medium">
                      Critical maintenance required for the primary database node. Preliminary diagnostics indicate intermittent memory parity errors. 
                      Please perform a physical check of the memory modules in the blade server and replace any failing units following standard ESD protocols.
                    </p>
                 </div>

                 <!-- Specs Grid -->
                 <div class="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-10 border-t border-surface-100">
                    <div class="space-y-2">
                      <p class="text-[9px] font-medium text-surface-400  tracking-wide">Asset Class</p>
                      <p class="text-sm font-medium text-surface-900 ">Infra Node / DB</p>
                    </div>
                    <div class="space-y-2">
                      <p class="text-[9px] font-medium text-surface-400  tracking-wide">Threat Level</p>
                      <p class="text-sm font-medium text-rose-600  tracking-tighter">P1 - High Alert</p>
                    </div>
                    <div class="space-y-2">
                      <p class="text-[9px] font-medium text-surface-400  tracking-wide">SLA Window</p>
                      <p class="text-sm font-medium text-indigo-600 ">4.0 Hours T-Minus</p>
                    </div>
                 </div>
               </div>
            </div>

            <!-- Activity Log -->
            <div class="bg-white border border-surface-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-10">
              <h3 class="text-[10px] font-medium text-surface-400  tracking-[0.3em] pl-1">Sequence of Operations</h3>
              
              <div class="space-y-10 relative before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-100">
                <div class="relative pl-12">
                    <div class="absolute left-0 top-0 size-10 rounded-xl bg-emerald-50 border-4 border-white flex items-center justify-center z-10 shadow-sm">
                       <div class="size-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                    </div>
                   <div class="bg-surface-50 rounded-2xl p-5 border border-surface-100 group hover:border-emerald-200 transition-colors">
                      <p class="text-sm font-medium text-surface-900  tracking-tight">Task Transmission Initiated</p>
                      <p class="text-xs text-surface-500 mt-2 font-medium italic">SLA counter active at 09:00 AM UTC</p>
                   </div>
                </div>

                <div class="relative pl-12">
                   <div class="absolute left-0 top-0 size-10 rounded-xl bg-white border-4 border-white flex items-center justify-center z-10 shadow-sm">
                      <div class="size-2 rounded-full bg-surface-200"></div>
                   </div>
                   <div class="bg-surface-50 rounded-2xl p-5 border border-surface-100 group hover:border-indigo-200 transition-colors">
                      <p class="text-sm font-medium text-surface-900  tracking-tight">Protocol Acceptance Confirmed</p>
                      <p class="text-xs text-surface-500 mt-2 font-medium italic">Task status updated to "IN_PROGRESS"</p>
                   </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar Intel -->
          <div class="space-y-8">
            <div class="bg-surface-900 rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden group">
               <div class="absolute -right-10 -top-10 size-40 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-all"></div>
               <h4 class="text-[10px] font-medium text-emerald-400  tracking-[0.3em] mb-8">Assigned Operator</h4>
               
               <div class="flex items-center gap-5 mb-10">
                  <div class="size-16 rounded-2xl bg-white/10 flex items-center justify-center font-medium text-xl border border-white/10 shadow-inner">SA</div>
                  <div class="min-w-0">
                    <p class="font-medium text-xl tracking-tight  truncate">Admin User</p>
                    <p class="text-[10px] text-surface-400 font-medium  tracking-wide mt-1">Lead Systems Engineer</p>
                  </div>
               </div>

               <div class="space-y-5 pt-8 border-t border-white/10">
                  <div class="flex justify-between items-center">
                    <span class="text-[9px] font-medium text-surface-500  tracking-wide">Commencement</span>
                    <span class="text-xs font-medium  text-surface-200">Today, 10:30 AM</span>
                  </div>
                  <div class="flex justify-between items-center">
                    <span class="text-[9px] font-medium text-surface-500  tracking-wide">EST. Termination</span>
                    <span class="text-xs font-medium  text-emerald-400">Today, 04:00 PM</span>
                  </div>
               </div>
            </div>

            <!-- Warning Card -->
            <div class="bg-white border-2 border-surface-200 rounded-2xl p-8 space-y-6 shadow-sm">
               <div class="size-12 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center border border-rose-100 shadow-sm">
                  <svg class="size-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 17c-.77 1.333.192 3 1.732 3z" /></svg>
               </div>
               <div class="space-y-2">
                 <h4 class="text-lg font-medium text-rose-900 tracking-tight ">Security Protocol</h4>
                 <p class="text-sm font-medium text-rose-700/80 leading-relaxed italic border-l-2 border-rose-200 pl-4">
                   "Maintenance must be performed strictly during the authorized window. Ensure all data redundancy protocols are verified prior to node shutdown."
                 </p>
               </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .animate-in { animation: fadeIn 0.7s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class TaskDetailsComponent { }



