import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule],
  template: `
    <section class="section bg-grey">
      <div class="container" style="max-width:460px;">
        <div class="card card__body" style="padding:36px;">
          <div class="eyebrow">Account Portal</div>
          <h1 style="font-size:26px;margin-bottom:18px;">
            @if (mode() === 'login') { Sign In }
            @else if (mode() === 'register') { {{ requestSubAdmin() ? 'Request Sub-Admin Access' : 'Create Customer Account' }} }
            @else if (mode() === 'forgot') { Forgot Password }
            @else { Reset Password }
          </h1>

          @if (error()) { <div class="alert alert--error">{{ error() }}</div> }
          @if (success()) { <div class="alert alert--success">{{ success() }}</div> }

          <!-- LOGIN / REGISTER -->
          @if (mode() === 'login' || mode() === 'register') {
            <form [formGroup]="form" (ngSubmit)="submit()">
              @if (mode() === 'register') {
                <div class="form-field" style="margin-bottom:12px;">
                  <label class="form-label">Full Name *</label>
                  <input class="form-input" formControlName="name">
                </div>
                <div class="form-field" style="margin-bottom:12px;">
                  <label class="form-label">Company / Department</label>
                  <input class="form-input" formControlName="companyName">
                </div>
                <div class="form-field" style="margin-bottom:12px;">
                  <label class="form-label">Phone / WhatsApp</label>
                  <input class="form-input" formControlName="phone">
                </div>
              }
              <div class="form-field" style="margin-bottom:12px;">
                <label class="form-label">Email *</label>
                <input class="form-input" type="email" formControlName="email">
              </div>
              <div class="form-field" style="margin-bottom:10px;">
                <label class="form-label">Password *</label>
                <input class="form-input" type="password" formControlName="password">
              </div>

              @if (mode() === 'login') {
                <div style="text-align:right;margin-bottom:16px;">
                  <button type="button" (click)="switchMode('forgot')" style="background:transparent;border:0;color:var(--emerald);font-size:13px;font-weight:600;cursor:pointer;">
                    Forgot password?
                  </button>
                </div>
              }

              @if (mode() === 'register') {
                <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--muted);margin-bottom:16px;cursor:pointer;">
                  <input type="checkbox" [checked]="requestSubAdmin()" (change)="requestSubAdmin.set($any($event.target).checked)">
                  Request Sub-Admin access (requires approval from Primary Admin)
                </label>
              }

              <button type="submit" class="btn btn--primary btn--lg btn--block" [disabled]="loading()">
                {{ loading() ? 'Please wait...' : (mode() === 'register' ? (requestSubAdmin() ? 'Submit for Approval' : 'Create Account') : 'Sign In') }}
              </button>
            </form>

            <p style="text-align:center;margin-top:16px;font-size:14px;color:var(--muted);">
              <button type="button" (click)="switchMode(mode() === 'login' ? 'register' : 'login')" style="background:transparent;border:0;color:var(--emerald);font-weight:700;cursor:pointer;">
                {{ mode() === 'register' ? 'Already have an account? Sign In' : 'Need an account? Register' }}
              </button>
            </p>
          }

          <!-- FORGOT PASSWORD (STEP 1) -->
          @if (mode() === 'forgot') {
            <form (ngSubmit)="submitForgot()">
              <div class="form-field" style="margin-bottom:18px;">
                <label class="form-label">Registered Email *</label>
                <input class="form-input" type="email" [(ngModel)]="resetEmail" name="resetEmail" required placeholder="you@company.com">
              </div>
              <button type="submit" class="btn btn--primary btn--lg btn--block" [disabled]="loading() || !resetEmail">
                {{ loading() ? 'Sending...' : 'Send Reset Code' }}
              </button>
            </form>
            <div style="display:flex;justify-content:space-between;margin-top:16px;font-size:13.5px;">
              <button type="button" (click)="switchMode('login')" style="background:transparent;border:0;color:var(--muted);font-weight:600;cursor:pointer;">&larr; Back to Sign In</button>
              <button type="button" (click)="switchMode('reset')" style="background:transparent;border:0;color:var(--emerald);font-weight:700;cursor:pointer;">Have a code? Reset &rarr;</button>
            </div>
          }

          <!-- RESET PASSWORD (STEP 2) -->
          @if (mode() === 'reset') {
            <p style="font-size:14px;color:var(--muted);margin-bottom:16px;">
              Enter your registered email, the 6-digit reset code, and your new password (minimum 8 characters).
            </p>
            <form (ngSubmit)="submitReset()">
              <div class="form-field" style="margin-bottom:12px;">
                <label class="form-label">Registered Email *</label>
                <input class="form-input" type="email" [(ngModel)]="resetEmail" name="email2" required>
              </div>
              <div class="form-field" style="margin-bottom:12px;">
                <label class="form-label">6-Digit Reset Code *</label>
                <input class="form-input" type="text" [(ngModel)]="resetCode" name="resetCode" required placeholder="e.g., 482910">
              </div>
              <div class="form-field" style="margin-bottom:18px;">
                <label class="form-label">New Password * (min 8 chars)</label>
                <input class="form-input" type="password" [(ngModel)]="newPassword" name="newPassword" required minlength="8">
              </div>
              <button type="submit" class="btn btn--primary btn--lg btn--block" [disabled]="loading() || !resetEmail || !resetCode || newPassword.length < 8">
                {{ loading() ? 'Resetting...' : 'Reset Password' }}
              </button>
            </form>
            <p style="text-align:center;margin-top:16px;font-size:13.5px;">
              <button type="button" (click)="switchMode('login')" style="background:transparent;border:0;color:var(--muted);font-weight:600;cursor:pointer;">&larr; Back to Sign In</button>
            </p>
          }
        </div>
      </div>
    </section>
  `,
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  mode = signal<AuthMode>('login');
  requestSubAdmin = signal(false);
  loading = signal(false);
  error = signal('');
  success = signal('');

  resetEmail = '';
  resetCode = '';
  newPassword = '';

  form = this.fb.group({
    name: [''],
    companyName: [''],
    phone: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  switchMode(next: AuthMode) {
    this.mode.set(next);
    this.error.set('');
    this.success.set('');
  }

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');
    this.success.set('');
    const { email, password, name, companyName, phone } = this.form.value;

    const obs: Observable<any> = this.mode() === 'register'
      ? this.auth.register({
          name: name || 'User',
          email: email!,
          password: password!,
          companyName: companyName || undefined,
          phone: phone || undefined,
          requestedRole: this.requestSubAdmin() ? 'STAFF' : 'CUSTOMER',
        })
      : this.auth.login(email!, password!);

    obs.subscribe({
      next: (res: any) => {
        this.loading.set(false);
        if (res.pendingApproval) {
          this.success.set(res.message || 'Sub-admin account submitted for Primary Admin approval.');
          this.form.reset();
          this.requestSubAdmin.set(false);
          return;
        }
        this.router.navigate([res.user?.role === 'ADMIN' || res.user?.role === 'STAFF' ? '/admin' : '/']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Authentication failed.');
      },
    });
  }

  submitForgot() {
    if (!this.resetEmail) return;
    this.loading.set(true);
    this.error.set('');
    this.success.set('');
    this.auth.forgotPassword(this.resetEmail).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.success.set(res.message);
        this.mode.set('reset');
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Unable to process reset request. Please try again.');
      },
    });
  }

  submitReset() {
    if (!this.resetEmail || !this.resetCode || this.newPassword.length < 8) return;
    this.loading.set(true);
    this.error.set('');
    this.success.set('');
    this.auth.resetPassword(this.resetEmail, this.resetCode, this.newPassword).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.resetCode = '';
        this.newPassword = '';
        this.mode.set('login');
        this.success.set(res.message);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Invalid or expired reset code.');
      },
    });
  }
}
