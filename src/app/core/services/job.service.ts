import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment.dev';

@Injectable({
  providedIn: 'root'
})
export class JobService {
  private baseUrl = `${environment.apiBaseUrl}/jobs`;

  constructor(private http: HttpClient) {}

  getJobs(filters: any = {}): Observable<any> {
    let params = new HttpParams();
    if (filters.status) params = params.set('status', filters.status);
    if (filters.page) params = params.set('page', filters.page.toString());
    if (filters.limit) params = params.set('limit', filters.limit.toString());

    return this.http.get<any>(this.baseUrl, { params }).pipe(
      map(res => ({
        data: res.data,
        total: res.meta.total,
        page: res.meta.page,
        limit: res.meta.limit
      }))
    );
  }

  getJob(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`).pipe(
      map(res => res.data)
    );
  }

  createJob(jobData: any): Observable<any> {
    const payload = this.mapToBackend(jobData);
    return this.http.post<any>(this.baseUrl, payload);
  }

  updateJob(id: string, jobData: any): Observable<any> {
    const payload = this.mapToBackend(jobData);
    return this.http.put<any>(`${this.baseUrl}/${id}`, payload);
  }

  patchStatus(id: string, status: string): Observable<any> {
    return this.http.patch<any>(`${this.baseUrl}/${id}/status`, { status });
  }

  deleteJob(id: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}`);
  }

  private mapToBackend(data: any) {
    return {
      title: data.title,
      departmentId: data.departmentId,
      designationId: data.designationId,
      openings: data.openings || 1,
      jobType: data.type || data.jobType,
      location: data.location,
      description: data.description,
      requirements: data.requirements,
      salaryRange: data.salaryRange,
      deadline: data.deadline,
      status: data.status || 'Open'
    };
  }
}
