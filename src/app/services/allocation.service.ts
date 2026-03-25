import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { Allocation } from '../models/allocation.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AllocationService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // ─── State ────────────────────────────────────────────────────────────────
  private readonly _allocations = signal<Allocation[]>([]);
  private readonly _isLoading = signal(false);

  // ─── Public Signals ────────────────────────────────────────────────────────
  readonly allocations = this._allocations.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  // ─── Reactive HTTP ─────────────────────────────────────────────────────────
  readonly allAllocations = toSignal(this.getAll(), { initialValue: [] as Allocation[] });

  // ─── Actions ───────────────────────────────────────────────────────────────
  getAll() {
    return this.http.get<Allocation[]>(`${this.apiUrl}/allocations`);
  }

  getByUserId(userId: string) {
    return this.http.get<Allocation[]>(`${this.apiUrl}/allocations?userId=${userId}`);
  }

  getBySubjectId(subjectId: string) {
    return this.http.get<Allocation[]>(`${this.apiUrl}/allocations?subjectId=${subjectId}`);
  }

  create(allocation: Allocation) {
    return this.http.post<Allocation>(`${this.apiUrl}/allocations`, {
      ...allocation,
      allocatedAt: new Date().toISOString()
    });
  }

  update(id: number, allocation: Allocation) {
    return this.http.put<Allocation>(`${this.apiUrl}/allocations/${id}`, allocation);
  }

  delete(id: number) {
    return this.http.delete<void>(`${this.apiUrl}/allocations/${id}`);
  }

  refresh(): void {
    this._isLoading.set(true);
    this.getAll().subscribe({
      next: (allocations) => {
        this._allocations.set(allocations);
        this._isLoading.set(false);
      },
      error: () => {
        this._isLoading.set(false);
      }
    });
  }
}
