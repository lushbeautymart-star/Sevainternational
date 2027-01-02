import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page-hero" style="padding:76px 0;">
      <img class="page-hero__bg" src="/images/hero-pharma-trade.jpg" alt="About Seva International">
      <div class="page-hero__overlay"></div>
      <div class="container">
        <div class="page-hero__content">
          <div class="eyebrow eyebrow--light">About Us</div>
          <h1 class="page-hero__title">{{ env.company.name }}</h1>
          <p class="page-hero__text">Headquartered in Dhantoli, Nagpur, Maharashtra — dedicated exclusively to quality-focused pharmaceutical sourcing and compliant India-wide supply.</p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid-2" style="align-items:center;">
          <div>
            <div class="eyebrow">Our Focus</div>
            <h2 class="section-title">Dedicated to Pharmaceutical Excellence &amp; Compliance</h2>
            <p style="color:var(--muted);">Seva International Pvt. Ltd. connects licensed pharmacies, hospitals, clinics, distributors, and verified B2C enquiries with reliable pharmaceutical formulations across India.</p>
            <p style="color:var(--muted);">All medicines are handled strictly on a <strong>quotation-based workflow</strong>. Direct online checkout and unverified payments are disabled to uphold drug licence verification, prescription compliance, and patient safety standards.</p>
            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:20px;">
              <a routerLink="/pharmaceuticals" class="btn btn--navy">Explore Medicines Catalogue</a>
              <a routerLink="/contact" class="btn btn--outline">Contact Our Team</a>
            </div>
          </div>
          <div class="card">
            <img src="/images/division-pharma.jpg" alt="Pharmaceutical Sourcing" style="width:100%;aspect-ratio:4/3;object-fit:cover;" />
          </div>
        </div>
      </div>
    </section>
  `,
})
export class AboutComponent {
  env = environment;
}
