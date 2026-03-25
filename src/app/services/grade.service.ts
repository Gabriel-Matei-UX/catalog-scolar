import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { Grade } from '../models/grade.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class GradeService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // ─── State ────────────────────────────────────────────────────────────────
  private readonly _grades = signal<Grade[]>([]);
  private readonly _isLoading = signal(false);

  // ─── Public Signals ────────────────────────────────────────────────────────
  readonly grades = this._grades.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  // ─── Reactive HTTP ─────────────────────────────────────────────────────────
  readonly allGrades = toSignal(this.getAll(), { initialValue: [] as Grade[] });

  // ─── Actions ───────────────────────────────────────────────────────────────
  getAll() {
    return this.http.get<Grade[]>(`${this.apiUrl}/grades`);
  }

  getByStudentAndTeacher(studentId: string, teacherId: string) {
    return this.http.get<Grade[]>(
      `${this.apiUrl}/grades?studentId=${studentId}&teacherId=${teacherId}`
    );
  }

  getByStudent(studentId: string) {
    return this.http.get<Grade[]>(
      `${this.apiUrl}/grades?studentId=${studentId}`
    );
  }

  create(grade: Grade) {
    return this.http.post<Grade>(`${this.apiUrl}/grades`, {
      ...grade,
      createdAt: new Date().toISOString()
    });
  }

  createWithId(id: string, grade: Grade) {
    return this.http.put<Grade>(`${this.apiUrl}/grades/${id}`, {
      ...grade,
      createdAt: new Date().toISOString()
    });
  }

  update(id: number, grade: Grade) {
    return this.http.put<Grade>(`${this.apiUrl}/grades/${id}`, grade);
  }

  delete(id: number) {
    return this.http.delete<void>(`${this.apiUrl}/grades/${id}`);
  }

  refresh(): void {
    this._isLoading.set(true);
    this.getAll().subscribe({
      next: (grades) => {
        this._grades.set(grades);
        this._isLoading.set(false);
      },
      error: () => {
        this._isLoading.set(false);
      }
    });
  }
}
