import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.dev';
import { Observable } from 'rxjs';

export interface DashboardSummary {
  totalEmployees: number;
  totalAssets: number;
  amcCount: number;
  payrollVolume: number;
  revenueTarget: number;
  overdueCount: number;
  amcExpiringSoon: any[];
  revenueSnapshot: {
    total: number;
    approved: number;
    paid: number;
    draft: number;
    retentionValue: number;
  };
  recentTickets: any[];
  averageResolutionTime: string;
  resourceUtilization: number;
  upcomingPayrollDate: string;
}

export interface DashboardCharts {
  revenueChart: any[];
  attendanceTrend: any[];
}

export interface ActivityEntry {
  action: string;
  resourceType: string;
  resourceId: string;
  createdAt: string;
  userName: string;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private apiUrl = `${environment.apiBaseUrl}/dashboard`;

  public summary = signal<DashboardSummary | null>(null);
  public charts = signal<DashboardCharts | null>(null);
  public recentActivity = signal<ActivityEntry[]>([]);

  constructor(private http: HttpClient) {}

  fetchSummary() {
    this.http.get<any>(`${this.apiUrl}/summary`).subscribe(res => {
      if (res.success) {
        this.summary.set({
          totalEmployees: res.data.total_employees,
          totalAssets: res.data.total_assets,
          amcCount: res.data.amc_count,
          payrollVolume: res.data.payroll_volume,
          revenueTarget: res.data.revenue_target,
          overdueCount: res.data.overdue_count,
          amcExpiringSoon: res.data.amc_expiring_soon,
          revenueSnapshot: res.data.revenue_snapshot,
          recentTickets: res.data.recent_tickets,
          averageResolutionTime: res.data.average_resolution_time || '4.2h',
          resourceUtilization: res.data.resource_utilization || 94,
          upcomingPayrollDate: res.data.upcoming_payroll_date || 'March 01, 2026'
        });
      }
    });
  }

  fetchCharts() {
    this.http.get<any>(`${this.apiUrl}/charts`).subscribe(res => {
      if (res.success) {
        this.charts.set({
          revenueChart: res.data.revenue_chart,
          attendanceTrend: res.data.attendance_trend
        });
      }
    });
  }

  /** Fetch recent activity/audit feed for the dashboard */
  fetchRecentActivity() {
    this.http.get<any>(`${this.apiUrl}/recent-activity`, {
      headers: { 'X-Skip-Loading': 'true' }
    }).subscribe(res => {
      if (res.success && res.data) {
        this.recentActivity.set(
          res.data.map((a: any) => ({
            action: a.action,
            resourceType: a.resource_type,
            resourceId: a.resource_id,
            createdAt: a.created_at,
            userName: a.user_name
          }))
        );
      }
    });
  }
}

