import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="page-hero" style="padding:70px 0;">
      <img class="page-hero__bg" src="/images/banner-global-logistics.jpg" alt="Contact Seva International">
      <div class="page-hero__overlay"></div>
      <div class="container">
        <div class="page-hero__content">
          <div class="eyebrow eyebrow--light">Contact Us</div>
          <h1 class="page-hero__title">Connect With Our Nagpur Pharma Desk</h1>
          <p class="page-hero__text">For B2B bulk supply, hospital/pharmacy quotations, or verified B2C medicine enquiries across India.</p>
        </div>
      </div>
    </section>

    <section class="section bg-grey">
      <div class="container">
        <div class="grid-2" style="align-items:start;">
          <div class="card card__body" style="background:var(--navy);color:#fff;padding:36px;">
            <h2 style="color:#fff;">{{ env.company.name }}</h2>
            <p style="color:rgba(255,255,255,0.82);margin-bottom:24px;">India-Wide Pharmaceutical Supply &bull; Quotation-Only Trade Desk</p>
            <div style="display:flex;flex-direction:column;gap:16px;font-size:15px;">
              <div><strong style="color:var(--gold);">Address:</strong><br>{{ env.company.address }}</div>
              <div><strong style="color:var(--gold);">Email:</strong><br><a [href]="'mailto:' + env.company.email">{{ env.company.email }}</a></div>
              <div><strong style="color:var(--gold);">Phone:</strong><br><a [href]="'tel:' + phoneHref">{{ env.company.phone }}</a></div>
              <div><strong style="color:var(--gold);">WhatsApp:</strong><br><a [href]="'https://wa.me/' + env.company.whatsapp" target="_blank" rel="noopener" style="text-decoration:underline;">Chat on WhatsApp ({{ env.company.phone }})</a></div>
            </div>
          </div>

          <div class="card card__body" style="padding:36px;">
            <h3>Send a Pharmaceutical Quotation Enquiry</h3>
            @if (success()) { <div class="alert alert--success">Enquiry submitted successfully! Our team will respond shortly.</div> }
            @if (error()) { <div class="alert alert--error">{{ error() }}</div> }
            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="form-grid">
                <div class="form-field">
                  <label class="form-label">Full Name *</label>
                  <input class="form-input" formControlName="fullName">
                </div>
                <div class="form-field">
                  <label class="form-label">Pharmacy / Hospital / Company</label>
                  <input class="form-input" formControlName="companyName">
                </div>
                <div class="form-field">
                  <label class="form-label">Email *</label>
                  <input class="form-input" type="email" formControlName="email">
                </div>
                <div class="form-field">
                  <label class="form-label">Phone / WhatsApp *</label>
                  <input class="form-input" formControlName="phone">
                </div>
                <div class="form-field">
                  <label class="form-label">Enquiry Type *</label>
                  <select class="form-select" formControlName="enquiryType">
                    <option value="B2B">B2B (Wholesale / Hospital / Pharmacy)</option>
                    <option value="B2C">B2C (Individual Enquiry)</option>
                  </select>
                </div>
                <div class="form-field">
                  <label class="form-label">Drug Licence No. (for B2B)</label>
                  <input class="form-input" formControlName="drugLicenceNumber" placeholder="20B / 21B">
                </div>
                <div class="form-field">
                  <label class="form-label">Medicine / Product Name *</label>
                  <input class="form-input" formControlName="productName">
                </div>
                <div class="form-field">
                  <label class="form-label">Quantity *</label>
                  <input class="form-input" formControlName="quantity" placeholder="e.g., 100 boxes">
                </div>
                <div class="form-field form-field--full">
                  <label class="form-label">Message / Specifications</label>
                  <textarea class="form-textarea" formControlName="message"></textarea>
                </div>
                <div class="form-field form-field--full">
                  <button type="submit" class="btn btn--primary btn--lg btn--block" [disabled]="form.invalid || submitting()">
                    {{ submitting() ? 'Sending...' : 'Submit Quotation Enquiry' }}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ContactComponent {
  env = environment;
  phoneHref = environment.company.phone.replace(/\s+/g, '');
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  submitting = signal(false);
  success = signal(false);
  error = signal('');

  form = this.fb.group({
    fullName: ['', Validators.required],
    companyName: [''],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    enquiryType: ['B2B', Validators.required],
    division: ['PHARMACEUTICALS', Validators.required],
    drugLicenceNumber: [''],
    productName: ['', Validators.required],
    quantity: ['', Validators.required],
    message: [''],
  });

  submit() {
    if (this.form.invalid) return;
    this.submitting.set(true);
    this.error.set('');
    this.api.submitEnquiry(this.form.value as any).subscribe({
      next: () => {
        this.submitting.set(false);
        this.success.set(true);
        this.form.reset({ enquiryType: 'B2B', division: 'PHARMACEUTICALS' });
      },
      error: (err) => {
        this.submitting.set(false);
        this.error.set(err?.error?.message || `Unable to send enquiry right now. Please contact us on WhatsApp at ${this.env.company.phone}.`);
      },
    });
  }
}
