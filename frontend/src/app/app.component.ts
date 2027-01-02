import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/components/header/header.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { QuoteModalComponent } from './shared/components/quote-modal/quote-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, QuoteModalComponent],
  template: `
    <app-header />
    <main style="min-height: 70vh;">
      <router-outlet />
    </main>
    <app-footer />
    <app-quote-modal />
  `,
})
export class AppComponent implements OnInit {
  private router = inject(Router);

  ngOnInit() {
    const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const isReload = navEntry?.type === 'reload';
    const path = window.location.pathname;
    if (isReload && path !== '/' && !path.startsWith('/admin')) {
      this.router.navigateByUrl('/', { replaceUrl: true });
    }
  }
}
