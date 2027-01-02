import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../core/models/models';
import { ApiService } from '../../../core/services/api.service';
import { QuoteModalService } from '../../../core/services/quote-modal.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="card card--hover" style="display:flex;flex-direction:column;height:100%;">
      <a [routerLink]="['/products', product.slug]" style="position:relative;aspect-ratio:4/3;background:var(--grey);overflow:hidden;display:block;">
        <img
          [src]="api.resolveImageUrl(product.images[0])"
          [alt]="product.name"
          style="width:100%;height:100%;object-fit:cover;"
          loading="lazy"
          decoding="async"
        />
        <div style="position:absolute;top:12px;left:12px;display:flex;flex-direction:column;gap:5px;">
          <span class="badge badge--navy">{{ product.category }}</span>
          <span class="badge badge--quote">Quotation Only</span>
        </div>
      </a>

      <div class="card__body" style="display:flex;flex-direction:column;flex:1;">
        <div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--emerald);margin-bottom:5px;">
          {{ product.dosageForm || 'Pharmaceutical Formulation' }}
        </div>
        <h3 style="font-size:16.5px;font-weight:700;margin-bottom:6px;line-height:1.3;">
          <a [routerLink]="['/products', product.slug]">{{ product.name }}</a>
        </h3>

        <p style="font-size:13px;color:var(--muted);margin:0 0 12px;line-height:1.45;">
          @if (product.genericName) {
            {{ product.genericName }} @if (product.dosageStrength) { &bull; {{ product.dosageStrength }} }
          } @else {
            {{ product.packaging || product.description.slice(0, 72) }}
          }
        </p>

        <div style="margin-top:auto;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;">
            <span style="font-size:12.5px;font-weight:700;color:var(--gold-dark);">
              {{ product.requiresPrescription ? 'Rx • Licence Verified' : 'B2B & B2C Quote' }}
            </span>
          </div>

          <button
            type="button"
            class="btn btn--navy btn--sm btn--block"
            (click)="quote.open({ division: 'PHARMACEUTICALS', productId: product._id, productName: product.name, requiresLicence: product.requiresDrugLicence, requiresPrescription: product.requiresPrescription })"
          >
            Request Quotation
          </button>
        </div>
      </div>
    </article>
  `,
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  api = inject(ApiService);
  quote = inject(QuoteModalService);
}
