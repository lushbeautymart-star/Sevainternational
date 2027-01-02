import { Component, ElementRef, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { QuoteModalService } from '../../core/services/quote-modal.service';
import { Product } from '../../core/models/models';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, FormsModule, ProductCardComponent],
  template: `
    <!-- 1. SOFT ICE-BLUE HERO WITH FLOATING PILL SEARCH BAR -->
    <section class="tm-hero">
      <!-- Subtle decorative SVG capsules on edges -->
      <svg class="hero-deco hero-deco--left" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <rect x="20" y="18" width="46" height="84" rx="23" transform="rotate(-22 43 60)" stroke="#BFDBFE" stroke-width="10"/>
        <path d="M22 65 L64 48" stroke="#BFDBFE" stroke-width="10"/>
      </svg>
      <svg class="hero-deco hero-deco--right" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <path d="M60 100 C25 76 14 54 14 38 C14 23 26 12 40 12 C49 12 56 17 60 24 C64 17 71 12 80 12 C94 12 106 23 106 38 C106 54 95 76 60 100 Z" stroke="#BFDBFE" stroke-width="9" fill="none"/>
      </svg>

      <div class="container text-center" style="position:relative;z-index:2;">
        <h1 class="tm-hero__title">Trusted Medicines at Fair Quotations</h1>
        <p class="tm-hero__sub">India-wide pharmaceutical sourcing &amp; compliant supply from Nagpur</p>

        <form class="tm-search-bar" (ngSubmit)="onSearch()">
          <span class="tm-loc">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            Deliver to
          </span>
          <input
            type="search"
            [(ngModel)]="searchQuery"
            name="heroSearch"
            placeholder="Search for medicines, tablets, capsules, generic names..."
            aria-label="Search for medicines"
          />
          <button type="submit" class="tm-search-btn" aria-label="Search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </button>
        </form>
      </div>
    </section>

    <!-- 2. INTERACTIVE PROMOTIONAL PHARMACEUTICAL CAROUSEL -->
    <section class="section--sm">
      <div class="container">
        <div class="promo-carousel" (mouseenter)="stopCarousel()" (mouseleave)="startCarousel()">
          <button type="button" class="promo-arrow promo-arrow--left" (click)="slidePromo(-1)" aria-label="Previous slide">&#8249;</button>
          <button type="button" class="promo-arrow promo-arrow--right" (click)="slidePromo(1)" aria-label="Next slide">&#8250;</button>

          <div class="promo-track" #promoTrack (scroll)="onPromoScroll(promoTrack)">
            @for (card of promoSlides; track card.title) {
              <div class="promo-slide">
                <div class="promo-card" [class]="card.theme">
                  <div class="promo-tag" [class]="card.tagTheme">{{ card.tag }}</div>
                  <div class="promo-content">
                    <h2>{{ card.prefix }}<br><strong>{{ card.title }}</strong></h2>
                    <p>{{ card.desc }}</p>
                    @if (card.isQuote) {
                      <button type="button" class="promo-cta" (click)="quote.open({ division: 'PHARMACEUTICALS' })">{{ card.cta }}</button>
                    } @else {
                      <a routerLink="/pharmaceuticals" [queryParams]="card.category ? { category: card.category } : {}" class="promo-cta">{{ card.cta }}</a>
                    }
                  </div>
                  <img [src]="card.img" [alt]="card.title" class="promo-img" loading="lazy" decoding="async" />
                </div>
              </div>
            }
          </div>

          <div class="promo-dots" role="tablist" aria-label="Banner slides">
            @for (card of promoSlides; track card.title; let i = $index) {
              <button
                type="button"
                class="promo-dot"
                [class.is-active]="activePromo() === i"
                (click)="goToPromo(i, promoTrack)"
                [attr.aria-label]="'Slide ' + (i + 1)"
              ></button>
            }
          </div>
        </div>
      </div>
    </section>

    <!-- 3. MINT-GREEN CALL / WHATSAPP BANNER (POP-OUT STYLE) -->
    <section class="section--sm" style="padding-top:52px;">
      <div class="container">
        <div class="call-banner">
          <div class="call-banner__halo" aria-hidden="true"></div>
          <div class="call-banner__photo">
            <img src="/images/support-doctor.png" alt="Call or WhatsApp our pharmacy desk" loading="lazy" decoding="async" />
          </div>
          <div class="call-banner__text">
            <div style="font-size:16px;font-weight:600;color:#1E293B;">Call or WhatsApp to enquire medicines</div>
            <a [href]="'https://wa.me/' + env.company.whatsapp" target="_blank" rel="noopener" style="font-family:var(--font-heading);font-size:28px;font-weight:800;color:#0F624E;display:inline-block;margin-top:4px;letter-spacing:0.01em;">
              {{ env.company.phone }}
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. FEATURED MEDICINES (LIVE FROM MONGODB) -->
    <section class="section--sm">
      <div class="container">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;margin-bottom:26px;">
          <h2 style="font-size:24px;font-weight:800;color:#1E293B;margin:0;">Featured Medicines</h2>
          <a routerLink="/pharmaceuticals" style="color:#2563EB;font-weight:700;font-size:14px;">View All Medicines &rarr;</a>
        </div>

        @if (loading()) {
          <div class="grid-3" aria-label="Loading medicines">
            @for (n of [1,2,3,4,5,6]; track n) {
              <div class="skeleton-card">
                <div class="shimmer skeleton-img"></div>
                <div class="skeleton-body">
                  <div class="shimmer skeleton-line skeleton-line--sm"></div>
                  <div class="shimmer skeleton-line skeleton-line--lg"></div>
                  <div class="shimmer skeleton-line skeleton-line--md"></div>
                  <div class="shimmer skeleton-btn"></div>
                </div>
              </div>
            }
          </div>
        } @else if (products().length === 0) {
          <div class="card card__body text-center" style="padding:40px 24px;background:#F8FAFC;">
            <h3 style="margin-bottom:8px;">Catalogue Updating Shortly</h3>
            <p style="color:var(--muted);max-width:520px;margin:0 auto 18px;">Connect with our Nagpur team directly for current medicine availability and quotations.</p>
            <button type="button" class="btn btn--sm" style="background:#2563EB;color:#fff;" (click)="quote.open({ division: 'PHARMACEUTICALS' })">Request a Quotation</button>
          </div>
        } @else {
          <div class="grid-3">
            @for (p of products(); track p._id) {
              <app-product-card [product]="p" />
            }
          </div>
        }
      </div>
    </section>

    <!-- 5. WHAT OUR CUSTOMERS HAVE TO SAY -->
    <section class="section--sm">
      <div class="container">
        <h2 style="font-size:22px;font-weight:800;color:#334155;margin-bottom:28px;">What our customers have to say</h2>
        <div class="grid-3">
          @for (t of testimonials; track t.author) {
            <div class="testimonial-card">
              <div class="quote-mark">&ldquo;</div>
              <h3 class="t-title">{{ t.title }}</h3>
              <p class="t-body">{{ t.body }}</p>
              <div class="t-author">- {{ t.author }}</div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- 6. FAQs ACCORDION IN SOFT ICE-BLUE CARD -->
    <section class="section--sm">
      <div class="container">
        <h2 class="text-center" style="font-size:24px;font-weight:800;color:#1E293B;margin-bottom:24px;">FAQs</h2>
        <div class="faq-box">
          @for (f of visibleFaqs(); track f.q; let i = $index) {
            <div class="faq-item">
              <button type="button" class="faq-q" (click)="toggleFaq(i)">
                <span>{{ f.q }}</span>
                <span class="faq-chev" [class.is-open]="openFaq() === i">&#8964;</span>
              </button>
              @if (openFaq() === i) {
                <div class="faq-a">{{ f.a }}</div>
              }
            </div>
          }
          <div class="text-center" style="margin-top:22px;">
            <button type="button" class="faq-more-btn" (click)="showAllFaqs.set(!showAllFaqs())">
              {{ showAllFaqs() ? 'Show Less' : 'View More' }}
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 7. PRE-FOOTER TRUST ILLUSTRATION BANNER -->
    <section class="section--sm text-center" style="padding:56px 0 42px;">
      <div class="container">
        <h2 style="font-size:clamp(20px,2.4vw,26px);font-weight:700;color:#64748B;margin-bottom:4px;">Source quality medicines from Seva International.</h2>
        <div style="font-family:var(--font-heading);font-size:clamp(20px,2.4vw,26px);font-weight:800;color:#334155;margin-bottom:26px;">A healthcare partner you can trust.</div>
        <svg width="230" height="110" viewBox="0 0 260 120" fill="none" style="margin:0 auto;" aria-hidden="true">
          <circle cx="130" cy="60" r="54" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1.5"/>
          <rect x="44" y="30" width="44" height="62" rx="6" fill="#DBEAFE" stroke="#60A5FA" stroke-width="2"/>
          <circle cx="58" cy="48" r="5" fill="#93C5FD"/>
          <circle cx="74" cy="48" r="5" fill="#93C5FD"/>
          <circle cx="58" cy="66" r="5" fill="#93C5FD"/>
          <circle cx="74" cy="66" r="5" fill="#93C5FD"/>
          <path d="M100 66 H160 C160 88 147 98 130 98 C113 98 100 88 100 66 Z" fill="#FFFFFF" stroke="#147D64" stroke-width="2.5"/>
          <circle cx="130" cy="48" r="16" fill="#DBEAFE" stroke="#2563EB" stroke-width="2.2"/>
          <path d="M130 40 V56 M122 48 H138" stroke="#2563EB" stroke-width="3" stroke-linecap="round"/>
          <rect x="176" y="42" width="38" height="50" rx="5" fill="#FFFFFF" stroke="#60A5FA" stroke-width="2"/>
          <rect x="182" y="32" width="26" height="10" rx="3" fill="#BFDBFE" stroke="#60A5FA" stroke-width="1.8"/>
          <line x1="184" y1="62" x2="206" y2="62" stroke="#93C5FD" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="184" y1="72" x2="202" y2="72" stroke="#93C5FD" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
      </div>
    </section>
  `,
  styles: [`
    .tm-hero {
      position: relative; background: linear-gradient(180deg, #F0F7FF 0%, #E8F2FF 100%);
      padding: 64px 0 74px; overflow: hidden; border-bottom: 1px solid #DBEAFE;
    }
    .hero-deco { position: absolute; width: 150px; height: 150px; opacity: 0.6; pointer-events: none; }
    .hero-deco--left { left: 2%; bottom: -16px; }
    .hero-deco--right { right: 2%; top: 10px; }
    .tm-hero__title { font-size: clamp(28px, 3.8vw, 40px); font-weight: 800; color: #1E293B; margin-bottom: 8px; }
    .tm-hero__sub { font-size: 15.5px; color: #475569; margin-bottom: 28px; }
    .tm-search-bar {
      max-width: 680px; margin: 0 auto; display: flex; align-items: center; gap: 12px;
      background: #FFFFFF; border-radius: 999px; padding: 7px 7px 7px 18px;
      border: 1.5px solid #D5E3F3; box-shadow: 0 12px 32px rgba(37,99,235,0.1);
    }
    .tm-loc {
      display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px;
      font-weight: 600; color: #2563EB; padding-right: 14px;
      border-right: 1px solid #E2E8F0; white-space: nowrap;
    }
    .tm-search-bar input { flex: 1; border: 0; outline: none; font-size: 15px; background: transparent; min-width: 0; color: var(--text); }
    .tm-search-btn {
      width: 44px; height: 44px; border-radius: 50%; border: 0;
      background: #2563EB; color: #FFFFFF; display: inline-flex;
      align-items: center; justify-content: center; cursor: pointer;
      transition: background var(--transition); flex-shrink: 0;
    }
    .tm-search-btn:hover { background: #1D4ED8; }

    .promo-carousel { position: relative; }
    .promo-track {
      display: flex; gap: 22px; overflow-x: auto; scroll-snap-type: x mandatory;
      scroll-behavior: smooth; padding: 6px 2px 14px; scrollbar-width: none;
    }
    .promo-track::-webkit-scrollbar { display: none; }
    .promo-slide { flex: 0 0 calc(50% - 11px); min-width: 300px; scroll-snap-align: start; }
    .promo-arrow {
      position: absolute; top: calc(50% - 12px); transform: translateY(-50%); z-index: 5;
      width: 42px; height: 42px; border-radius: 50%; border: 0;
      background: #2563EB; color: #FFFFFF; font-size: 26px; line-height: 1;
      display: inline-flex; align-items: center; justify-content: center;
      cursor: pointer; box-shadow: 0 6px 18px rgba(37,99,235,0.34);
      transition: background var(--transition), transform var(--transition);
    }
    .promo-arrow:hover { background: #1D4ED8; transform: translateY(-50%) scale(1.06); }
    .promo-arrow--left { left: -12px; }
    .promo-arrow--right { right: -12px; }
    .promo-dots { display: flex; justify-content: center; gap: 8px; margin-top: 8px; }
    .promo-dot {
      width: 18px; height: 4px; border-radius: 99px; border: 0; padding: 0;
      background: #CBD5E1; cursor: pointer; transition: width 0.25s, background 0.25s;
    }
    .promo-dot.is-active { width: 32px; background: #2563EB; }

    .promo-card {
      position: relative; border-radius: 18px; overflow: hidden; padding: 48px 28px 28px;
      min-height: 250px; display: grid; grid-template-columns: 1.2fr 0.9fr; gap: 16px;
      align-items: center; box-shadow: 0 8px 24px rgba(16,43,70,0.06); height: 100%;
    }
    .promo-card--blue { background: linear-gradient(135deg, #F1F5F9 0%, #E2ECF8 100%); }
    .promo-card--peach { background: linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%); }
    .promo-card--sky { background: linear-gradient(135deg, #E0F2FE 0%, #DBEAFE 100%); }
    .promo-card--mint { background: linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%); }
    .promo-tag {
      position: absolute; top: 0; left: 0; padding: 7px 18px;
      border-radius: 0 0 14px 0; font-size: 12.5px; font-weight: 700; color: #fff;
    }
    .promo-tag--slate { background: #64748B; }
    .promo-tag--amber { background: #D97706; }
    .promo-tag--blue { background: #2563EB; }
    .promo-tag--emerald { background: #147D64; }
    .promo-content h2 { font-size: clamp(20px, 2vw, 25px); line-height: 1.25; color: #1E293B; margin-bottom: 8px; }
    .promo-content p { font-size: 13.5px; color: #475569; margin-bottom: 18px; }
    .promo-cta {
      display: inline-flex; padding: 10px 20px; border-radius: 8px;
      background: #1E293B; color: #FFFFFF; font-size: 13.5px; font-weight: 700;
      border: 0; cursor: pointer; transition: background var(--transition);
    }
    .promo-cta:hover { background: #2563EB; }
    .promo-img { width: 100%; height: 170px; object-fit: cover; border-radius: 12px; box-shadow: 0 8px 20px rgba(16,43,70,0.12); }

    .call-banner {
      position: relative; max-width: 820px; margin: 0 auto;
      background: #A7EBC1; border-radius: 14px;
      padding: 0 42px 0 36px; display: flex; align-items: center; justify-content: flex-start;
      gap: 36px; flex-wrap: nowrap; min-height: 132px; overflow: visible;
    }
    .call-banner__halo {
      position: absolute; left: 48px; bottom: 0; width: 170px; height: 132px;
      background: radial-gradient(circle at center bottom, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.22) 55%, transparent 72%);
      pointer-events: none; z-index: 0; border-radius: 14px;
    }
    .call-banner__photo {
      position: relative; z-index: 2; width: 196px; height: 132px; flex-shrink: 0;
      display: flex; align-items: flex-end; justify-content: center;
    }
    .call-banner__photo img {
      width: 196px; height: 192px; object-fit: contain; object-position: bottom center;
      display: block; pointer-events: none;
    }
    .call-banner__text { position: relative; z-index: 2; text-align: center; padding: 20px 0; flex: 1; }
    @media (max-width: 680px) {
      .call-banner { flex-direction: column; padding: 0 20px 20px; gap: 6px; }
      .call-banner__halo { left: 50%; transform: translateX(-50%); }
      .call-banner__photo img { width: 168px; height: 168px; }
    }

    .testimonial-card { position: relative; padding-left: 8px; }
    .quote-mark { font-size: 46px; line-height: 1; color: #DBEAFE; font-family: Georgia, serif; margin-bottom: -14px; }
    .t-title {
      display: inline-block; font-size: 15.5px; font-weight: 700; color: #1E293B;
      background: linear-gradient(180deg, transparent 58%, #E0F2FE 58%);
      padding-right: 10px; margin-bottom: 10px;
    }
    .t-body { font-size: 13.5px; color: #64748B; line-height: 1.6; margin-bottom: 10px; }
    .t-author { font-size: 13px; color: #64748B; font-weight: 600; }

    .faq-box {
      max-width: 960px; margin: 0 auto; background: #EFF6FF;
      border-radius: 18px; padding: 18px 28px 26px; border: 1px solid #DBEAFE;
    }
    .faq-item { border-bottom: 1px solid #D6E4F5; }
    .faq-q {
      width: 100%; display: flex; justify-content: space-between; align-items: center;
      gap: 14px; padding: 18px 4px; border: 0; background: transparent;
      text-align: left; font-size: 15px; font-weight: 600; color: #1E293B; cursor: pointer;
    }
    .faq-chev { font-size: 20px; color: #2563EB; transition: transform 0.2s; line-height: 1; }
    .faq-chev.is-open { transform: rotate(180deg); }
    .faq-a { padding: 0 4px 16px; font-size: 14px; color: #475569; line-height: 1.65; }
    .faq-more-btn {
      background: #FFFFFF; color: #2563EB; border: 1px solid #2563EB;
      border-radius: 8px; padding: 10px 32px; font-size: 14px; font-weight: 700; cursor: pointer;
    }
    .faq-more-btn:hover { background: #2563EB; color: #FFFFFF; }

    @media (max-width: 780px) {
      .promo-slide { flex: 0 0 92%; }
      .promo-arrow { width: 36px; height: 36px; font-size: 22px; }
      .promo-arrow--left { left: 4px; }
      .promo-arrow--right { right: 4px; }
      .promo-card { grid-template-columns: 1fr; }
      .hero-deco { display: none; }
    }
  `],
})
export class HomeComponent implements OnInit, OnDestroy {
  @ViewChild('promoTrack') promoTrackRef?: ElementRef<HTMLDivElement>;
  private api = inject(ApiService);
  private router = inject(Router);
  quote = inject(QuoteModalService);
  env = environment;

