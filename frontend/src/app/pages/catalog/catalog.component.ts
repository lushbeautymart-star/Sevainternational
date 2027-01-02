import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { QuoteModalService } from '../../core/services/quote-modal.service';
import { Product } from '../../core/models/models';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [FormsModule, ProductCardComponent],
  template: `
    <section style="background:linear-gradient(180deg,#F0F7FF 0%,#E8F2FF 100%);border-bottom:1px solid #DBEAFE;padding:42px 0;">
      <div class="container" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:20px;">
        <div style="max-width:680px;">
          <div style="font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#2563EB;margin-bottom:6px;">Pharmaceutical Sourcing</div>
          <h1 style="font-size:clamp(26px,3.2vw,36px);font-weight:800;color:#102B46;margin:0 0 8px;">Medicines Catalogue</h1>
          <p style="font-size:15px;color:#475569;margin:0;">Browse tablets, capsules, syrups, injections, antibiotics, cardiovascular, gastrointestinal, dermatology, and nutritional formulations.</p>
        </div>
        <button type="button" class="btn btn--primary" style="background:#2563EB;" (click)="quote.open({ division: 'PHARMACEUTICALS' })">Submit Medicine Enquiry</button>
      </div>
    </section>

    <section id="catalog-results" class="section" style="padding-top:36px;scroll-margin-top:86px;">
      <div class="container">
        @if (search || selectedCategory) {
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:16px;font-size:13.5px;color:#475569;">
            <span>Filtered by:</span>
            @if (selectedCategory) { <span class="badge badge--navy">{{ selectedCategory }}</span> }
            @if (search) { <span class="badge badge--success">"{{ search }}"</span> }
            <button type="button" class="btn btn--outline btn--sm" style="padding:4px 12px;font-size:12px;" (click)="clearAll()">Clear Filters</button>
          </div>
        }

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:28px;">
          @for (cat of quickCategories; track cat) {
            <button
              type="button"
              class="btn btn--sm"
              [class.btn--navy]="selectedCategory === cat"
              [class.btn--outline]="selectedCategory !== cat"
              (click)="pickCategory(cat)"
            >
              {{ cat === '' ? 'All' : cat }}
            </button>
          }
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
          <div class="card card__body text-center" style="padding:52px 24px;">
            <p style="color:var(--muted);margin-bottom:18px;">No medicines matched your filter. Submit a quotation enquiry and our trade desk will source it for you.</p>
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn btn--outline btn--sm" (click)="clearAll()">Show All Medicines</button>
              <button type="button" class="btn btn--primary btn--sm" (click)="quote.open({ division: 'PHARMACEUTICALS' })">Request Quotation</button>
            </div>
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
  `,
})
export class CatalogComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  quote = inject(QuoteModalService);

  products = signal<Product[]>([]);
  loading = signal(true);
  search = '';
  selectedCategory = '';

  quickCategories = [
    '',
    'Tablets',
    'Capsules',
    'Syrups and Suspensions',
    'Injections',
    'Antibiotics',
    'Cardiovascular Medicines',
    'Gastrointestinal Medicines',
    'Pain Management Medicines',
    'Dermatology Medicines',
    'Vitamins and Supplements',
  ];

  ngOnInit() {
    this.route.queryParamMap.subscribe((q) => {
      const cat = q.get('category') || '';
      const srch = q.get('search') || '';
      this.selectedCategory = cat;
      this.search = srch;
      this.load();
      if (cat || srch) {
        setTimeout(() => {
          document.getElementById('catalog-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    });
  }

  pickCategory(cat: string) {
    this.selectedCategory = cat;
    this.updateUrlAndLoad();
  }

  applySearch() {
    this.updateUrlAndLoad();
  }

  clearAll() {
    this.search = '';
    this.selectedCategory = '';
    this.updateUrlAndLoad();
  }

  private updateUrlAndLoad() {
    const params = new URLSearchParams();
    if (this.selectedCategory) params.set('category', this.selectedCategory);
    if (this.search.trim()) params.set('search', this.search.trim());
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
    this.load();
  }

  load() {
    this.loading.set(true);
    this.api
      .getProducts({
        division: 'PHARMACEUTICALS',
        category: this.selectedCategory || undefined,
        search: this.search.trim() || undefined,
      })
      .subscribe({
        next: (list) => {
          this.products.set(list);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }
}
