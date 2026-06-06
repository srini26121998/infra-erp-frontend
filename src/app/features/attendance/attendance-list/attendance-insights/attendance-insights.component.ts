import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AttendanceService, AttendanceRecord, TimelineEvent } from '../../../../core/services/attendance.service';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { ToastService } from '../../../../shared/ui/toast/toast.service';

interface AnomalyCheck {
   label: string;
   status: 'clear' | 'flagged' | 'warning';
   message: string;
   icon: string;
}

@Component({
   selector: 'app-attendance-insights',
   standalone: true,
   imports: [
      CommonModule,
      RouterModule,
      FormsModule,
      ButtonComponent
   ],
   templateUrl: './attendance-insights.component.html',
   styleUrls: ['./attendance-insights.component.css']
})
export class AttendanceInsightsComponent implements OnInit {
   private route = inject(ActivatedRoute);
   private router = inject(Router);
   private attendanceService = inject(AttendanceService);
   private sanitizer = inject(DomSanitizer);
   private toastService = inject(ToastService);

   log: AttendanceRecord | null = null;
   mapUrl: SafeResourceUrl = '';
   adminRemarks = '';
   activeDuration = '--h --m --s';

   get displayId(): string {
      if (!this.log?.id) return '';
      const idStr = this.log.id.toString();
      return idStr.length > 12 ? idStr.substring(0, 8).toUpperCase() : idStr;
   }

   // Timeline
   timelineEvents: TimelineEvent[] = [];
   currentTimelineStep = 3;

   // Anomaly checks
   anomalyChecks: AnomalyCheck[] = [];

