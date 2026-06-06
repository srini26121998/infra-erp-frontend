import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment.dev';

@Injectable({
  providedIn: 'root'
})
export class OrganizationService {
  private baseUrl = `${environment.apiBaseUrl}/org`;

  constructor(private http: HttpClient) {}

  // Departments
  getDepartments(): Observable<any[]> {
    return this.http.get<any>(`${this.baseUrl}/departments`).pipe(
      map(res => res.data)
    );
  }

  createDepartment(data: any): Observable<any> {
    // Map frontend fields to backend
    const payload = {
      name: data.name,
      code: data.code,
      headEmployeeId: data.headEmployeeId || null,
      parentDepartmentId: data.parentDepartmentId || null,
      status: data.status || 'Active'
    };
    return this.http.post<any>(`${this.baseUrl}/departments`, payload);
  }

  updateDepartment(id: string, data: any): Observable<any> {
    const payload = {
      name: data.name,
      code: data.code,
      headEmployeeId: data.headEmployeeId || null,
      parentDepartmentId: data.parentDepartmentId || null,
      status: data.status
    };
    return this.http.put<any>(`${this.baseUrl}/departments/${id}`, payload);
  }

  deleteDepartment(id: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/departments/${id}`);
  }

  // Designations
  getDesignations(): Observable<any[]> {
    return this.http.get<any>(`${this.baseUrl}/designations`).pipe(
      map(res => res.data)
    );
  }

  createDesignation(data: any): Observable<any> {
    const payload = {
      name: data.name || data.title,
      grade: data.grade,
      departmentId: data.departmentId || null,
      status: data.status || 'Active'
    };
    return this.http.post<any>(`${this.baseUrl}/designations`, payload);
  }

  updateDesignation(id: string, data: any): Observable<any> {
    const payload = {
      name: data.name || data.title,
      grade: data.grade,
      departmentId: data.departmentId || null,
      status: data.status
    };
    return this.http.put<any>(`${this.baseUrl}/designations/${id}`, payload);
  }

  deleteDesignation(id: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/designations/${id}`);
  }
}