  products = signal<Product[]>([]);
  loading = signal(true);
  searchQuery = '';
  openFaq = signal<number | null>(0);
  showAllFaqs = signal(false);
  activePromo = signal(0);
  private promoTimer: any;

  promoSlides = [
    {
      tag: 'Licensed & Verified',
      tagTheme: 'promo-tag--slate',
      theme: 'promo-card--blue',
      prefix: 'Prescription &',
      title: 'Chronic Care Medicines',
      desc: 'Antibiotics, Cardiovascular, GI & Pain Management formulations.',
      cta: 'Explore Now',
      img: '/images/division-pharma.jpg',
      category: 'Cardiovascular Medicines',
      isQuote: false,
    },
    {
      tag: 'Bulk & Wholesale',
      tagTheme: 'promo-tag--amber',
      theme: 'promo-card--peach',
      prefix: 'Support your health with',
      title: 'Vitamins & Supplements',
      desc: 'Quality-focused clinical nutrition & wellness formulations.',
      cta: 'Request Quote',
      img: '/images/hero-pharma-trade.jpg',
      category: 'Vitamins and Supplements',
      isQuote: true,
    },
    {
      tag: 'Hospital & Acute Care',
      tagTheme: 'promo-tag--blue',
      theme: 'promo-card--sky',
      prefix: 'Fast sourcing for',
      title: 'Antibiotics & Injections',
      desc: 'Sterile vials, ampoules & broad-spectrum formulations across India.',
      cta: 'View Formulations',
      img: '/images/division-pharma.jpg',
      category: 'Antibiotics',
      isQuote: false,
    },
    {
      tag: 'Pan-India Trade Desk',
      tagTheme: 'promo-tag--emerald',
      theme: 'promo-card--mint',
      prefix: 'Connect directly via',
      title: 'WhatsApp Quotations',
      desc: 'Direct coordination with our Nagpur desk for pricing & MOQ.',
      cta: 'Enquire Now',
      img: '/images/banner-global-logistics.jpg',
      category: '',
      isQuote: true,
    },
  ];

