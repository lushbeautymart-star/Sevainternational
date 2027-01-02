import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { QuoteModalService } from '../../../core/services/quote-modal.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, FormsModule],
  template: `
    <footer style="background:#EFF6FF;color:#334155;border-top:1px solid #DBEAFE;">
      <div class="container">
        <div class="footer-grid">
          <!-- COL 1: BRAND + CONNECT -->
          <div>
            <a routerLink="/" class="f-brand">
              <svg width="38" height="38" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="sevaGradFooter" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#102B46"/>
                    <stop offset="100%" stop-color="#1E4D7B"/>
                  </linearGradient>
                </defs>
                <rect width="48" height="48" rx="12" fill="url(#sevaGradFooter)"/>
                <path d="M24 8.5L36.5 13.5V23.2C36.5 31.1 31.2 37.8 24 40C16.8 37.8 11.5 31.1 11.5 23.2V13.5L24 8.5Z" fill="#FFFFFF" fill-opacity="0.1" stroke="#C5A15A" stroke-width="1.8" stroke-linejoin="round"/>
                <path d="M24 16.5V30.5M17 23.5H31" stroke="#34D399" stroke-width="3.6" stroke-linecap="round"/>
                <circle cx="24" cy="23.5" r="2.2" fill="#FFFFFF"/>
              </svg>
              <span>
                <span class="f-brand-name">SEVA</span>
                <span class="f-brand-sub">International Pvt. Ltd.</span>
              </span>
            </a>
            <p style="font-size:13.5px;color:#475569;line-height:1.65;margin:14px 0 18px;max-width:300px;">
              Trusted pharmaceutical sourcing and supply across India from our headquarters in Nagpur, Maharashtra.
            </p>
            <div style="font-size:12px;font-weight:700;color:#102B46;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:10px;">Connect With Us</div>
            <div style="display:flex;gap:10px;">
              <a [href]="'https://wa.me/' + env.company.whatsapp" target="_blank" rel="noopener" class="soc-btn" style="background:#25D366;" aria-label="WhatsApp" title="WhatsApp">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .09 5.37.09 11.97c0 2.11.55 4.17 1.6 5.99L0 24l6.2-1.62a11.93 11.93 0 0 0 5.86 1.5h.01c6.6 0 11.97-5.37 11.97-11.97 0-3.2-1.25-6.2-3.52-8.43zM12.07 21.86h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.68.96.98-3.59-.23-.37a9.86 9.86 0 0 1-1.51-5.29c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.94 9.88zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"/>
                </svg>
              </a>
              <a [href]="'mailto:' + env.company.email" class="soc-btn" style="background:#2563EB;" aria-label="Email" title="Email">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect width="20" height="16" x="2" y="4" rx="2"/>
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                </svg>
              </a>
              <a [href]="'tel:' + phoneHref" class="soc-btn" style="background:#102B46;" aria-label="Call" title="Call">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              </a>
            </div>
          </div>

          <!-- COL 2: COMPANY + REGISTERED ADDRESS -->
          <div>
            <h4 class="fh">Company</h4>
            <ul class="fl" style="margin-bottom:20px;">
              <li><a routerLink="/pharmaceuticals">Medicines Catalogue</a></li>
              <li><a routerLink="/about">About Us</a></li>
              <li><a routerLink="/contact">Contact</a></li>
            </ul>
            <div style="font-size:12px;font-weight:700;color:#102B46;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:6px;">Registered Office</div>
            <p style="font-size:13px;color:#475569;line-height:1.55;margin:0 0 6px;">{{ env.company.address }}</p>
            <p style="font-size:13px;margin:0 0 2px;">Phone: <a [href]="'tel:' + phoneHref" style="color:#2563EB;font-weight:600;">{{ env.company.phone }}</a></p>
            <p style="font-size:13px;margin:0;">Email: <a [href]="'mailto:' + env.company.email" style="color:#2563EB;font-weight:600;">{{ env.company.email }}</a></p>
          </div>

          <!-- COL 3: GET UPDATES & QUOTES -->
          <div>
            <h4 class="fh">Get Updates &amp; Quotes</h4>
            <p style="font-size:13.5px;color:#475569;margin-bottom:12px;">Enter your email to stay updated with pharmaceutical availability and enquiry support.</p>
            <form (ngSubmit)="onSubscribe()" style="display:flex;border:1px solid #CBD5E1;border-radius:8px;overflow:hidden;background:#fff;margin-bottom:12px;">
              <input type="email" [(ngModel)]="subEmail" name="subEmail" placeholder="Enter your email ID" required style="flex:1;border:0;outline:none;padding:11px 12px;font-size:13.5px;min-width:0;" />
              <button type="submit" style="background:#2563EB;color:#fff;border:0;padding:0 18px;font-weight:700;font-size:13.5px;cursor:pointer;">Subscribe</button>
            </form>
            @if (subscribed()) {
              <div style="font-size:12.5px;color:#147D64;font-weight:600;margin-bottom:12px;">Thanks! We'll keep you updated.</div>
            }
            <button type="button" class="btn btn--navy btn--sm" (click)="quote.open({ division: 'PHARMACEUTICALS' })" style="margin-top:6px;">
              Request a Quotation
            </button>
          </div>
        </div>

        <div style="border-top:1px solid #D6E4F5;padding:16px 0;font-size:12.5px;color:#64748B;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <span>&copy; {{ year }} {{ env.company.name }}. All rights reserved.</span>
          <a routerLink="/admin" style="font-size:10.5px;color:rgba(100,116,139,0.28);text-decoration:none;" onmouseover="this.style.color='#2563EB'" onmouseout="this.style.color='rgba(100,116,139,0.28)'">admin</a>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer-grid { display: grid; grid-template-columns: 1.15fr 1.1fr 1.25fr; gap: 40px; padding: 48px 0 36px; align-items: start; }
    .f-brand { display: inline-flex; align-items: center; gap: 10px; }
    .f-brand-name { display: block; font-family: var(--font-heading); font-size: 19px; font-weight: 800; color: #102B46; letter-spacing: 0.04em; line-height: 1.05; }
    .f-brand-sub { display: block; font-size: 9px; font-weight: 700; color: #147D64; letter-spacing: 0.14em; text-transform: uppercase; margin-top: 2px; }
    .fh { color: #102B46; font-size: 15.5px; font-weight: 700; margin-bottom: 12px; }
    .fl { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; font-size: 13.5px; color: #475569; }
    .fl a:hover { color: #2563EB; }
    .soc-btn {
      width: 36px; height: 36px; border-radius: 9px; color: #FFFFFF;
      display: inline-flex; align-items: center; justify-content: center;
      transition: transform 0.2s, opacity 0.2s;
    }
    .soc-btn:hover { transform: translateY(-2px); opacity: 0.92; }
    @media (max-width: 860px) { .footer-grid { grid-template-columns: 1fr; gap: 28px; } }
  `],
})
export class FooterComponent {
  env = environment;
  phoneHref = environment.company.phone.replace(/\s+/g, '');
  quote = inject(QuoteModalService);
  year = new Date().getFullYear();
  subEmail = '';
  subscribed = signal(false);

  onSubscribe() {
    if (!this.subEmail.trim()) return;
    this.subscribed.set(true);
    this.subEmail = '';
  }
}
