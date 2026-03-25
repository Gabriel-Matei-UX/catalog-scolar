import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { StudentService } from '../../services/student.service';
import { environment } from '../../../environments/environment';

interface StudentOption {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
}

@Component({
  selector: 'app-add-user',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './add-user.html',
  styleUrl: './add-user.scss'
})
export class AddUserComponent implements OnInit {
  private apiUrl = environment.apiUrl;
  private authService = inject(AuthService);
  private studentService = inject(StudentService);
  private http = inject(HttpClient);
  private router = inject(Router);

  email = signal('');
  nickname = signal('');
  password = signal('');
  confirmPassword = signal('');
  selectedStudentId = signal('');

  students = signal<StudentOption[]>([]);

  errorMessage = signal('');
  successMessage = signal('');
  isLoading = signal(false);

  readonly currentUser = this.authService.currentUser;

  ngOnInit(): void {
    this.students.set(
      this.studentService.allStudents().map(s => ({
        id: String(s.id),
        firstName: s.firstName,
        lastName: s.lastName,
        displayName: `${s.firstName} ${s.lastName}`
      }))
    );
  }

  toggleSidebar(): void {
    document.body.classList.toggle('sidebar-close');
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  onSubmit(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (!this.email() || !this.nickname() || !this.password() || !this.confirmPassword()) {
      this.errorMessage.set('Toate câmpurile sunt obligatorii.');
      return;
    }

    if (this.password() !== this.confirmPassword()) {
      this.errorMessage.set('Parolele nu se potrivesc.');
      return;
    }

    if (!this.selectedStudentId()) {
      this.errorMessage.set('Trebuie să selectezi un elev.');
      return;
    }

    this.isLoading.set(true);

    this.authService.checkUserExists(this.email(), this.nickname()).subscribe({
      next: (existingUsers) => {
        if (existingUsers.length > 0) {
          this.isLoading.set(false);
          this.errorMessage.set('Există deja un utilizator cu acest email sau nickname.');
          return;
        }

        const newUser = {
          id: Date.now(),
          email: this.email(),
          nickname: this.nickname(),
          password: this.password(),
          role: 'parent',
          linkedStudentId: this.selectedStudentId()
        };

        this.http.post(`${this.apiUrl}/users`, newUser).subscribe({
          next: () => {
            this.isLoading.set(false);
            this.successMessage.set('Utilizatorul a fost adăugat cu succes!');
            this.email.set('');
            this.nickname.set('');
            this.password.set('');
            this.confirmPassword.set('');
            this.selectedStudentId.set('');
          },
          error: () => {
            this.isLoading.set(false);
            this.errorMessage.set('A apărut o eroare. Te rugăm să încerci din nou.');
          }
        });
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
