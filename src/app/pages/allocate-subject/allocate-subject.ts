import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { AllocationService } from '../../services/allocation.service';
import { SubjectService } from '../../services/subject.service';
import { environment } from '../../../environments/environment';

interface User {
  id: string;
  nickname: string;
  role: string;
}

@Component({
  selector: 'app-allocate-subject',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './allocate-subject.html',
  styleUrl: './allocate-subject.scss'
})
export class AllocateSubjectComponent implements OnInit {
  private apiUrl = environment.apiUrl;
  private authService = inject(AuthService);
  private allocationService = inject(AllocationService);
  private subjectService = inject(SubjectService);
  private http = inject(HttpClient);
  private router = inject(Router);

  users = signal<User[]>([]);
  subjects = signal<{ id: string; name: string }[]>([]);
  allocations = this.allocationService.allAllocations;

  selectedUserId = signal('');
  selectedSubjectId = signal('');
  existingAllocation = signal<{ id: number; userId: string; subjectId: string } | null>(null);

  errorMessage = signal('');
  successMessage = signal('');

  readonly currentUser = this.authService.currentUser;

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    this.http.get<User[]>(`${this.apiUrl}/users?role=teacher`).subscribe({
      next: (users) => this.users.set(users)
    });

    this.subjects.set(
      this.subjectService.allSubjects().map((s: any) => ({
        id: String(s.id),
        name: s.name
      }))
    );
  }

  onUserChange(): void {
    this.selectedSubjectId.set('');
    this.existingAllocation.set(null);

    const userId = this.selectedUserId();
    if (!userId) return;

    const existing = this.allocations().find(a => a.userId === userId);
    if (existing) {
      this.selectedSubjectId.set(String(existing.subjectId));
      this.existingAllocation.set(existing as any);
    }
  }

  onApply(): void {
    if (!this.selectedUserId() || !this.selectedSubjectId()) {
      this.errorMessage.set('Te rugăm să selectezi un utilizator și o materie.');
      this.successMessage.set('');
      return;
    }

    const existing = this.existingAllocation();

    if (existing) {
      this.allocationService.update(existing.id, {
        userId: this.selectedUserId(),
        subjectId: this.selectedSubjectId()
      }).subscribe({
        next: () => {
          const user = this.users().find(u => u.id === this.selectedUserId());
          const subject = this.subjects().find(s => s.id === this.selectedSubjectId());
          this.successMessage.set(`${user?.nickname} a fost realocat pe materia ${subject?.name}!`);
          this.errorMessage.set('');
          this.allocationService.refresh();
        },
        error: () => {
          this.errorMessage.set('A apărut o eroare. Încearcă din nou.');
          this.successMessage.set('');
        }
      });
      return;
    }

    this.allocationService.create({
      userId: this.selectedUserId(),
      subjectId: this.selectedSubjectId()
    }).subscribe({
      next: () => {
        const user = this.users().find(u => u.id === this.selectedUserId());
        const subject = this.subjects().find(s => s.id === this.selectedSubjectId());
        this.successMessage.set(`${user?.nickname} a fost alocat pe materia ${subject?.name}!`);
        this.errorMessage.set('');
        this.allocationService.refresh();
      },
      error: () => {
        this.errorMessage.set('A apărut o eroare. Încearcă din nou.');
        this.successMessage.set('');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  toggleSidebar(): void {
    document.body.classList.toggle('sidebar-close');
  }
}
