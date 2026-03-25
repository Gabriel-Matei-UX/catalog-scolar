import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-add-student',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './add-student.html',
  styleUrl: './add-student.scss'
})
export class AddStudentComponent {
  private authService = inject(AuthService);
  private studentService = inject(StudentService);
  private router = inject(Router);

  firstName = signal('');
  lastName = signal('');
  errorMessage = signal('');
  successMessage = signal('');
  isLoading = signal(false);
  isSaved = signal(false);

  readonly currentUser = this.authService.currentUser;

  onSubmit(): void {
    const first = this.firstName().trim();
    const last = this.lastName().trim();

    if (!first || !last) {
      this.errorMessage.set('Te rugăm să completezi ambele câmpuri.');
      this.successMessage.set('');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.studentService.checkExists(first, last).subscribe({
      next: (students) => {
        if (students.length > 0) {
          this.isLoading.set(false);
          this.errorMessage.set(`Elevul "${first} ${last}" există deja în catalog.`);
          return;
        }

        this.studentService.create({ firstName: first, lastName: last }).subscribe({
          next: () => {
            this.isLoading.set(false);
            this.isSaved.set(true);
            this.successMessage.set(`Elevul "${first} ${last}" a fost adăugat cu succes!`);
            setTimeout(() => this.router.navigate(['/dashboard']), 2000);
          },
          error: () => {
            this.isLoading.set(false);
            this.errorMessage.set('A apărut o eroare la salvare. Încearcă din nou.');
          }
        });
      },
      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set('A apărut o eroare la verificare. Încearcă din nou.');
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
