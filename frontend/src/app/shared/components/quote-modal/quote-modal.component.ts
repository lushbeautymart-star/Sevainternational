import { Component, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { QuoteModalService } from '../../../core/services/quote-modal.service';
import { ApiService } from '../../../core/services/api.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-quote-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    @if (modal.state().open) {
      <div style="position:fixed;inset:0;z-index:400;display:flex;align-items:center;justify-content:center;padding:18px;">
        <div (click)="modal.close()" style="position:absolute;inset:0;background:rgba(10,28,46,0.65);backdrop-filter:blur(4px);"></div>
        <div style="position:relative;z-index:2;width:min(700px,100%);max-height:92vh;overflow-y:auto;background:#fff;border-radius:var(--radius-xl);padding:30px;box-shadow:var(--shadow-lg);">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;margin-bottom:18px;">
            <div>
              <div class="eyebrow" style="margin-bottom:4px;">Pharmaceutical Trade &amp; Compliance Desk</div>
              <h2 style="margin:0;font-size:24px;">Request Medicine Quotation</h2>
              @if (modal.state().productName) {
                <p style="margin:4px 0 0;color:var(--muted);font-size:14px;">Medicine: <strong>{{ modal.state().productName }}</strong></p>
              }
            </div>
            <button type="button" (click)="modal.close()" style="background:var(--grey);border:0;width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:18px;">&times;</button>
          </div>

          <div class="alert alert--gold">
            <strong>Compliance Notice:</strong> Pharmaceutical medicines are supplied strictly on a quotation basis. No online payment or direct checkout is enabled. Valid drug licence (B2B) or prescription (Rx) verification is required where legally applicable.
          </div>

          @if (success()) {
            <div class="alert alert--success">
              Thank you! Your quotation enquiry has been received. Our Nagpur pharmaceutical desk will contact you promptly on email &amp; WhatsApp.
            </div>
          }
          @if (error()) {
            <div class="alert alert--error">{{ error() }}</div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="form-grid">
              <div class="form-field">
                <label class="form-label">Full Name *</label>
                <input class="form-input" formControlName="fullName" placeholder="Your full name">
              </div>
              <div class="form-field">
                <label class="form-label">Pharmacy / Hospital / Company</label>
                <input class="form-input" formControlName="companyName" placeholder="Optional for B2C">
              </div>
              <div class="form-field">
                <label class="form-label">Email *</label>
                <input class="form-input" type="email" formControlName="email" placeholder="you@company.com">
              </div>
              <div class="form-field">
                <label class="form-label">WhatsApp / Phone *</label>
                <input class="form-input" formControlName="phone" placeholder="+91 9XXXXXXXXX">
              </div>
              <div class="form-field">
                <label class="form-label">Enquiry Type *</label>
                <select class="form-select" formControlName="enquiryType">
                  <option value="B2B">B2B (Distributor / Pharmacy / Hospital)</option>
                  <option value="B2C">B2C (Individual / Patient Enquiry)</option>
                </select>
              </div>
              <div class="form-field">
                <label class="form-label">Medicine / Product Name *</label>
                <input class="form-input" formControlName="productName" placeholder="Medicine name & strength">
              </div>
              <div class="form-field">
                <label class="form-label">Required Quantity *</label>
                <input class="form-input" formControlName="quantity" placeholder="e.g., 100 boxes / 500 strips">
              </div>
              <div class="form-field">
                <label class="form-label">Drug Licence No. (for B2B)</label>
                <input class="form-input" formControlName="drugLicenceNumber" placeholder="20B / 21B DL Number">
              </div>
              <div class="form-field">
                <label class="form-label">City</label>
                <input class="form-input" formControlName="city" placeholder="City">
              </div>
              <div class="form-field">
                <label class="form-label">State (India)</label>
                <input class="form-input" formControlName="state" placeholder="Maharashtra, etc.">
              </div>
              <div class="form-field form-field--full">
                <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:var(--navy);cursor:pointer;">
                  <input type="checkbox" formControlName="hasPrescription">
                  Valid prescription available (if Rx medicine)
                </label>
              </div>
              <div class="form-field form-field--full">
                <label class="form-label">Additional Details</label>
                <textarea class="form-textarea" formControlName="message" placeholder="Preferred brand/generic, packaging specs, or delivery schedule..."></textarea>
              </div>
              <div class="form-field form-field--full">
                <button type="submit" class="btn btn--primary btn--lg btn--block" [disabled]="submitting() || form.invalid">
                  {{ submitting() ? 'Submitting...' : 'Submit Quotation Request' }}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class QuoteModalComponent {
  modal = inject(QuoteModalService);
  env = environment;
  private fb = inject(FormBuilder);
  private api = inject(ApiService);

  submitting = signal(false);
  success = signal(false);
  error = signal('');

  form = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    companyName: [''],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(7)]],
    enquiryType: ['B2B', Validators.required],
    division: ['PHARMACEUTICALS', Validators.required],
    productId: [''],
    productName: ['', Validators.required],
    quantity: ['', Validators.required],
    city: [''],
    state: [''],
    drugLicenceNumber: [''],
    hasPrescription: [false],
    message: [''],
  });

  constructor() {
    effect(() => {
      const s = this.modal.state();
      if (s.open) {
        this.success.set(false);
        this.error.set('');
        this.form.patchValue({
          division: 'PHARMACEUTICALS',
          productId: s.productId || '',
          productName: s.productName || '',
        });
      }
    });
  }

  submit() {
    if (this.form.invalid) return;
    this.submitting.set(true);
    this.error.set('');
    this.api.submitEnquiry(this.form.value as any).subscribe({
      next: () => {
        this.submitting.set(false);
        this.success.set(true);
        this.form.reset({ enquiryType: 'B2B', division: 'PHARMACEUTICALS', hasPrescription: false });
      },
      error: (err) => {
        this.submitting.set(false);
        this.error.set(err?.error?.message || `Unable to submit your enquiry right now. Please reach us on WhatsApp at ${this.env.company.phone}.`);
      },
    });
  }
}
