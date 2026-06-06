import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  styles: [`
    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-10px); }
    }
    .animate-float {
      animation: float 3s ease-in-out infinite;
    }
    @keyframes scroll-code {
      0% { transform: translateY(0); }
      100% { transform: translateY(-50%); }
    }
    .animate-code {
      animation: scroll-code 2s linear infinite;
    }
  `],
  template: `
    <div *ngIf="loadingService.isLoading()" class="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/40 backdrop-blur-md transition-all duration-300 animate-in fade-in zoom-in-95">
      <div class="relative flex flex-col items-center justify-center p-12 rounded-[2.5rem] bg-white shadow-2xl shadow-emerald-500/20 border border-white overflow-hidden">
        
        <!-- Background decorative blobs -->
        <div class="absolute -top-12 -right-12 w-40 h-40 bg-emerald-100 rounded-full mix-blend-multiply filter blur-2xl opacity-60 animate-pulse"></div>
        <div class="absolute -bottom-12 -left-12 w-40 h-40 bg-teal-100 rounded-full mix-blend-multiply filter blur-2xl opacity-60 animate-pulse" style="animation-delay: 1000ms"></div>
        
        <!-- Innovative Animated CSS Laptop -->
        <div class="relative flex flex-col items-center justify-end z-10 animate-float mb-6">
          
          <!-- Holographic Glow Behind Laptop -->
          <div class="absolute inset-0 bg-emerald-400/30 blur-2xl rounded-full scale-150 animate-pulse"></div>
          
          <!-- Laptop Screen -->
          <div class="w-32 h-20 bg-slate-800 rounded-t-xl border-[5px] border-slate-700 relative overflow-hidden shadow-xl z-10">
            <!-- Screen Glare -->
            <div class="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/10 to-transparent opacity-50 pointer-events-none z-20"></div>
            
            <!-- Scrolling Code Lines Container -->
            <div class="flex flex-col w-full animate-code">
              <!-- Block 1 -->
              <div class="flex flex-col gap-2 px-2 pt-2 pb-2">
                <div class="w-3/4 h-1.5 bg-emerald-400 rounded-full"></div>
                <div class="w-1/2 h-1.5 bg-emerald-300/80 rounded-full"></div>
                <div class="w-full h-1.5 bg-emerald-500 rounded-full"></div>
                <div class="w-5/6 h-1.5 bg-emerald-400/80 rounded-full"></div>
                <div class="w-1/3 h-1.5 bg-emerald-300 rounded-full"></div>
              </div>
              <!-- Block 2 (Exact Duplicate for Seamless Loop) -->
              <div class="flex flex-col gap-2 px-2 pb-2">
                <div class="w-3/4 h-1.5 bg-emerald-400 rounded-full"></div>
                <div class="w-1/2 h-1.5 bg-emerald-300/80 rounded-full"></div>
                <div class="w-full h-1.5 bg-emerald-500 rounded-full"></div>
                <div class="w-5/6 h-1.5 bg-emerald-400/80 rounded-full"></div>
                <div class="w-1/3 h-1.5 bg-emerald-300 rounded-full"></div>
              </div>
            </div>
          </div>
          
          <!-- Laptop Base -->
          <div class="w-40 h-3.5 bg-slate-300 rounded-b-2xl relative shadow-2xl z-20 border-b-2 border-slate-400 flex justify-center">
            <!-- Trackpad notch -->
            <div class="w-8 h-1 bg-slate-400 rounded-b-md"></div>
          </div>
          
          <!-- Shadow Under Laptop -->
          <div class="absolute -bottom-5 w-28 h-2 bg-black/15 rounded-[100%] blur-[4px]"></div>
        </div>
        
        <!-- Animated Loading Text -->
        <div class="flex flex-col items-center gap-2 z-10 mt-2">
          <div class="text-emerald-700 font-medium text-sm tracking-[0.2em] uppercase">
            Working on it
          </div>
          <div class="flex gap-1.5 mt-2">
            <div class="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
            <div class="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
            <div class="w-2 h-2 bg-emerald-600 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
          </div>
        </div>

      </div>
    </div>
  `
})
export class LoaderComponent {
  public loadingService = inject(LoadingService);
}
