import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = signal('');
  nickname = signal('');
  password = signal('');
  confirmPassword = signal('');
  errorMessage = signal('');
  successMessage = signal('');
  isLoading = signal(false);
  isRegistered = signal(false);

  onSubmit(): void {
    this.errorMessage.set('');

    if (!this.email() || !this.nickname() || !this.password() || !this.confirmPassword()) {
      this.errorMessage.set('Te rugăm să completezi toate câmpurile.');
      return;
    }

    if (this.password() !== this.confirmPassword()) {
      this.errorMessage.set('Parolele nu se potrivesc.');
      return;
    }

    if (this.password().length < 4) {
      this.errorMessage.set('Parola trebuie să aibă minim 4 caractere.');
      return;
    }

    this.isLoading.set(true);

    this.authService.checkUserExists(this.email(), this.nickname()).subscribe({
      next: (users) => {
        if (users.length > 0) {
          this.isLoading.set(false);
          this.errorMessage.set('Există deja un cont cu acest email sau nickname.');
          return;
        }

        this.authService.register(this.email(), this.nickname(), this.password()).subscribe({
          next: () => {
            this.isLoading.set(false);
            this.isRegistered.set(true);
            this.successMessage.set('Cont creat cu succes! Vei fi redirectat la login...');
            setTimeout(() => this.router.navigate(['/login']), 4000);
          },
          error: () => {
            this.isLoading.set(false);
            this.errorMessage.set('A apărut o eroare. Încearcă din nou.');
          }
        });
      },
      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set('A apărut o eroare. Încearcă din nou.');
      }
    });
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
