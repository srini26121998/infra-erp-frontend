import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrackingService, TrackingStats, TrackingLocationInfo, TimelineEvent } from '../../../core/services/tracking.service';
import { CardComponent } from '../../../shared/ui/card/card.component';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-live-tracking',
  standalone: true,
  imports: [CommonModule, CardComponent, ButtonComponent, FormsModule],
  template: `
    <div class="flex flex-col lg:flex-row gap-4 p-4 sm:p-6 lg:p-8 bg-white font-['Inter',sans-serif]">
      <!-- Left Panel -->
      <div class="w-full lg:w-[320px] flex flex-col gap-4 pr-2 pb-10">
        
        <!-- Stats Card -->
        <app-card class="shadow-sm border border-gray-100 rounded-xl overflow-hidden bg-white shrink-0">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 p-3 text-center border-b border-gray-100 bg-white">
            <div class="flex flex-col items-center justify-center p-1">
              <svg class="size-4 text-emerald-600 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" /></svg>
              <span class="text-[9px] text-gray-500 font-medium  whitespace-nowrap">Check-In</span>
              <span class="text-[11px] font-medium text-gray-800 mt-1">{{ stats?.punchInTime }}</span>
            </div>
            <div class="flex flex-col items-center justify-center p-1">
              <svg class="size-4 text-red-500 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
              <span class="text-[9px] text-gray-500 font-medium  whitespace-nowrap">Check-Out</span>
              <span class="text-[11px] font-medium text-gray-800 mt-1">{{ stats?.punchOutTime }}</span>
            </div>
            <div class="flex flex-col items-center justify-center p-1">
              <svg class="size-4 text-blue-500 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <span class="text-[9px] text-gray-500 font-medium  whitespace-nowrap">Work Hours</span>
              <span class="text-[11px] font-medium text-gray-800 mt-1">{{ stats?.totalHours }}</span>
            </div>
            <div class="flex flex-col items-center justify-center p-1">
              <svg class="size-4 text-indigo-500 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              <span class="text-[9px] text-gray-500 font-medium  whitespace-nowrap">GPS Travel</span>
              <span class="text-[11px] font-medium text-gray-800 mt-1">{{ stats?.gpsTravelKm }} KM</span>
            </div>
            <div class="flex flex-col items-center justify-center p-1">
              <svg class="size-4 text-orange-500 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v8l9-11h-7z" /></svg>
              <span class="text-[9px] text-gray-500 font-medium  whitespace-nowrap">Odometer</span>
              <span class="text-[11px] font-medium text-gray-800 mt-1">{{ stats?.odometerKm }} KM</span>
            </div>
            <div class="flex flex-col items-center justify-center p-1">
              <svg class="size-4 text-purple-500 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
              <span class="text-[9px] text-gray-500 font-medium  whitespace-nowrap">Visit Travel</span>
              <span class="text-[11px] font-medium text-gray-800 mt-1">{{ stats?.visitTravelKm }} KM</span>
            </div>
          </div>
          
          <div class="p-3 bg-white">
            <div class="flex items-start justify-between mb-2">
              <div class="flex gap-2 text-sm text-gray-700 font-medium">
                <svg class="size-4 text-red-500 mt-0.5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" /></svg>
                <span class="text-xs">{{ locationInfo?.address }}</span>
              </div>
              <button class="text-xs text-blue-600 font-medium  tracking-wider shrink-0 ml-2 hover:underline">(VIEW)</button>
            </div>
            
            <div class="flex items-center gap-2 text-xs text-gray-500 mb-2">
              <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <span>{{ locationInfo?.timestamp }}</span>
            </div>
            
            <div class="flex items-center gap-2 text-xs text-gray-700 font-medium mb-4">
              <svg class="size-4 text-red-500" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5 2a2 2 0 00-2 2v11a2 2 0 002 2h10a2 2 0 002-2V4a2 2 0 00-2-2H5zm6 0v2h-2V2h2zm-4 4h6v1H7V6zm0 3h6v1H7V9zm0 3h6v1H7v-1z" clip-rule="evenodd" /></svg>
              {{ locationInfo?.battery }}
            </div>
            
            <div class="flex gap-4">
              <div class="flex-1 bg-white border border-gray-200 rounded py-1.5 px-3 text-center text-[10px] font-medium text-gray-700">
                Brand : {{ locationInfo?.deviceBrand }}
              </div>
              <div class="flex-1 bg-white border border-gray-200 rounded py-1.5 px-3 text-center text-[10px] font-medium text-gray-700">
                Model : {{ locationInfo?.deviceModel }}
              </div>
            </div>
          </div>
        </app-card>

        <!-- Timeline Card -->
        <app-card class="shadow-sm border border-gray-100 rounded-xl bg-white overflow-hidden shrink-0 flex-1">
          <div class="p-0">
            <div class="relative py-4 pl-16 pr-4">
              <!-- Vertical Line -->
              <div class="absolute left-[70px] top-6 bottom-6 w-0.5 bg-gray-200"></div>
              
              <div *ngFor="let item of timeline; let i = index" class="relative mb-6 last:mb-0">
                <div class="flex items-start group">
                  <!-- Time -->
                  <div class="absolute left-[-50px] top-0 w-12 text-right">
                    <span class="text-xs font-medium text-gray-800">{{ item.time }}</span>
                  </div>
                  
                  <!-- Node/Icon -->
                  <div class="absolute left-[20px] top-0 w-6 h-6 rounded-full flex items-center justify-center z-10 border-2 border-white shadow-sm"
                       [ngClass]="{
                         'bg-green-500': item.color === 'emerald',
                         'bg-blue-500': item.color === 'blue',
                         'bg-gray-100 !border-gray-200': item.type === 'travel'
                       }">
                    <span *ngIf="item.number" class="text-[10px] font-medium text-white">{{ item.number }}</span>
                    <svg *ngIf="item.icon === 'two_wheeler'" class="size-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                  </div>
                  
                  <!-- Content -->
                  <div class="ml-10 flex-1 pt-0.5 pb-2">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-1">
                      <h4 class="text-xs font-medium" [ngClass]="item.type === 'punch-in' ? 'text-green-600' : (item.type === 'halt' ? 'text-blue-500' : 'text-gray-600')">
                        {{ item.title }}
                      </h4>
                      <div *ngIf="item.duration" class="text-[10px] text-gray-400 font-medium">({{ item.duration }})</div>
                    </div>
                    
                    <div *ngIf="item.address" class="text-xs text-gray-600 mt-1 whitespace-pre-line leading-relaxed">
                      {{ item.address }}
                    </div>
                    
                    <div *ngIf="item.battery" class="flex items-center gap-1 text-[10px] text-gray-500 mt-2 font-medium">
                      <svg class="size-3 text-orange-500" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5 2a2 2 0 00-2 2v11a2 2 0 002 2h10a2 2 0 002-2V4a2 2 0 00-2-2H5zm6 0v2h-2V2h2zm-4 4h6v1H7V6zm0 3h6v1H7V9zm0 3h6v1H7v-1z" clip-rule="evenodd" /></svg>
                      {{ item.battery }}
                    </div>
                  </div>
                </div>
                
                <!-- Dotted line for travel -->
                <div *ngIf="item.type === 'travel'" class="absolute left-[23px] top-6 bottom-[-24px] w-0.5 border-l-2 border-dotted border-gray-300 z-0"></div>
              </div>
            </div>
          </div>
        </app-card>
      </div>

      <!-- Right Panel (Map View) -->
      <div class="flex-1 h-full flex flex-col bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative">
        <!-- Map Header Controls overlay -->
        <div class="absolute top-4 right-4 z-10 flex flex-col gap-2">
          <div class="bg-white rounded-md shadow-md flex overflow-hidden">
            <button class="px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-800">Map</button>
            <button class="px-3 py-1.5 text-xs font-medium bg-white text-gray-600 hover:bg-gray-50">Satellite</button>
          </div>
          <button class="bg-white rounded-md shadow-md p-2 hover:bg-gray-50 self-end text-gray-600">
            <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
          </button>
        </div>
        
        <!-- Interactive Map Body Placeholder (Stylized like map) -->
        <div class="flex-1 bg-[#e5e3df] relative overflow-hidden flex items-center justify-center">
            <div class="absolute inset-0 opacity-40 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
            <!-- Mock Routes SVG -->
            <svg class="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
              <!-- Main paths mimicking the image -->
              <path d="M 100 600 L 150 400 L 300 350 L 500 450 L 650 350 L 750 200 L 900 100" stroke="#b91c1c" stroke-width="3" fill="none" />
              <path d="M 150 400 L 250 450 L 500 450" stroke="#b91c1c" stroke-width="2" fill="none" />
              <path d="M 300 350 L 450 300 L 650 350" stroke="#b91c1c" stroke-width="2" fill="none" />
            </svg>
            <!-- Map markers -->
            <div class="absolute w-4 h-4 rounded-full border-2 border-white bg-green-500 shadow-md" style="top: 600px; left: 100px;"></div>
            <div class="absolute w-4 h-4 rounded-full border-2 border-white bg-blue-500 shadow-md" style="top: 400px; left: 150px;"></div>
            <div class="absolute w-4 h-4 rounded-full border-2 border-white bg-blue-500 shadow-md" style="top: 350px; left: 300px;"></div>
            <div class="absolute w-4 h-4 rounded-full border-2 border-white bg-blue-500 shadow-md" style="top: 450px; left: 500px;"></div>
            <div class="absolute w-4 h-4 rounded-full border-2 border-white bg-red-500 shadow-md" style="top: 200px; left: 750px;"></div>
            <div class="absolute w-6 h-6 text-black" style="top: 440px; left: 490px;">
                <svg fill="currentColor" viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" /></svg>
            </div>
            
            <div class="text-gray-400 font-medium tracking-wide text-3xl opacity-30 select-none transform rotate-[-15deg]">
                Interactive Map View
            </div>
        </div>

        <!-- Bottom Controls -->
        <div class="bg-white p-3 border-t border-gray-200">
            <!-- Playback Control -->
            <div class="flex items-center gap-3 mb-4 mx-4 bg-white rounded-full border border-gray-200 shadow-sm px-4 py-2">
                <button class="text-gray-600 hover:text-gray-900 rounded-full p-1 bg-gray-100">
                    <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </button>
                <div class="flex-1 h-1.5 bg-gray-200 rounded-full relative">
                    <div class="absolute left-0 top-0 h-full bg-blue-500 rounded-full w-1/3"></div>
                    <div class="absolute left-1/3 top-1/2 transform -translate-y-1/2 -translate-x-1/2 w-3 h-3 bg-blue-600 rounded-full shadow-sm"></div>
                </div>
                <div class="flex items-center text-xs font-medium text-gray-700 bg-gray-100 px-2 py-1 rounded">
                    1X
                    <svg class="size-3 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
                </div>
            </div>

            <!-- Legends -->
            <div class="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] font-medium text-gray-600 px-4">
                <div class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-red-100 border border-red-500"></span> Spent More Than 60 Minutes</div>
                <div class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-orange-100 border border-orange-500"></span> Spent More Than 30 Minutes</div>
                <div class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-blue-100 border border-blue-500"></span> Spent More Than 10 Minutes</div>
                
                <div class="flex items-center gap-1 mt-1"><svg class="size-4 text-red-500" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" /></svg> Visit</div>
                <div class="flex items-center gap-1 mt-1"><svg class="size-4 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" /></svg> Order</div>
                <div class="flex items-center gap-1 mt-1"><svg class="size-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" /></svg> No Order</div>
                <div class="flex items-center gap-1 mt-1"><svg class="size-4 text-green-600" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" /></svg> Check-In</div>
                <div class="flex items-center gap-1 mt-1"><svg class="size-4 text-red-600" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" /></svg> Check-Out</div>
                <div class="flex items-center gap-1 mt-1"><div class="w-4 h-4 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 border-2 border-white shadow-sm flex items-center justify-center"><div class="w-1.5 h-1.5 bg-white rounded-full"></div></div> Last Location</div>
            </div>
            <div class="flex items-center justify-center gap-2 mt-2 text-[10px] font-medium text-gray-600 px-4">
                <span>Direction Indicators:</span>
                <span class="flex items-center gap-1 text-red-500">• North</span>
                <span class="flex items-center gap-1 text-green-500">• South</span>
                <span class="flex items-center gap-1 text-blue-500">• East</span>
                <span class="flex items-center gap-1 text-orange-500">• West</span>
            </div>
        </div>
      </div>
    </div>
  `
})
export class LiveTrackingComponent implements OnInit {
  stats: TrackingStats | null = null;
  locationInfo: TrackingLocationInfo | null = null;
  timeline: TimelineEvent[] = [];

  private trackingService = inject(TrackingService);

  ngOnInit() {
    this.trackingService.getLiveTrackingData().subscribe(data => {
      this.stats = data.stats;
      this.locationInfo = data.locationInfo;
      this.timeline = data.timeline;
    });
  }
}
