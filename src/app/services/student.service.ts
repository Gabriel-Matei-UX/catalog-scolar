import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { Student } from '../models/student.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // ─── State ────────────────────────────────────────────────────────────────
  private readonly _students = signal<Student[]>([]);
  private readonly _isLoading = signal(false);

  // ─── Public Signals ────────────────────────────────────────────────────────
  readonly students = this._students.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  // ─── Reactive HTTP ─────────────────────────────────────────────────────────
  readonly allStudents = toSignal(this.getAll(), { initialValue: [] as Student[] });

  // ─── Actions ───────────────────────────────────────────────────────────────
  getAll() {
    return this.http.get<Student[]>(`${this.apiUrl}/students`);
  }

  create(student: Student) {
    return this.http.post<Student>(`${this.apiUrl}/students`, {
      ...student,
      createdAt: new Date().toISOString()
    });
  }

  checkExists(firstName: string, lastName: string) {
    return this.http.get<Student[]>(
      `${this.apiUrl}/students?firstName=${encodeURIComponent(firstName)}&lastName=${encodeURIComponent(lastName)}`
    );
  }

  refresh(): void {
    this._isLoading.set(true);
    this.getAll().subscribe({
      next: (students) => {
        this._students.set(students);
        this._isLoading.set(false);
      },
      error: () => {
        this._isLoading.set(false);
      }
    });
  }
}
