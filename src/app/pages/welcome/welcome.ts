import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { GradeService } from '../../services/grade.service';
import { AllocationService } from '../../services/allocation.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface StudentWithGrade {
  id: string;
  firstName: string;
  lastName: string;
  selectedGrade: string;
  existingGrades: {
    id: string;
    grade: string;
    createdAt: string;
  }[];
}

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './welcome.html',
  styleUrl: './welcome.scss'
})
export class WelcomeComponent implements OnInit {
  private authService = inject(AuthService);
  private gradeService = inject(GradeService);
  private allocationService = inject(AllocationService);
  private http = inject(HttpClient);
  private router = inject(Router);

  private apiUrl = environment.apiUrl;

  currentUser = this.authService.currentUser;
  isLoading = signal(true);
  subjectName = signal('');
  showConfirmDialog = signal(false);
  pendingGrade = signal('');
  pendingStudentId = signal('');

  // ─── Local state ───────────────────────────────────────────────────────────
  private allStudents = signal<{ id: string; firstName: string; lastName: string }[]>([]);
  private allGrades = signal<any[]>([]);

  // ─── Current user's allocation ──────────────────────────────────────────────
  private currentAllocation = computed(() => {
    const uid = String(this.currentUser()?.id);
    if (!uid) return null;
    return this.allocationService.allAllocations().find(a => a.userId === uid) ?? null;
  });

  currentSubjectId = computed(() => this.currentAllocation()?.subjectId ?? '');

  // ─── Derived: students with their existing grades ───────────────────────────
  students = computed<StudentWithGrade[]>(() => {
    const subjectId = this.currentSubjectId();
    const uid = String(this.currentUser()?.id);
    if (!subjectId || !uid) return [];

    const allStudents = this.allStudents();
    const allGrades = this.allGrades();

    const teacherGrades = allGrades.filter(
      g => g.teacherId === uid && g.subjectId === subjectId
    );

    return allStudents
      .map(student => {
        const studentGrades = teacherGrades
          .filter(g => g.studentId === student.id)
          .map(g => ({
            id: String(g.id),
            grade: g.grade,
            createdAt: g.createdAt || ''
          }));

        return {
          id: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
          selectedGrade: '',
          existingGrades: studentGrades
        };
      })
      .sort((a, b) => a.firstName.localeCompare(b.firstName));
  });

  constructor() {
    const user = this.authService.currentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadData();
  }

  ngOnInit(): void {}

  private loadData(): void {
    this.isLoading.set(true);

    // Load students
    this.http.get<any[]>(`${this.apiUrl}/students`).subscribe({
      next: (students) => {
        this.allStudents.set(students.map(s => ({
          id: String(s.id),
          firstName: s.firstName,
          lastName: s.lastName
        })));

        const allocation = this.currentAllocation();
        if (allocation) {
          this.http.get<any>(`${this.apiUrl}/subjects/${allocation.subjectId}`).subscribe({
            next: (subject) => {
              this.subjectName.set(subject.name);
              this.isLoading.set(false);
            },
            error: () => {
              this.subjectName.set('Nicio materie alocată');
              this.isLoading.set(false);
            }
          });
        } else {
          this.subjectName.set('Nicio materie alocată');
          this.isLoading.set(false);
        }
      },
      error: () => {
        this.isLoading.set(false);
      }
    });

    // Load all grades
    this.gradeService.getAll().subscribe({
      next: (grades) => {
        this.allGrades.set(grades);
      }
    });
  }

  onGradeChange(studentId: string, grade: string): void {
    if (!grade) return;
    this.pendingStudentId.set(studentId);
    this.pendingGrade.set(grade);
    this.showConfirmDialog.set(true);
  }

  confirmSave(): void {
    const studentId = this.pendingStudentId();
    const grade = this.pendingGrade();
    const subjectId = this.currentSubjectId();
    const uid = String(this.currentUser()?.id);

    if (!studentId || !grade || !subjectId || !uid) return;

    this.gradeService.create({
      studentId,
      subjectId,
      teacherId: uid,
      grade: grade as any
    }).subscribe({
      next: (savedGrade) => {
        // Add the new grade to local state immediately
        const newGrade = {
          id: savedGrade.id ?? Date.now(),
          studentId,
          subjectId,
          teacherId: uid,
          grade,
          createdAt: new Date().toISOString()
        };
        this.allGrades.update(current => [...current, newGrade]);
        this.closeDialog();
      }
    });
  }

  closeDialog(): void {
    this.showConfirmDialog.set(false);
    this.pendingGrade.set('');
    this.pendingStudentId.set('');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
