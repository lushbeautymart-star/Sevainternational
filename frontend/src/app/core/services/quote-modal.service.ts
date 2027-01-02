import { Injectable, signal } from '@angular/core';
import { Division } from '../models/models';

export interface QuoteModalState {
  open: boolean;
  division: Division;
  productId?: string;
  productName?: string;
  requiresLicence?: boolean;
  requiresPrescription?: boolean;
}

@Injectable({ providedIn: 'root' })
export class QuoteModalService {
  state = signal<QuoteModalState>({ open: false, division: 'PHARMACEUTICALS' });

  open(opts: Partial<QuoteModalState>) {
    this.state.set({
      open: true,
      division: opts.division ?? 'PHARMACEUTICALS',
      productId: opts.productId,
      productName: opts.productName ?? '',
      requiresLicence: opts.requiresLicence ?? opts.division === 'PHARMACEUTICALS',
      requiresPrescription: opts.requiresPrescription ?? false,
    });
  }

  close() {
    this.state.update((s) => ({ ...s, open: false }));
  }
}
