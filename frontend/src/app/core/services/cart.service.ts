import { Injectable, computed, signal } from '@angular/core';
import { CartItem, Product } from '../models/models';

const CART_KEY = 'seva_cart_items';

@Injectable({ providedIn: 'root' })
export class CartService {
  items = signal<CartItem[]>(this.load());

  totalItems = computed(() => this.items().reduce((acc, i) => acc + i.quantity, 0));
  totalAmount = computed(() => this.items().reduce((acc, i) => acc + i.unitPrice * i.quantity, 0));

  private load(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private save(next: CartItem[]) {
    this.items.set(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  }

  addItem(product: Product, quantity = 1, variantLabel?: string, variantPrice?: number): { ok: boolean; message: string } {
    if (product.division === 'PHARMACEUTICALS' || product.isQuotationOnly || !product.directCheckoutAllowed) {
      return {
        ok: false,
        message: 'Pharmaceutical products are quotation-only. Please submit an enquiry instead.',
      };
    }
    const price = variantPrice ?? product.price;
    const current = [...this.items()];
    const idx = current.findIndex((i) => i.productId === product._id && i.variantLabel === variantLabel);
    if (idx > -1) {
      current[idx] = { ...current[idx], quantity: current[idx].quantity + quantity };
    } else {
      current.push({
        productId: product._id,
        slug: product.slug,
        name: product.name,
        division: product.division,
        image: product.images?.[0] || '/images/division-pharma.jpg',
        variantLabel,
        unitPrice: price,
        quantity,
      });
    }
    this.save(current);
    return { ok: true, message: 'Added to cart' };
  }

  updateQuantity(productId: string, variantLabel: string | undefined, quantity: number) {
    if (quantity <= 0) {
      this.removeItem(productId, variantLabel);
      return;
    }
    this.save(
      this.items().map((i) =>
        i.productId === productId && i.variantLabel === variantLabel ? { ...i, quantity } : i,
      ),
    );
  }

  removeItem(productId: string, variantLabel?: string) {
    this.save(this.items().filter((i) => !(i.productId === productId && i.variantLabel === variantLabel)));
  }

  clear() {
    this.save([]);
  }
}