  testimonials = [
    {
      title: 'Prompt & reliable supply',
      body: 'Seva International makes sourcing medicines straightforward. Quotations are clear and their Nagpur desk responds quickly on WhatsApp.',
      author: 'Subhash S., Pharmacy Partner',
    },
    {
      title: 'Easy enquiry & great support',
      body: 'The catalogue is well organized and every prescription medicine enquiry is handled professionally with proper compliance checks.',
      author: 'Snehal S., Healthcare Buyer',
    },
    {
      title: 'Trusted pharmaceutical team',
      body: 'Dependable coordination across India with transparent communication from quotation to dispatch. Very customer-friendly service.',
      author: 'Laksh K., Distributor',
    },
  ];

  faqs = [
    {
      q: 'How do I request a quotation for medicines?',
      a: 'Click "Request Quotation" on any medicine card or use the search bar to find your formulation. Submit your required quantity and contact details, and our Nagpur desk will reply promptly on email & WhatsApp.',
    },
    {
      q: 'Is online payment enabled for pharmaceutical medicines?',
      a: 'No. For regulatory compliance and safety, all medicines are supplied strictly on a quotation-based confirmation workflow via WhatsApp and email after appropriate verification.',
    },
    {
      q: 'Do you require a Drug Licence or Prescription?',
      a: 'Yes, where legally applicable. Valid Drug Licence (20B/21B) details for wholesale/B2B orders and valid prescriptions for Rx medicines are verified prior to supply.',
    },
    {
      q: 'Where do you deliver?',
      a: 'From our headquarters in Dhantoli, Nagpur, Maharashtra, we coordinate pharmaceutical supply across India.',
    },
    {
      q: 'How can I contact Seva International quickly?',
      a: `You can reach us directly on WhatsApp or phone at ${this.env.company.phone} or email ${this.env.company.email}.`,
    },
  ];

