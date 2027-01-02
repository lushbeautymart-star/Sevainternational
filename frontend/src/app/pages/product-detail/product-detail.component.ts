import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { QuoteModalService } from '../../core/services/quote-modal.service';
import { Product } from '../../core/models/models';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="section">
      <div class="container">
        @if (loading()) {
          <div class="grid-2" style="align-items:start;" aria-label="Loading medicine details">
            <div class="skeleton-card"><div class="shimmer skeleton-img"></div></div>
            <div style="display:flex;flex-direction:column;gap:14px;padding:8px 0;">
              <div class="shimmer skeleton-line skeleton-line--sm"></div>
              <div class="shimmer skeleton-line" style="width:76%;height:30px;"></div>
              <div class="shimmer skeleton-line" style="width:100%;"></div>
              <div class="shimmer skeleton-line" style="width:88%;"></div>
              <div class="shimmer skeleton-btn" style="height:46px;margin-top:14px;"></div>
              <div class="shimmer" style="width:100%;height:180px;margin-top:14px;"></div>
            </div>
          </div>
        } @else if (!product()) {
          <div class="alert alert--error">Product not found. <a routerLink="/pharmaceuticals" style="text-decoration:underline;">Return to catalogue</a>.</div>
        } @else {
          <div class="grid-2" style="align-items:start;">
            <div class="card">
              <img [src]="api.resolveImageUrl(product()!.images[0])" [alt]="product()!.name" style="width:100%;aspect-ratio:4/3;object-fit:cover;" />
            </div>

            <div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                <span class="badge badge--navy">{{ product()!.category }}</span>
                <span class="badge badge--quote">Quotation Only</span>
              </div>

              <h1 style="font-size:clamp(26px,3.4vw,36px);">{{ product()!.name }}</h1>
              <p style="color:var(--muted);font-size:15.5px;">{{ product()!.description }}</p>

              <div class="alert alert--gold">
                <strong>Compliance Notice:</strong> Pharmaceutical products are supplied strictly on a <strong>quotation basis</strong>. Direct online checkout and payment are disabled. Valid drug licence (20B/21B) or prescription verification is performed before dispatch where legally applicable.
              </div>

              <button
                type="button"
                class="btn btn--navy btn--lg btn--block"
                (click)="quote.open({ division: 'PHARMACEUTICALS', productId: product()!._id, productName: product()!.name, requiresLicence: product()!.requiresDrugLicence, requiresPrescription: product()!.requiresPrescription })"
              >
                Request Pharmaceutical Quotation
              </button>

              <div class="data-table-wrap" style="margin-top:26px;">
                <table class="data-table" style="min-width:100%;">
                  <tbody>
                    @if (product()!.genericName) { <tr><th>Generic Name</th><td>{{ product()!.genericName }}</td></tr> }
                    @if (product()!.brand) { <tr><th>Brand</th><td>{{ product()!.brand }}</td></tr> }
                    @if (product()!.manufacturer) { <tr><th>Manufacturer</th><td>{{ product()!.manufacturer }}</td></tr> }
                    @if (product()!.dosageStrength) { <tr><th>Dosage Strength</th><td>{{ product()!.dosageStrength }}</td></tr> }
                    @if (product()!.dosageForm) { <tr><th>Dosage Form</th><td>{{ product()!.dosageForm }}</td></tr> }
                    @if (product()!.packaging) { <tr><th>Packaging</th><td>{{ product()!.packaging }}</td></tr> }
                    @if (product()!.moq) { <tr><th>MOQ</th><td>{{ product()!.moq }}</td></tr> }
                    <tr><th>Prescription Required</th><td>{{ product()!.requiresPrescription ? 'Yes (Rx Verified)' : 'Standard Enquiry' }}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        }
      </div>
    </section>
  `,
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  api = inject(ApiService);
  quote = inject(QuoteModalService);

  product = signal<Product | null>(null);
  loading = signal(true);

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') || '';
      this.api.getProductBySlug(slug).subscribe({
        next: (p) => {
          this.product.set(p);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
    });
  }
}
