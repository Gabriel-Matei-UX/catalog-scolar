import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { SubjectService } from '../../services/subject.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-add-subject',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './add-subject.html',
  styleUrl: './add-subject.scss'
})
export class AddSubjectComponent {
  private authService = inject(AuthService);
  private subjectService = inject(SubjectService);
  private router = inject(Router);

  subjectName = signal('');
  errorMessage = signal('');
  successMessage = signal('');
  isLoading = signal(false);
  isSaved = signal(false);

  readonly currentUser = this.authService.currentUser;

  onSubmit(): void {
    const name = this.subjectName().trim();

    if (!name) {
      this.errorMessage.set('Te rugăm să introduci numele materiei.');
      this.successMessage.set('');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.subjectService.checkExists(name).subscribe({
      next: (subjects) => {
        if (subjects.length > 0) {
          this.isLoading.set(false);
          this.errorMessage.set(`Materia "${name}" există deja în catalog.`);
          return;
        }

        this.subjectService.create({ name }).subscribe({
          next: () => {
            this.isLoading.set(false);
            this.isSaved.set(true);
            this.successMessage.set(`Materia "${name}" a fost adăugată cu succes!`);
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
