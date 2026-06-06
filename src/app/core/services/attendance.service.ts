import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment.dev';
import { Observable, tap, map, firstValueFrom } from 'rxjs';

export interface Coords {
    lat: number;
    lng: number;
}

export interface TimelineEvent {
    time: string;
    label: string;
    type: 'login' | 'break' | 'resume' | 'logout';
    icon: string;
}

export interface AnomalyFlag {
    type: 'location_mismatch' | 'multiple_login' | 'device_change' | 'fake_gps';
    severity: 'low' | 'medium' | 'high' | 'critical';
    message: string;
    detectedAt: string;
}

export interface AttendanceRecord {
    id: string | number;
    employeeId: string;
    employeeName: string;
    date: string;
    checkIn: string;
    checkOut: string | null;
    status: string;
    checkInCoords?: Coords;
    checkOutCoords?: Coords;
    address?: string;
    deviceInfo?: string;
    logoutType?: 'Manual' | 'Auto';
    isWFH?: boolean;
    isLate?: boolean;
    isHalfDay?: boolean;
    adminStatus?: 'pending' | 'approved' | 'rejected' | 'half-day';
    adminRemarks?: string;
    timeline?: TimelineEvent[];
    anomalies?: AnomalyFlag[];
    gpsAccuracy?: number;
    geofenceStatus?: 'inside' | 'outside' | 'boundary';
    department?: string;
    designation?: string;
}

export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
    meta?: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

