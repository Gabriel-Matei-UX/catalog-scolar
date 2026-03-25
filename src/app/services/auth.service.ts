import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { User } from '../models/user.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // ─── State ────────────────────────────────────────────────────────────────
  private readonly _currentUser = signal<User | null>(this.loadFromStorage());

  // ─── Public Signals ───────────────────────────────────────────────────────
  readonly currentUser = this._currentUser.asReadonly();

  readonly isLoggedIn = computed(() => this._currentUser() !== null);
  readonly isAdmin = computed(() => this._currentUser()?.role === 'admin');
  readonly isTeacher = computed(() => this._currentUser()?.role === 'teacher');
  readonly isParent = computed(() => this._currentUser()?.role === 'parent');

  // ─── Private helpers ──────────────────────────────────────────────────────
  private loadFromStorage(): User | null {
    const saved = localStorage.getItem('currentUser');
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch {
      localStorage.removeItem('currentUser');
      return null;
    }
  }

  // ─── Actions ───────────────────────────────────────────────────────────────
  login(identifier: string, password: string) {
    return this.http.get<User[]>(`${this.apiUrl}/users`).pipe(
      map(users => {
        const user = users.find(u => u.email === identifier || u.nickname === identifier);

        if (!user) {
          console.log('not found');
          return { user: null as User | null, reason: 'not_found' as const };
        }

        if (user.password !== password) {
          console.log('parola incorecta');
          return { user: null as User | null, reason: 'wrong_password' as const };
        }

        return { user, reason: null as null };
      })
    );
  }

  checkUserExists(email: string, nickname: string) {
    return this.http.get<User[]>(
      `${this.apiUrl}/users?email=${encodeURIComponent(email)}&nickname=${encodeURIComponent(nickname)}`
    );
  }

  register(email: string, nickname: string, password: string) {
    const newUser: User = {
      id: Date.now(),
      email,
      nickname,
      password,
      role: 'teacher'
    };
    return this.http.post<User>(`${this.apiUrl}/users`, newUser);
  }

  setCurrentUser(user: User): void {
    this._currentUser.set(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  logout(): void {
    this._currentUser.set(null);
    localStorage.removeItem('currentUser');
  }
}
