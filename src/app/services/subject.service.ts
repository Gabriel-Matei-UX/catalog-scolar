import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { Subject } from '../models/subject.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SubjectService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // ─── State ────────────────────────────────────────────────────────────────
  private readonly _subjects = signal<Subject[]>([]);
  private readonly _isLoading = signal(false);

  // ─── Public Signals ────────────────────────────────────────────────────────
  readonly subjects = this._subjects.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  // ─── Reactive HTTP ─────────────────────────────────────────────────────────
  readonly allSubjects = toSignal(this.getAll(), { initialValue: [] as Subject[] });

  // ─── Actions ───────────────────────────────────────────────────────────────
  getAll() {
    return this.http.get<Subject[]>(`${this.apiUrl}/subjects`);
  }

  getByName(name: string) {
    return this.http.get<Subject[]>(`${this.apiUrl}/subjects?name=${encodeURIComponent(name)}`);
  }

  create(subject: Subject) {
    return this.http.post<Subject>(`${this.apiUrl}/subjects`, {
      ...subject,
      createdAt: new Date().toISOString()
    });
  }

  checkExists(name: string) {
    return this.http.get<Subject[]>(`${this.apiUrl}/subjects?name=${encodeURIComponent(name)}`);
  }

  refresh(): void {
    this._isLoading.set(true);
    this.getAll().subscribe({
      next: (subjects) => {
        this._subjects.set(subjects);
        this._isLoading.set(false);
      },
      error: () => {
        this._isLoading.set(false);
      }
    });
  }
}
