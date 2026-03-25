import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { GradeService } from '../../services/grade.service';
import { SubjectService } from '../../services/subject.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface SubjectWithGrades {
  subjectId: string;
  subjectName: string;
  grades: {
    id: string;
    grade: string;
    createdAt: string;
    teacherName: string;
  }[];
}

@Component({
  selector: 'app-parent-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './parent-dashboard.html',
  styleUrl: './parent-dashboard.scss'
})
export class ParentDashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private gradeService = inject(GradeService);
  private subjectService = inject(SubjectService);
  private http = inject(HttpClient);
  private router = inject(Router);

  private apiUrl = environment.apiUrl;

  currentUser = this.authService.currentUser;
  isLoading = signal(true);
  studentName = signal('');

  // ─── Derived state ─────────────────────────────────────────────────────────
  private linkedStudentId = computed(() => this.currentUser()?.linkedStudentId ?? '');

  subjectsWithGrades = computed<SubjectWithGrades[]>(() => {
    const studentId = this.linkedStudentId();
    if (!studentId) return [];

    const grades = this.gradeService.allGrades();
    const subjects = this.subjectService.allSubjects();

    const subjectMap = new Map<string, SubjectWithGrades>();

    subjects.forEach(subject => {
      subjectMap.set(String(subject.id), {
        subjectId: String(subject.id),
        subjectName: subject.name,
        grades: []
      });
    });

    grades
      .filter(g => g.studentId === studentId)
      .forEach(grade => {
        const subjectData = subjectMap.get(String(grade.subjectId));
        if (subjectData) {
          subjectData.grades.push({
            id: String(grade.id),
            grade: grade.grade,
            createdAt: grade.createdAt || '',
            teacherName: ''
          });
        }
      });

    return Array.from(subjectMap.values())
      .sort((a, b) => a.subjectName.localeCompare(b.subjectName));
  });

  constructor() {
    const user = this.authService.currentUser();
    if (!user || user.role !== 'parent') {
      this.router.navigate(['/login']);
      return;
    }

    const lid = user.linkedStudentId;
    if (lid) {
      this.loadStudentName(lid);
    } else {
      this.isLoading.set(false);
    }
  }

  ngOnInit(): void {}

  private loadStudentName(studentId: string): void {
    this.http.get<any>(`${this.apiUrl}/students/${studentId}`).subscribe({
      next: (student) => {
        this.studentName.set(`${student.firstName} ${student.lastName}`);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  getSubjectClass(subjectName: string): string {
    return subjectName.toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/ă/g, 'a')
      .replace(/â/g, 'a')
      .replace(/ș/g, 's')
      .replace(/ț/g, 't')
      .replace(/î/g, 'i');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