  visibleFaqs() {
    return this.showAllFaqs() ? this.faqs : this.faqs.slice(0, 3);
  }

  toggleFaq(idx: number) {
    this.openFaq.set(this.openFaq() === idx ? null : idx);
  }

  onSearch() {
    const q = this.searchQuery.trim();
    this.router.navigate(['/pharmaceuticals'], { queryParams: q ? { search: q } : {} });
  }

  ngOnInit() {
    this.api.getProducts({ division: 'PHARMACEUTICALS', featured: true }).subscribe({
      next: (list) => {
        this.products.set(list.slice(0, 6));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.startCarousel();
  }

  ngOnDestroy() {
    this.stopCarousel();
  }

  startCarousel() {
    this.stopCarousel();
    this.promoTimer = setInterval(() => this.slidePromo(1), 4500);
  }

  stopCarousel() {
    if (this.promoTimer) clearInterval(this.promoTimer);
  }

  slidePromo(dir: number) {
    const el = this.promoTrackRef?.nativeElement;
    if (!el) return;
    const next = (this.activePromo() + dir + this.promoSlides.length) % this.promoSlides.length;
    this.goToPromo(next, el);
  }

  goToPromo(idx: number, el: HTMLDivElement) {
    const slide = el.querySelector('.promo-slide') as HTMLElement | null;
    const step = slide ? slide.offsetWidth + 22 : 420;
    this.activePromo.set(idx);
    el.scrollTo({ left: idx * step, behavior: 'smooth' });
  }

  onPromoScroll(el: HTMLDivElement) {
    const slide = el.querySelector('.promo-slide') as HTMLElement | null;
    if (!slide) return;
    const idx = Math.round(el.scrollLeft / (slide.offsetWidth + 22));
    this.activePromo.set(Math.min(this.promoSlides.length - 1, Math.max(0, idx)));
  }
}
