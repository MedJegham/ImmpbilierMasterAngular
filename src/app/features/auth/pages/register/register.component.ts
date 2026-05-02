import { Component, signal } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
  standalone: false
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = signal(false);
  error = signal<string | null>(null);
  hidePassword = signal(true);
  hideConfirmPassword = signal(true);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator = (form: AbstractControl): ValidationErrors | null => {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;

    if (!password || !confirmPassword) {
      return null;
    }

    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.loading.set(true);
      this.error.set(null);

      const { email, password } = this.registerForm.value;

      this.authService.register(email, password).subscribe({
        next: () => {
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          console.error('Register error:', err);
          this.error.set(this.authService.getAuthErrorMessage(err, 'register'));
          this.loading.set(false);
        }
      });
    } else {
      this.registerForm.markAllAsTouched();
    }
  }

  togglePasswordVisibility(): void {
    this.hidePassword.set(!this.hidePassword());
  }

  toggleConfirmPasswordVisibility(): void {
    this.hideConfirmPassword.set(!this.hideConfirmPassword());
  }

  getErrorMessage(fieldName: string): string {
    const control = this.registerForm.get(fieldName);
    const hasPasswordMismatch =
      fieldName === 'confirmPassword' &&
      control?.touched &&
      !!this.registerForm.errors?.['passwordMismatch'];

    if (!control || (!control.errors && !hasPasswordMismatch) || !control.touched) {
      return '';
    }

    const errors = control.errors ?? {};

    if (hasPasswordMismatch) {
      return 'Les mots de passe ne correspondent pas';
    }

    if (errors['required']) {
      return 'Ce champ est requis';
    }

    if (errors['email']) {
      return 'Email invalide';
    }

    if (errors['minlength']) {
      return 'Minimum 6 caractères';
    }

    return 'Valeur invalide';
  }

  hasError(fieldName: string): boolean {
    const control = this.registerForm.get(fieldName);
    const hasPasswordMismatch =
      fieldName === 'confirmPassword' &&
      control?.touched &&
      !!this.registerForm.errors?.['passwordMismatch'];

    return !!(control && control.touched && (control.invalid || hasPasswordMismatch));
  }
}
