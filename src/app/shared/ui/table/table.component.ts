import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges, ChangeDetectionStrategy, ViewChild, ChangeDetectorRef, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScrollingModule, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ModalComponent } from '../modal/modal.component';
import { ButtonComponent } from '../button/button.component';
import { SkeletonComponent } from '../skeleton/skeleton.component';

export interface Column {
  key: string;
  label: string;
  type?: 'text' | 'date' | 'currency' | 'badge' | 'actions';
  width?: string;
  flex?: string;
  visible?: boolean;
}

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, FormsModule, ScrollingModule, ModalComponent, DragDropModule, ButtonComponent, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4 font-sans">
      <!-- Single Unified Container -->
      <div class="bg-white rounded-xl border border-surface-200/60 shadow-sm overflow-hidden transition-all duration-500 relative">
        
        <!-- Header: Filter & Stats -->
        <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 p-3 border-b border-surface-100">
          <div class="flex flex-col gap-0.5 w-full lg:w-auto">
            <h2 class="text-[10px] font-medium text-surface-400  tracking-wide leading-none">Registry Ledger Analysis</h2>
            <p class="text-[9px] font-medium text-surface-300  tracking-wide">Scanning {{ data.length | number }} synchronized entries</p>
          </div>

          <div class="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <div class="relative w-full lg:w-72">
              <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-surface-400">
                <svg class="size-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"/></svg>
              </span>
              <input 
                type="text" 
                [(ngModel)]="searchTerm" 
                (ngModelChange)="filterData()"
                class="block w-full pl-9 pr-3 py-2 border border-surface-200 rounded-lg bg-surface-50/50 text-surface-800 placeholder-surface-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm" 
                placeholder="Search by anything...">
            </div>
            

            <button 
              (click)="confirmExport('pdf')"
              class="flex items-center justify-center size-8 md:size-9 text-surface-700 border border-surface-200 rounded-full hover:bg-surface-50 active:scale-95 transition-all">
              <svg class="size-4 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>

            <button 
              (click)="confirmExport('excel')"
              class="flex items-center justify-center size-8 md:size-9 text-surface-700 border border-surface-200 rounded-full hover:bg-surface-50 active:scale-95 transition-all">
              <svg class="size-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>

            <div class="relative">
              <button 
                (click)="toggleConfig($event)"
                class="flex items-center justify-center size-8 md:size-9 text-surface-700 border border-surface-200 rounded-full hover:bg-surface-50 active:scale-95 transition-all">
                <svg class="size-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
              
              <div *ngIf="isConfigOpen" 
                   (click)="$event.stopPropagation()"
                   class="absolute top-full right-0 mt-2 w-56 bg-white border border-surface-200 rounded-xl shadow-xl z-[110] p-3 animate-in slide-in-from-top-1 duration-200">
                 <div class="text-[10px] font-medium text-surface-400  tracking-wide mb-3 pb-1.5 border-b border-surface-100">Display Attributes</div>
                 <div class="space-y-1 max-h-64 overflow-y-auto custom-scrollbar pr-1">
                   <label *ngFor="let col of fullColumnsList" 
                          class="flex items-center gap-2.5 p-2 hover:bg-surface-50 rounded-lg cursor-pointer select-none group transition-colors">
                     <input type="checkbox" [(ngModel)]="col.visible" (change)="updateDisplayedColumns()"
                            class="size-3.5 rounded border-surface-300 text-primary-600 focus:ring-primary-500 cursor-pointer">
                     <span class="text-xs font-medium text-surface-700 group-hover:text-surface-900 capitalize truncate transition-colors">{{col.label}}</span>
                   </label>
                 </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- No more global loader overlay -->
        
        <!-- Body Wrapper -->
        <div class="w-full max-w-full overflow-x-auto scrollbar-hide pb-2">
          <div class="min-w-max">
            <!-- Table Header -->
            <div class="grid bg-white border-b border-surface-100 z-30"
                 [style.grid-template-columns]="getGridTemplateColumns()"
                 cdkDropList
                 cdkDropListOrientation="horizontal"
                 [cdkDropListData]="displayedColumns"
                 (cdkDropListDropped)="onColumnDropped($event)">
              <div *ngFor="let col of displayedColumns" 
                cdkDrag
                [cdkDragData]="col"
                class="px-4 py-3 text-[11px] font-medium text-surface-500  tracking-wide hover:text-primary-600 hover:bg-surface-50 transition-colors select-none flex items-center gap-2 relative cursor-grab active:cursor-grabbing"
                style="touch-action: none;"
                (click)="sortData(col.key)">
                
                <span class="truncate">{{col.label}}</span>
                
                <div *ngIf="sortColumn === col.key" class="transition-all duration-300">
                   <svg class="size-3 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                     <path [attr.d]="sortDirection === 'asc' ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'" stroke-linecap="round" stroke-linejoin="round" />
                   </svg>
                </div>
              </div>
              <div *ngIf="hasActions" class="px-3 sm:px-4 py-3 text-[10px] sm:text-[11px] font-medium text-surface-500  tracking-wide text-right flex items-center justify-end">Actions</div>
            </div>

            <!-- Body with Dynamic Height -->
              <!-- Skeleton Loader Rows -->
              <ng-container *ngIf="isLoading || isInternalLoading">
                <div *ngFor="let item of [1,2,3,4,5]" 
                    class="grid items-center border-b border-surface-100 animate-in fade-in duration-500"
                    [style.grid-template-columns]="getGridTemplateColumns()">
                  <div *ngFor="let col of displayedColumns" class="px-4 py-4">
                    <app-skeleton [width]="'80%'" height="12px" borderRadius="4px"></app-skeleton>
                  </div>
                  <div *ngIf="hasActions" class="px-4 py-4 flex justify-end gap-2">
                    <app-skeleton width="24px" height="24px" borderRadius="8px"></app-skeleton>
                    <app-skeleton width="24px" height="24px" borderRadius="8px"></app-skeleton>
                  </div>
                </div>
              </ng-container>

              <!-- Standard Row Iteration -->
              <ng-container *ngIf="!(isLoading || isInternalLoading)">
                <div *ngFor="let row of paginatedData; let i = index" 
                    class="grid items-center hover:bg-emerald-50/30 transition-all duration-200 border-b border-surface-100 group"
                    [style.grid-template-columns]="getGridTemplateColumns()">
                  
                  <div *ngFor="let col of displayedColumns" 
                    [title]="getCellValue(row, col.key) || ''" 
                    (click)="onRowClick(row)"
                    [ngClass]="{
                      'px-4 py-3': rowDensity === 'standard',
                      'px-3 py-1.5': rowDensity === 'compact'
                    }"
                    class="text-sm text-surface-700 font-medium tracking-tight whitespace-nowrap overflow-hidden text-ellipsis cursor-pointer">
                    <ng-container [ngSwitch]="col.type">
                      
                      <span *ngSwitchCase="'badge'" 
                        class="inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-medium  tracking-wide border"
                        [ngClass]="getBadgeClass(getCellValue(row, col.key))">
                        {{getCellValue(row, col.key)}}
                      </span>

                      <span *ngSwitchCase="'currency'" class="font-mono tabular-nums text-emerald-700 font-medium bg-emerald-50/50 px-2 py-1 rounded-lg border border-emerald-100/50 text-xs">
                        {{getCellValue(row, col.key) | currency:'INR'}}
                      </span>
                      
                      <span *ngSwitchCase="'date'" 
                        class="font-medium flex items-center gap-1.5 text-sm"
                        [ngClass]="getStatusColorClass(row['status'])">
                        <div class="size-1.5 rounded-full opacity-60" [ngClass]="getStatusColorClass(row['status'], true)"></div> {{getCellValue(row, col.key) | date: 'mediumDate'}}
                      </span>
                      
                      <span *ngSwitchDefault class="text-surface-900 font-medium">
                        {{getCellValue(row, col.key)}}
                      </span>
                    </ng-container>
                  </div>
                  
                  <!-- Actions -->
                  <div *ngIf="hasActions" class="px-2 sm:px-3 flex flex-nowrap justify-end items-center gap-1 sm:gap-1.5 transition-all duration-300 relative z-10">
                      <button *ngFor="let action of getActionsForRow(row)" 
                        (click)="$event.stopPropagation(); onActionClick(action.key, row)"
                        class="h-7 sm:h-8 px-1.5 sm:px-2.5 rounded-lg sm:rounded-xl flex items-center justify-center gap-0.5 sm:gap-1.5 border border-surface-100 bg-white shadow-sm hover:scale-105 active:scale-95 transition-all group/btn relative"
                        [ngClass]="{
                          'text-indigo-600 hover:bg-indigo-50 hover:border-indigo-100': action.key === 'view' || action.key === 'attendance',
                          'text-amber-600 hover:bg-amber-50 hover:border-amber-100': action.key === 'edit' || action.key === 'submit',
                          'text-blue-600 hover:bg-blue-50 hover:border-blue-100 font-medium': action.key === 'reply' || action.key === 'payslip',
                          'text-purple-600 hover:bg-purple-50 hover:border-purple-100': action.key === 'review',
                          'text-green-600 hover:bg-green-50 hover:border-green-100': action.key === 'assign' || action.key === 'download',
                          'text-cyan-600 hover:bg-cyan-50 hover:border-cyan-100': action.key === 'reminder',
                          'text-rose-600 hover:bg-rose-50 hover:border-rose-100': action.key === 'delete'
                        }">
                        
                        <svg *ngIf="action.key === 'view'" class="size-3 sm:size-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                        <svg *ngIf="action.key === 'delete'" class="size-3 sm:size-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                        <svg *ngIf="action.key === 'edit'" class="size-3 sm:size-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
                        <svg *ngIf="action.key === 'payslip'" class="size-3 sm:size-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                        <svg *ngIf="action.key === 'download'" class="size-3 sm:size-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                        <svg *ngIf="action.key === 'reply'" class="size-3 sm:size-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/></svg>
                        <svg *ngIf="action.key === 'assign'" class="size-3 sm:size-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                        <svg *ngIf="action.key === 'reminder'" class="size-3 sm:size-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
                        <span class="text-[9px] sm:text-[10px] font-medium  tracking-wider hidden xs:inline">{{action.label}}</span>
                      </button>
                  </div>
                </div>

                <!-- Empty State -->
                <div *ngIf="!paginatedData.length" class="flex flex-col items-center justify-center h-full text-surface-500 py-16">
                  <div class="size-16 bg-surface-50 rounded-xl flex items-center justify-center border border-dashed border-surface-200 mb-4 relative">
                      <svg class="size-8 text-surface-300 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke-width="2.5"/></svg>
                  </div>
                  <div class="text-center space-y-1">
                      <h4 class="text-xs font-medium text-surface-900  tracking-wider">No records found</h4>
                      <p class="text-surface-400 font-medium text-[10px]  tracking-wide">Adjust your search or filters to see results.</p>
                  </div>
                </div>
              </ng-container>
            </div>
          </div>
        <!-- Pagination Bar -->
        <div class="sticky bottom-0 z-40 flex flex-col lg:flex-row items-center justify-between px-6 py-4 bg-white border-t border-surface-100 gap-4">
          <!-- Stats -->
          <div class="flex items-center gap-6 order-2 lg:order-1">
            <div class="flex flex-col gap-0.5">
                <p class="text-[11px] font-medium text-surface-400  tracking-wide">Viewing</p>
                <div class="flex items-center gap-2">
                    <span class="text-sm font-medium text-surface-900">{{ paginatedData.length | number }}</span>
                    <span class="text-xs font-medium text-surface-300 font-mono">of {{ filteredData.length | number }}</span>
                </div>
            </div>
            
            <div class="h-8 w-px bg-surface-200/60"></div>
            
            <div class="flex flex-col gap-0.5">
                <p class="text-[11px] font-medium text-surface-400  tracking-wide">Page</p>
                <p class="text-xs font-medium text-surface-500 tracking-tight">
                  {{ currentPage }} of {{ totalPages }}
                </p>
            </div>
          </div>

          <!-- Pager -->
          <div class="flex flex-wrap items-center justify-center gap-3 order-1 lg:order-2 font-sans">
            <div class="flex items-center gap-1 px-2 py-1 bg-white border border-surface-200 rounded-full shadow-sm">
                <button (click)="goToPage(1)" [disabled]="currentPage === 1"
                  class="size-7 rounded-full flex items-center justify-center text-surface-400 hover:bg-surface-50 hover:text-primary-600 disabled:opacity-20 transition-all">
                  <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M11 19l-7-7 7-7m8 14l-7-7 7-7"/></svg>
                </button>
                <button (click)="goToPage(currentPage - 1)" [disabled]="currentPage === 1"
                  class="size-7 rounded-full flex items-center justify-center text-surface-400 hover:bg-surface-50 hover:text-primary-600 disabled:opacity-20 transition-all">
                  <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M15 19l-7-7 7-7"/></svg>
                </button>

                <div class="flex items-center px-2 gap-2">
                   <div *ngFor="let p of visiblePages" 
                     (click)="goToPage(p)"
                     class="group relative cursor-pointer flex flex-col items-center justify-center size-7 rounded-full transition-all"
                     [ngClass]="{'bg-surface-50': currentPage === p}">
                     <span class="text-xs font-medium transition-all duration-300"
                        [ngClass]="{
                          'text-primary-600': currentPage === p,
                          'text-surface-400 hover:text-surface-900': currentPage !== p
                        }">{{ p }}</span>
                   </div>
                </div>

                <button (click)="goToPage(currentPage + 1)" [disabled]="currentPage === totalPages"
                  class="size-7 rounded-full flex items-center justify-center text-surface-400 hover:bg-surface-50 hover:text-primary-600 disabled:opacity-20 transition-all">
                  <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M9 5l7 7-7 7"/></svg>
                </button>
                <button (click)="goToPage(totalPages)" [disabled]="currentPage === totalPages"
                  class="size-7 rounded-full flex items-center justify-center text-surface-400 hover:bg-surface-50 hover:text-primary-600 disabled:opacity-20 transition-all">
                  <svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M13 5l7 7-7 7M5 5l7 7-7 7"/></svg>
                </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Export Confirmation Modal -->
      <app-modal [isOpen]="isExportModalOpen" [title]="exportEmpty ? 'No Records' : 'Data Export'" (closeEvent)="isExportModalOpen = false" size="md">
        <div class="space-y-4 flex flex-col items-center justify-center py-2 font-sans">
           <div class="size-16 rounded-xl bg-surface-50 flex items-center justify-center text-primary-600 mb-2 border border-surface-100">
              <svg *ngIf="exportType === 'pdf'" class="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <svg *ngIf="exportType === 'excel'" class="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
           </div>
           <ng-container *ngIf="!exportEmpty">
             <div class="text-center space-y-1">
               <h4 class="text-lg font-medium text-surface-900 tracking-tight">Generate {{exportType?.toUpperCase()}} Export?</h4>
               <p class="text-[10px] text-surface-400 font-medium  tracking-wide leading-relaxed">Prepare current view for document download.</p>
             </div>
           </ng-container>
           <ng-container *ngIf="exportEmpty">
             <div class="text-center space-y-1">
               <h4 class="text-lg font-medium text-surface-900 tracking-tight">No Records Available</h4>
               <p class="text-[10px] text-surface-400 font-medium  tracking-wide leading-relaxed">{{emptyExportMessage}}</p>
             </div>
           </ng-container>
        </div>
        <ng-container *ngIf="!exportEmpty">
          <div footer class="flex justify-center gap-2 w-full font-sans">
            <app-button variant="secondary" size="md" (onClick)="isExportModalOpen = false" class="flex-1">Discard</app-button>
            <app-button size="md" (onClick)="executeExport()" class="flex-1">Confirm Download</app-button>
          </div>
        </ng-container>
        <ng-container *ngIf="exportEmpty">
          <div footer class="flex justify-center gap-2 w-full font-sans">
            <app-button size="md" (onClick)="isExportModalOpen = false" class="flex-1">Close</app-button>
          </div>
        </ng-container>
      </app-modal>
    </div>
  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 20px; }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #64748b; }
    .scrollbar-hide::-webkit-scrollbar { display: none; }
    .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
    cdk-virtual-scroll-viewport { outline: none; }
    .group:hover { z-index: 30; position: relative; }
    
    /* CDK Drag and Drop styles */
    .cdk-drag-preview {
      box-sizing: border-box;
      border-radius: 8px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.12);
      background: #ffffff;
      display: flex;
      align-items: center;
      font-size: 11px;
      font-weight: 600;
      color: #4b5563;
      text-transform: ;
      letter-spacing: 0.1em;
      padding: 12px 16px;
      border: 1px solid #e5e7eb;
      z-index: 9999 !important;
    }
    .cdk-drag-placeholder {
      opacity: 0.1;
      background: #e5e7eb;
    }
    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
    .cdk-drop-list-dragging .grid > div:not(.cdk-drag-placeholder) {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    :host { 
      display: block; 
      width: 100%;
      max-width: 100%;
      --primary-500: #4f46e5; 
    }
  `]

})
export class TableComponent implements OnChanges {
  @Input() data: any[] = [];
  @Input() columns: Column[] = [];
  @Input() actions: any[] | ((row: any) => any[]) = [];
  @Input() isLoading: boolean = false;
  @Input() rowDensity: 'standard' | 'compact' = 'standard';
  @Input() emptyExportMessage: string = 'No employee data found. Adjust your search or filters to see results before exporting.';

  @Output() action = new EventEmitter<{ key: string, row: any }>();
  @Output('actionEvent') actionEvent = this.action;
  @Output() rowClick = new EventEmitter<any>();

  @ViewChild(CdkVirtualScrollViewport) viewport!: CdkVirtualScrollViewport;

  isExportModalOpen = false;
  exportType: 'pdf' | 'excel' | null = null;
  exportEmpty = false;

  // Configurable Columns internal state
  isConfigOpen = false;
  fullColumnsList: Column[] = [];
  displayedColumns: Column[] = [];
  private initialColumnsHydrated = false;

  @HostListener('document:click')
  onDocumentClick() {
    this.isConfigOpen = false;
  }

  toggleConfig(event: Event) {
    event.stopPropagation();
    this.isConfigOpen = !this.isConfigOpen;
  }

  confirmExport(type: 'pdf' | 'excel') {
    if (!this.filteredData || this.filteredData.length === 0) {
      this.exportEmpty = true;
      this.exportType = type;
      this.isExportModalOpen = true;
      return;
    }
    this.exportEmpty = false;
    this.exportType = type;
    this.isExportModalOpen = true;
  }

  executeExport() {
    this.isExportModalOpen = false;
    if (this.exportType === 'pdf') {
      this.exportToPDF();
    } else if (this.exportType === 'excel') {
      this.exportToExcel();
    }
  }

  constructor(private cdr: ChangeDetectorRef) { }

  get hasActions(): boolean {
    return typeof this.actions === 'function' || (Array.isArray(this.actions) && this.actions.length > 0);
  }

  getCellValue(row: any, key: string): any {
    if (!key || !row) return '';
    if (key.indexOf('.') === -1) return row[key];

    return key.split('.').reduce((obj, prop) => obj && obj[prop], row);
  }

  getGridTemplateColumns(): string {
    const cols = this.displayedColumns;
    if (!cols || cols.length === 0) return '1fr';

    const colTemplates = cols.map(() => '1fr');

    const hasActions = typeof this.actions === 'function' || (Array.isArray(this.actions) && this.actions.length > 0);
    if (hasActions) {
      colTemplates.push('140px');
    }

    return colTemplates.join(' ');
  }

  filteredData: any[] = [];
  paginatedData: any[] = []; // Current segment shown in virtual scroll

  searchTerm: string = '';
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  visibleCount: number = 20;
  currentPage: number = 1;
  pageSize: number = 20;
  isInternalLoading: boolean = false;
  isFirstLoad: boolean = true;
  private initCompleteTime: number = 0;

  ngOnChanges(changes: SimpleChanges) {
    if (changes['columns'] && this.columns) {
      this.fullColumnsList = this.columns.map(c => ({ ...c, visible: c.visible !== false }));
      this.updateDisplayedColumns();
    }

    if (changes['data']) {
      // Immediate data processing for signals compatibility
      this.performFilterWithoutLoader();

      // Still show the loader for UX if it's not the very first load
      const now = Date.now();
      if (!this.isFirstLoad && now - this.initCompleteTime > 1000) {
        this.showLoader();
      }

      if (this.isFirstLoad) {
        this.isFirstLoad = false;
        this.initCompleteTime = now;
      }
    }
  }

  updateDisplayedColumns() {
    this.displayedColumns = this.fullColumnsList.filter(c => c.visible !== false);
    this.cdr.markForCheck();
  }

  onColumnDropped(event: CdkDragDrop<Column[]>) {
    // Visual reordering in visible stack
    moveItemInArray(this.displayedColumns, event.previousIndex, event.currentIndex);

    // Update global master list alignment so toggles preserve new custom sort order
    const activeKeys = this.displayedColumns.map(c => c.key);
    const newList = [...this.displayedColumns];

    this.fullColumnsList.forEach(c => {
      if (!activeKeys.includes(c.key)) {
        newList.push(c); // push invisible back of line
      }
    });

    this.fullColumnsList = newList;
    this.cdr.detectChanges();
  }

  private performFilterWithoutLoader() {
    let temp = [...this.data];

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      temp = temp.filter(row => {
        for (const col of this.displayedColumns) {
          const val = this.getCellValue(row, col.key);
          if (val && String(val).toLowerCase().includes(term)) return true;
        }
        return false;
      });
    }

    if (this.sortColumn) {
      temp.sort((a, b) => {
        const vA = this.getCellValue(a, this.sortColumn);
        const vB = this.getCellValue(b, this.sortColumn);
        if (vA === vB) return 0;
        const res = vA < vB ? -1 : 1;
        return this.sortDirection === 'asc' ? res : -res;
      });
    }

    this.filteredData = temp;
    this.currentPage = 1;
    this.visibleCount = 20;
    this.updateVisibleData();
  }

  get totalPages(): number {
    return Math.ceil(this.filteredData.length / this.pageSize) || 1;
  }

  get visiblePages(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, this.currentPage - 2);
    let end = Math.min(this.totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  filterData() {
    if (!this.data) return;
    // This method is only called after the init grace period, so always show loader
    this.showLoader(() => this.performFilterWithoutLoader());
  }

  loadMore() {
    this.showLoader(() => {
      this.visibleCount += 20;
      this.updateVisibleData();
    });
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages && this.totalPages > 0) return;
    this.showLoader(() => {
      this.currentPage = page;
      this.visibleCount = 20;
      this.updateVisibleData();
      this.scrollToTop();
    });
  }

  updateVisibleData() {
    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedData = this.filteredData.slice(start, start + this.visibleCount);
  }

  private loaderTimeoutId: any = null;

  showLoader(callback?: () => void) {
    if (this.loaderTimeoutId) {
      clearTimeout(this.loaderTimeoutId);
    }

    this.isInternalLoading = true;
    this.cdr.markForCheck();

    this.loaderTimeoutId = setTimeout(() => {
      this.isInternalLoading = false;
      this.loaderTimeoutId = null;
      if (callback) callback();
      this.cdr.markForCheck();
      this.cdr.detectChanges(); // Force check for virtual scroll
    }, 300);
  }


  sortData(key: string) {
    if (this.sortColumn === key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = key;
      this.sortDirection = 'asc';
    }
    this.filterData();
  }

  scrollToTop() {
    // Scroll handling moved to native div
    const container = document.querySelector('.overflow-x-auto');
    if (container) container.scrollTop = 0;
  }

  onActionClick(key: string, row: any) {
    if (['save', 'edit', 'delete', 'assign', 'submit', 'review'].includes(key)) {
      this.showLoader(() => {
        this.action.emit({ key, row });
      });
    } else {
      this.action.emit({ key, row });
    }
  }

  onRowClick(row: any) {
    this.rowClick.emit(row);
  }

  onStatusActionClick(event: Event, row: any) {
    event.stopPropagation();
    this.action.emit({ key: 'deactivate', row });
  }

  getActionsForRow(row: any): any[] {
    if (typeof this.actions === 'function') {
      return this.actions(row);
    }
    return this.actions || [];
  }

  hasSpecificAction(key: string, row: any): boolean {
    const actions = this.getActionsForRow(row);
    return actions.some(a => a.key === key);
  }

  getBadgeClass(status: string): string {
    const s = status?.toLowerCase();
    const base = ' transition-all shadow-sm ';

    // Priority / SLA Statuses
    if (['critical', 'high', 'overdue', 'escalated', 'l1 breach', 'l2 breach'].some(t => s === t))
      return base + 'bg-red-50 text-red-700 border-red-200/60 shadow-red-100/50';
    if (['medium'].some(t => s === t))
      return base + 'bg-amber-50 text-amber-700 border-amber-200/60 shadow-amber-100/50';
    if (['low'].some(t => s === t))
      return base + 'bg-blue-50 text-blue-700 border-blue-200/60 shadow-blue-100/50';
    if (['on time', 'monitoring'].some(t => s === t))
      return base + 'bg-emerald-50 text-emerald-700 border-emerald-200/60 shadow-emerald-100/50';

    // Remediation & General Statuses
    if (['acknowledged', 'resolved', 'active', 'approved', 'completed', 'present', 'success'].some(t => s === t))
      return base + 'bg-green-50 text-green-700 border-green-200/60 shadow-green-100/50';
    if (['pending', 'in progress', 'warning'].some(t => s === t))
      return base + 'bg-amber-50 text-amber-700 border-amber-200/60 shadow-amber-100/50';
    if (['inactive', 'rejected', 'cancelled', 'on leave', 'absent', 'failed'].some(t => s === t))
      return base + 'bg-rose-50 text-rose-700 border-rose-200/60 shadow-rose-100/50';

    return base + 'bg-surface-50 text-surface-600 border-surface-200/50 shadow-surface-100';
  }

  getStatusColorClass(status: string, isBg: boolean = false): string {
    const s = status?.toLowerCase();
    if (['active', 'approved', 'completed', 'present', 'success'].some(t => s === t))
      return isBg ? 'bg-green-500' : 'text-green-600';
    if (['pending', 'in progress', 'warning'].some(t => s === t))
      return isBg ? 'bg-white' : 'text-amber-600';
    if (['inactive', 'rejected', 'cancelled', 'on leave', 'absent', 'failed'].some(t => s === t))
      return isBg ? 'bg-red-500' : 'text-red-600';
    return isBg ? 'bg-surface-400' : 'text-surface-400';
  }

  exportToPDF() {
    const doc = new jsPDF() as any;
    const tableData = this.filteredData.map(row =>
      this.displayedColumns.map(col => this.getCellValue(row, col.key))
    );
    const tableHeaders = this.displayedColumns.map(col => col.label);

    autoTable(doc, {
      head: [tableHeaders],
      body: tableData,
      theme: 'grid',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [79, 70, 229] }
    });

    doc.save('records_export.pdf');
  }

  exportToExcel() {
    const headers = this.displayedColumns.map(col => col.label).join(',');
    const rows = this.filteredData.map(row =>
      this.displayedColumns.map(col => `"${this.getCellValue(row, col.key)}"`).join(',')
    ).join('\n');

    const csvContent = `${headers}\n${rows}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'records_export.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  getViewportHeight(): number {
    const rowHeight = 52; // Match [itemSize]
    const maxViewportHeight = 600;
    const itemCount = this.paginatedData.length;

    if (itemCount === 0) return 400;
    return Math.min(maxViewportHeight, Math.max(200, itemCount * rowHeight));
  }
}



