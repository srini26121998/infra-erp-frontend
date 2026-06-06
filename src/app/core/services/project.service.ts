import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment.dev';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private baseUrl = `${environment.apiBaseUrl}/projects`;

  constructor(private http: HttpClient) {}

  getProjects(status?: string, page: number = 1, limit: number = 100): Observable<any> {
    const params: any = { page, limit };
    if (status) params.status = status;
    return this.http.get<any>(this.baseUrl, { params });
  }

  getProject(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`).pipe(
      map(res => res.data)
    );
  }

  createProject(data: any): Observable<any> {
    return this.http.post<any>(this.baseUrl, data);
  }

  updateProject(id: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, data);
  }

  deleteProject(id: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}`);
  }

  addTeamMember(projectId: string, employeeId: string, role: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/${projectId}/team`, { employeeId, role });
  }
}
