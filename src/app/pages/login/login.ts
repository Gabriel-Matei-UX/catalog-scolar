import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  identifier = signal('');
  password = signal('');
  errorMessage = signal('');
  isLoading = signal(false);

  onSubmit(): void {
    if (!this.identifier() || !this.password()) {
      this.errorMessage.set('Te rugăm să completezi toate câmpurile.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService.login(this.identifier(), this.password()).subscribe({
      next: (result) => {
        this.isLoading.set(false);

        if (result.reason === 'not_found') {
          this.errorMessage.set('Utilizatorul nu există. Te rugăm să creezi un cont nou.');
          return;
        }

        if (result.reason === 'wrong_password') {
          this.errorMessage.set('Parola incorectă.');
          return;
        }

        if (result.user) {
          this.authService.setCurrentUser(result.user);

          if (result.user.role === 'admin') {
            this.router.navigate(['/dashboard']);
          } else if (result.user.role === 'parent') {
            this.router.navigate(['/parent-dashboard']);
          } else {
            this.router.navigate(['/welcome']);
          }
        }
      },
      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set('A apărut o eroare. Încearcă din nou.');
      }
    });
  }
}