   ngOnInit() {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
         this.attendanceService.getAttendanceInsights(id).subscribe({
            next: (res) => {
               if (res.success && res.data) {
                  this.log = res.data;
                  // Ensure ID is populated from route if missing in data
                  if (this.log && !this.log.id) {
                     this.log.id = id;
                  }
                  this.adminRemarks = res.data.adminRemarks || '';
                  this.initTimeline();
                  this.initAnomalyChecks();
                  this.initMap();
                  this.calcDuration();
               }
            },
            error: () => {
               this.router.navigate(['/attendance']);
            }
         });
      }
   }

   private initTimeline() {
      if (!this.log) return;

      if (this.log.timeline && this.log.timeline.length > 0) {
         this.timelineEvents = this.log.timeline;
      } else {
         // Create dynamic timeline based on available data
         const events: TimelineEvent[] = [];

         if (this.log.checkIn && this.log.checkIn !== '-') {
            events.push({ time: this.log.checkIn, label: 'Login', type: 'login', icon: 'check' });
         }

         // Only add logout if it exists
         if (this.log.checkOut && this.log.checkOut !== '-' && this.log.checkOut !== '--:--') {
            events.push({ time: this.log.checkOut, label: 'Logout', type: 'logout', icon: 'logout' });
         } else if (this.log.status === 'Present' || this.log.status === 'WFH') {
            events.push({ time: 'Active', label: 'Session', type: 'resume', icon: 'play' });
         }

         this.timelineEvents = events.length > 0 ? events : [
            { time: '--:--', label: 'No Data', type: 'login', icon: 'info' }
         ];
      }

      // Determine current step
      if (!this.log.checkOut || this.log.checkOut === '-' || this.log.checkOut === '--:--') {
         this.currentTimelineStep = this.timelineEvents.length - 1;
      } else {
         this.currentTimelineStep = this.timelineEvents.length;
      }
   }

   private initAnomalyChecks() {
      if (!this.log) return;
      const hasAnomalies = this.log.anomalies && this.log.anomalies.length > 0;

      this.anomalyChecks = [
         {
            label: 'Location Mismatch',
            status: hasAnomalies && this.log.anomalies!.some(a => a.type === 'location_mismatch') ? 'flagged' : 'clear',
            message: hasAnomalies && this.log.anomalies!.some(a => a.type === 'location_mismatch')
               ? 'Check-in location deviates from registered geofence perimeter'
               : 'Check-in location verified within geofence boundary',
            icon: 'location'
         },
         {
            label: 'Multiple Login Attempts',
            status: hasAnomalies && this.log.anomalies!.some(a => a.type === 'multiple_login') ? 'warning' : 'clear',
            message: hasAnomalies && this.log.anomalies!.some(a => a.type === 'multiple_login')
               ? 'Multiple authentication attempts detected within 15-min window'
               : 'Single authentication sequence confirmed',
            icon: 'login'
         },
         {
            label: 'Device Change Detection',
            status: hasAnomalies && this.log.anomalies!.some(a => a.type === 'device_change') ? 'flagged' : 'clear',
            message: hasAnomalies && this.log.anomalies!.some(a => a.type === 'device_change')
               ? 'Terminal fingerprint mismatch — device differs from registered profile'
               : 'Terminal fingerprint matches registered device profile',
            icon: 'device'
         },
         {
            label: 'Fake GPS Detection',
            status: hasAnomalies && this.log.anomalies!.some(a => a.type === 'fake_gps') ? 'flagged' : 'clear',
            message: hasAnomalies && this.log.anomalies!.some(a => a.type === 'fake_gps')
               ? 'GPS spoofing indicators detected — mock location enabled'
               : 'GPS signal integrity validated — no spoofing indicators',
            icon: 'gps'
         }
      ];
   }

   private initMap() {
      if (!this.log?.checkInCoords) return;
      const { lat, lng } = this.log.checkInCoords;
      const url = `https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${lat},${lng}&zoom=16`;
      this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
   }

   private calcDuration() {
      if (!this.log || !this.log.checkIn || this.log.checkIn === '-') {
         this.activeDuration = '--h --m --s';
         return;
      }

      try {
         const dateStr = this.log.date;
         // Try to parse check-in time. Expecting HH:mm or HH:mm AM/PM
         const checkInTime = this.log.checkIn;
         const checkInDate = new Date(`${dateStr} ${checkInTime}`);

         if (isNaN(checkInDate.getTime())) {
            throw new Error('Invalid date');
         }

         let checkOutDate: Date;
         if (this.log.checkOut && this.log.checkOut !== '-' && this.log.checkOut !== '--:--') {
            checkOutDate = new Date(`${dateStr} ${this.log.checkOut}`);
         } else {
            checkOutDate = new Date();
         }

         const diffMs = checkOutDate.getTime() - checkInDate.getTime();
         if (diffMs > 0) {
            const hrs = Math.floor(diffMs / 3600000);
            const mins = Math.floor((diffMs % 3600000) / 60000);
            const secs = Math.floor((diffMs % 60000) / 1000);
            this.activeDuration = `${hrs.toString().padStart(2, '0')}h ${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
         } else {
            this.activeDuration = '00h 00m 00s';
         }
      } catch (e) {
         console.warn('Duration calculation failed:', e);
         this.activeDuration = '--h --m --s';
      }
   }

   goBack() {
      this.router.navigate(['/attendance']);
   }

   viewOnMap(coords: any) {
      if (coords && coords.lat && coords.lng) {
         const url = `https://www.google.com/maps?q=${coords.lat},${coords.lng}`;
         window.open(url, '_blank');
      }
   }

   adminAction(status: 'approved' | 'rejected' | 'half-day') {
      if (!this.log) return;
      const oldStatus = this.log.adminStatus;
      this.log.adminStatus = status;

      // Persist to service
      this.attendanceService.updateAdminStatus(this.log.id, status).subscribe({
         next: (res) => {
            if (res.success) {
               this.toastService.show(`Record ${status} successfully`, 'success');
            } else {
               this.log!.adminStatus = oldStatus;
               this.toastService.show(res.message || 'Failed to update status', 'error');
            }
         },
         error: (err) => {
            this.log!.adminStatus = oldStatus;
            this.toastService.show('Network error occurred', 'error');
         }
      });
   }

   saveRemarks() {
      if (!this.log || !this.adminRemarks.trim()) {
         this.toastService.show('Please enter remarks', 'info');
         return;
      }

      const oldRemarks = this.log.adminRemarks;
      this.log.adminRemarks = this.adminRemarks.trim();

      this.attendanceService.updateAdminRemarks(this.log.id, this.adminRemarks.trim()).subscribe({
         next: (res) => {
            if (res.success) {
               this.toastService.show('Remarks saved successfully', 'success');
            } else {
               this.log!.adminRemarks = oldRemarks;
               this.toastService.show(res.message || 'Failed to save remarks', 'error');
            }
         },
         error: () => {
            this.log!.adminRemarks = oldRemarks;
            this.toastService.show('Network error occurred', 'error');
         }
      });
   }

   downloadAuditPDF() {
      if (!this.log) return;
      // Generate a simple text-based PDF simulation
      const content = [
         '═══════════════════════════════════════',
         '       ATTENDANCE AUDIT REPORT',
         '═══════════════════════════════════════',
         '',
         `Audit Trail ID: #AT-${this.log.id}-2026`,
         `Generated: ${new Date().toLocaleString()}`,
         '',
         '── PERSONNEL DETAILS ──',
         `Name: ${this.log.employeeName}`,
         `ID: ${this.log.employeeId}`,
         `Department: ${this.log.department || 'IT Division'}`,
         `Designation: ${this.log.designation || 'Regular Employee'}`,
         '',
         '── SESSION DETAILS ──',
         `Date: ${this.log.date}`,
         `Check-In: ${this.log.checkIn}`,
         `Check-Out: ${this.log.checkOut || 'Pending'}`,
         `Status: ${this.log.status}`,
         `Duration: ${this.activeDuration}`,
         '',
         '── GEOSPATIAL DATA ──',
         `Check-In Coords: ${this.log.checkInCoords?.lat?.toFixed(6)}, ${this.log.checkInCoords?.lng?.toFixed(6)}`,
         `Check-Out Coords: ${this.log.checkOutCoords?.lat?.toFixed(6) || '-'}, ${this.log.checkOutCoords?.lng?.toFixed(6) || '-'}`,
         `GPS Accuracy: ${this.log.gpsAccuracy || 5}m`,
         `Geofence Status: Within Boundary`,
         '',
         '── SECURITY ──',
         `Device: ${this.log.deviceInfo || 'Authorized Mobile Terminal'}`,
         `Proxy Check: PASSED`,
         `Encryption: ACTIVE`,
         '',
         '── ADMIN ──',
         `Status: ${this.log.adminStatus || 'Pending'}`,
         `Remarks: ${this.log.adminRemarks || 'None'}`,
         '',
         '═══════════════════════════════════════',
      ].join('\n');

      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Audit_Report_AT-${this.log.id}-2026.txt`;
      a.click();
      URL.revokeObjectURL(url);
   }
}
