import { Injectable, signal, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.dev';

export interface TrackingStats {
  punchInTime: string;
  punchOutTime: string;
  totalHours: string;
  gpsTravelKm: string;
  odometerKm: string;
  visitTravelKm: string;
}

export interface TrackingLocationInfo {
  address: string;
  timestamp: string;
  battery: string;
  deviceBrand: string;
  deviceModel: string;
}

export interface TimelineEvent {
  type: 'punch-in' | 'halt' | 'travel' | 'punch-out';
  time: string;
  endTime?: string;
  duration?: string;
  title: string;
  address?: string;
  battery?: string;
  icon?: string;
  color?: string;
  number?: number;
}

@Injectable({
  providedIn: 'root'
})
export class TrackingService {
  private apiUrl = `${environment.apiBaseUrl}/tracking`;

  constructor(private http: HttpClient) {}

  getLiveTrackingData(): Observable<{
    stats: TrackingStats,
    locationInfo: TrackingLocationInfo,
    timeline: TimelineEvent[]
  }> {
    return this.http.get<any>(`${this.apiUrl}/live`).pipe(
      map(response => {
        const data = response.data;
        return {
          stats: {
            punchInTime: data.stats.check_in_time,
            punchOutTime: data.stats.check_out_time,
            totalHours: data.stats.total_hours,
            gpsTravelKm: data.stats.gps_travel_km,
            odometerKm: data.stats.odometer_km,
            visitTravelKm: data.stats.visit_travel_km
          },
          locationInfo: {
            address: data.location_info.address,
            timestamp: data.location_info.timestamp,
            battery: data.location_info.battery,
            deviceBrand: data.location_info.device_brand,
            deviceModel: data.location_info.device_model
          },
          timeline: data.timeline // timeline is an array of objects, mostly matching types already
        };
      })
    );
  }
}