@Injectable({
    providedIn: 'root'
})
export class AttendanceService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiBaseUrl}/attendance`;

    private officeLocation: Coords = { lat: 12.9716, lng: 77.5946 }; // Default Bangalore Office
    private geofenceRadius = 200; // 200 meters
    private shiftStartTime = '09:30 AM';

    private logsSignal = signal<AttendanceRecord[]>([]);
    public logs = computed(() => this.logsSignal());

    // Tracks the current user's own check-in status for today
    private myTodayRecord = signal<AttendanceRecord | null>(null);

    public isCheckedIn = computed(() => {
        // First prefer explicit "my today" record from /me endpoint
        const myRecord = this.myTodayRecord();
        if (myRecord !== null) {
            return !myRecord.checkOut || myRecord.checkOut === '-' || myRecord.checkOut === null;
        }
        // Fallback: scan the all-records list for today's entry without checkout
        const today = new Date().toISOString().split('T')[0];
        return this.logsSignal().some(l => l.date === today && (!l.checkOut || l.checkOut === '-' || l.checkOut === null));
    });

    constructor() {
        this.getAttendanceConfig().subscribe();
        this.refreshMyTodayStatus();
    }

    /** Fetch only the current user's today record to determine check-in state */
    refreshMyTodayStatus() {
        const todayStr = new Date().toISOString().split('T')[0];
        const params = new HttpParams().set('page', '1').set('limit', '5');
        this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/me`, { params }).pipe(
            map(res => ({
                ...res,
                data: Array.isArray(res.data) ? res.data.map(d => this.mapToAttendanceRecord(d)) : []
            }))
        ).subscribe({
            next: res => {
                const todayRec = res.data.find(r => r.date === todayStr) || null;
                this.myTodayRecord.set(todayRec);
            },
            error: () => {
                // silently ignore — isCheckedIn will fall back to log scan
            }
        });
    }

    getAttendanceConfig(): Observable<ApiResponse<any>> {
        return this.http.get<ApiResponse<any>>(`${this.apiUrl}/config`).pipe(
            tap(res => {
                if (res.success && res.data) {
                    if (res.data.office_lat && res.data.office_lng) {
                        this.officeLocation = { lat: res.data.office_lat, lng: res.data.office_lng };
                    }
                    if (res.data.geofence_radius) {
                        this.geofenceRadius = res.data.geofence_radius;
                    }
                    if (res.data.shift_start) {
                        this.shiftStartTime = res.data.shift_start;
                    }
                }
            })
        );
    }

    updateAttendanceConfig(config: any): Observable<ApiResponse<any>> {
        return this.http.put<ApiResponse<any>>(`${this.apiUrl}/config`, config).pipe(
            tap(() => this.getAttendanceConfig().subscribe())
        );
    }

    getShiftStartTime(): string {
        return this.shiftStartTime;
    }

    getGeofenceRadius(): number {
        return this.geofenceRadius;
    }

    getOfficeLocation(): Coords {
        return this.officeLocation;
    }

    fetchAttendance(page: number = 1, limit: number = 20, date?: string, status?: string): Observable<ApiResponse<AttendanceRecord[]>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('limit', limit.toString());
        
        if (date) params = params.set('date', date);
        if (status) params = params.set('status', status);

        return this.http.get<ApiResponse<any[]>>(this.apiUrl, { params }).pipe(
            map(res => ({
                ...res,
                data: Array.isArray(res.data) ? res.data.map(d => this.mapToAttendanceRecord(d)) : []
            })),
            tap(res => {
                this.logsSignal.set(res.data);
            })
        );
    }

    getMyAttendance(page: number = 1, limit: number = 30): Observable<ApiResponse<AttendanceRecord[]>> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('limit', limit.toString());

        return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/me`, { params }).pipe(
            map(res => ({
                ...res,
                data: Array.isArray(res.data) ? res.data.map(d => this.mapToAttendanceRecord(d)) : []
            }))
        );
    }

    getAttendanceInsights(id: string): Observable<ApiResponse<AttendanceRecord>> {
        return this.http.get<ApiResponse<any>>(`${this.apiUrl}/${id}/insights`).pipe(
            map(res => {
                if (res.success && res.data && res.data.latest_record) {
                    return {
                        ...res,
                        data: this.mapToAttendanceRecord(res.data.latest_record)
                    };
                }
                return res;
            })
        );
    }

    private mapToAttendanceRecord(apiData: any): AttendanceRecord {
        return {
            id: apiData.id || apiData.attendance_id || apiData.uuid || apiData._id,
            employeeId: apiData.emp_code || apiData.employee_id || apiData.emp_id,
            employeeName: apiData.employee_name || apiData.name || apiData.full_name || 'N/A',
            date: apiData.date,
            checkIn: apiData.check_in || apiData.check_in_time || '-',
            checkOut: apiData.check_out || apiData.check_out_time || null,
            status: apiData.status,
            isWFH: apiData.is_wfh,
            isLate: apiData.is_late,
            isHalfDay: apiData.is_half_day,
            adminStatus: apiData.admin_status,
            adminRemarks: apiData.admin_remarks,
            deviceInfo: apiData.device_info,
            gpsAccuracy: apiData.gps_accuracy != null ? parseFloat(apiData.gps_accuracy) : undefined,
            checkInCoords: apiData.check_in_lat != null ? { lat: parseFloat(apiData.check_in_lat), lng: parseFloat(apiData.check_in_lng) } : undefined,
            checkOutCoords: apiData.check_out_lat != null ? { lat: parseFloat(apiData.check_out_lat), lng: parseFloat(apiData.check_out_lng) } : undefined,
            department: apiData.department_name || apiData.department,
            designation: apiData.designation_name || apiData.designation,
            address: apiData.address || apiData.location
        };
    }

    getCurrentPosition(): Promise<GeolocationPosition> {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported by your browser'));
            } else {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: true,
                    timeout: 10000, // Increased to 10s
                    maximumAge: 30000 // Allow 30s old cached position
                });
            }
        });
    }

    calculateDistance(c1: Coords, c2: Coords): number {
        const R = 6371e3; // metres
        const φ1 = c1.lat * Math.PI / 180;
        const φ2 = c2.lat * Math.PI / 180;
        const Δφ = (c2.lat - c1.lat) * Math.PI / 180;
        const Δλ = (c2.lng - c1.lng) * Math.PI / 180;

        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    }

    async checkIn(isWFH: boolean = false): Promise<string> {
        try {
            let position: any;
            try {
                position = await this.getCurrentPosition();
            } catch (error) {
                console.warn('Geolocation failed, attempting fallback...', error);
                if (!environment.production) {
                    position = {
                        coords: {
                            latitude: this.officeLocation.lat,
                            longitude: this.officeLocation.lng,
                            accuracy: 5.0
                        }
                    };
                } else {
                    throw error;
                }
            }

            const coords = { lat: position.coords.latitude, lng: position.coords.longitude };

            const payload = {
                isWfh: isWFH,
                lat: coords.lat,
                lng: coords.lng,
                deviceInfo: navigator.userAgent.substring(0, 50),
                gpsAccuracy: position.coords.accuracy
            };

            const res = await firstValueFrom(this.http.post<ApiResponse<any>>(`${this.apiUrl}/checkin`, payload));

            // Refresh logs and personal status
            this.fetchAttendance().subscribe();
            this.refreshMyTodayStatus();

            return res?.message || 'Checked in successfully';
        } catch (err: any) {
            // Geolocation errors
            if (err.code === 1) throw new Error('Location permission is blocked. Please enable it in browser settings.');
            if (err.code === 2) throw new Error('Location provider unavailable. Please check your GPS signal.');
            if (err.code === 3) throw new Error('Location request timed out. Please try again.');
            // API errors from HttpErrorResponse
            const apiMessage = err?.error?.message || err?.message || 'Check-in failed. Please try again.';
            throw new Error(apiMessage);
        }
    }

    async checkOut(): Promise<string> {
        try {
            let position: any;
            try {
                position = await this.getCurrentPosition();
            } catch (error) {
                console.warn('Geolocation failed for checkout, attempting fallback...', error);
                if (!environment.production) {
                    position = {
                        coords: {
                            latitude: this.officeLocation.lat,
                            longitude: this.officeLocation.lng
                        }
                    };
                } else {
                    position = null;
                }
            }

            const payload = {
                lat: position?.coords.latitude,
                lng: position?.coords.longitude
            };

            const res = await firstValueFrom(this.http.post<ApiResponse<any>>(`${this.apiUrl}/checkout`, payload));

            // Refresh logs and personal status
            this.fetchAttendance().subscribe();
            this.refreshMyTodayStatus();

            return res?.message || 'Checked out successfully';
        } catch (err: any) {
            // API errors from HttpErrorResponse
            const apiMessage = err?.error?.message || err?.message || 'Check-out failed. Please try again.';
            throw new Error(apiMessage);
        }
    }

    updateAdminStatus(logId: string | number, status: 'approved' | 'rejected' | 'half-day'): Observable<ApiResponse<any>> {
        return this.http.patch<ApiResponse<any>>(`${this.apiUrl}/${logId}/status`, { admin_status: status }).pipe(
            tap(() => this.fetchAttendance().subscribe())
        );
    }

    updateAdminRemarks(logId: string | number, remarks: string): Observable<ApiResponse<any>> {
        return this.http.patch<ApiResponse<any>>(`${this.apiUrl}/${logId}/remarks`, { admin_remarks: remarks }).pipe(
            tap(() => this.fetchAttendance().subscribe())
        );
    }
}
