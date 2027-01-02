import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { QuoteModalService } from '../../../core/services/quote-modal.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, FormsModule],
  template: `
    <header style="position:sticky;top:0;z-index:100;background:#FFFFFF;border-bottom:1px solid #E5EDF6;box-shadow:0 2px 10px rgba(16,43,70,0.04);">
      <div class="container header-inner">
        <a routerLink="/" class="brand-wrap">
          <svg width="42" height="42" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="sevaGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#102B46"/>
                <stop offset="100%" stop-color="#1E4D7B"/>
              </linearGradient>
            </defs>
            <rect width="48" height="48" rx="12" fill="url(#sevaGrad)"/>
            <path d="M24 8.5L36.5 13.5V23.2C36.5 31.1 31.2 37.8 24 40C16.8 37.8 11.5 31.1 11.5 23.2V13.5L24 8.5Z" fill="#FFFFFF" fill-opacity="0.1" stroke="#C5A15A" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M24 16.5V30.5M17 23.5H31" stroke="#34D399" stroke-width="3.6" stroke-linecap="round"/>
            <circle cx="24" cy="23.5" r="2.2" fill="#FFFFFF"/>
          </svg>
          <span class="brand-text">
            <span class="brand-name">SEVA</span>
            <span class="brand-sub">International Pvt. Ltd.</span>
          </span>
        </a>

        <nav class="nav-links" aria-label="Primary">
          <a routerLink="/" routerLinkActive="is-active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
          <a routerLink="/pharmaceuticals" routerLinkActive="is-active">Medicines</a>
          <a routerLink="/about" routerLinkActive="is-active">About</a>
          <a routerLink="/contact" routerLinkActive="is-active">Contact</a>
          @if (auth.isAdminOrStaff()) {
            <a routerLink="/admin" class="auth-link">Panel</a>
          } @else {
            <a routerLink="/login" class="auth-link">Login / Signup</a>
          }
          <button type="button" class="quote-link-btn" (click)="quote.open({ division: 'PHARMACEUTICALS' })">
            Request Quote
          </button>
        </nav>

        <button type="button" class="menu-btn" (click)="mobileOpen.set(!mobileOpen())" aria-label="Toggle Menu">&#9776;</button>
      </div>

      @if (mobileOpen()) {
        <div style="border-top:1px solid #E5EDF6;background:#fff;padding:14px 20px 20px;display:flex;flex-direction:column;gap:10px;">
          <form (ngSubmit)="onSearch(); mobileOpen.set(false)" style="display:flex;gap:8px;margin-bottom:6px;">
            <input type="search" class="form-input" [(ngModel)]="query" name="mobileSearch" placeholder="Search for medicines..." />
            <button type="submit" class="btn btn--primary btn--sm" style="background:var(--blue);">Go</button>
          </form>
          <a routerLink="/" (click)="mobileOpen.set(false)" class="m-link">Home</a>
          <a routerLink="/pharmaceuticals" (click)="mobileOpen.set(false)" class="m-link">Medicines</a>
          <a routerLink="/about" (click)="mobileOpen.set(false)" class="m-link">About</a>
          <a routerLink="/contact" (click)="mobileOpen.set(false)" class="m-link">Contact</a>
          <a routerLink="/login" (click)="mobileOpen.set(false)" class="m-link">Login / Signup</a>
          <button type="button" class="btn btn--sm btn--block" style="background:var(--blue);color:#fff;" (click)="mobileOpen.set(false); quote.open({ division: 'PHARMACEUTICALS' })">
            Request Quotation
          </button>
        </div>
      }
    </header>
  `,
  styles: [`
    .header-inner { display: flex; align-items: center; justify-content: space-between; gap: 20px; min-height: 72px; }
    .brand-wrap { display: inline-flex; align-items: center; gap: 10px; flex-shrink: 0; }
    .brand-text { display: flex; flex-direction: column; line-height: 1.05; }
    .brand-name { font-family: var(--font-heading); font-size: 20px; font-weight: 800; color: #102B46; letter-spacing: 0.04em; line-height: 1.05; }
    .brand-sub { font-size: 9px; font-weight: 700; color: #147D64; letter-spacing: 0.14em; text-transform: uppercase; margin-top: 2px; }

    .header-search {
      flex: 1; max-width: 540px; display: flex; align-items: center;
      background: #FFFFFF; border: 1.5px solid #D5E3F3; border-radius: 999px;
      padding: 4px 5px 4px 14px; gap: 10px;
      box-shadow: 0 2px 8px rgba(37,99,235,0.06);
    }
    .header-loc {
      display: inline-flex; align-items: center; gap: 5px; font-size: 13px;
      font-weight: 600; color: #2563EB; padding-right: 10px;
      border-right: 1px solid #E2E8F0; white-space: nowrap;
    }
    .header-search input {
      flex: 1; border: 0; outline: none; font-size: 14px; color: var(--text);
      background: transparent; min-width: 0;
    }
    .search-pill-btn {
      background: #2563EB; color: #FFFFFF; border: 0; border-radius: 999px;
      padding: 8px 18px; font-size: 13px; font-weight: 700; cursor: pointer;
      transition: background var(--transition);
    }
    .search-pill-btn:hover { background: #1D4ED8; }

    .nav-links { display: flex; align-items: center; gap: 18px; flex-shrink: 0; }
    .nav-links a { font-size: 13.5px; font-weight: 600; color: #334155; white-space: nowrap; }
    .nav-links a:hover, .nav-links a.is-active { color: #2563EB; }
    .auth-link { color: #2563EB !important; }
    .quote-link-btn {
      background: #EFF6FF; color: #1D4ED8; border: 1px solid #BFDBFE;
      border-radius: 999px; padding: 7px 14px; font-size: 12.5px; font-weight: 700;
      cursor: pointer; white-space: nowrap; transition: all var(--transition);
    }
    .quote-link-btn:hover { background: #2563EB; color: #FFFFFF; border-color: #2563EB; }
    .menu-btn { display: none; background: transparent; border: 1.5px solid #D5E3F3; border-radius: 8px; padding: 6px 10px; font-size: 18px; color: var(--navy); cursor: pointer; }
    .m-link { font-weight: 600; color: var(--navy); padding: 6px 0; font-size: 15px; }

    @media (max-width: 1080px) { .header-search { max-width: 340px; } .nav-links { gap: 12px; } }
    @media (max-width: 880px) {
      .header-search, .nav-links { display: none; }
      .menu-btn { display: inline-flex; }
    }
  `],
})
export class HeaderComponent {
  auth = inject(AuthService);
  quote = inject(QuoteModalService);
  private router = inject(Router);
  env = environment;
  mobileOpen = signal(false);
  query = '';

  onSearch() {
    const q = this.query.trim();
    this.router.navigate(['/pharmaceuticals'], { queryParams: q ? { search: q } : {} });
  }
}
