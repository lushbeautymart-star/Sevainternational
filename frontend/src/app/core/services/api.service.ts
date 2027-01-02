import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Division, Enquiry, Order, Product } from '../models/models';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;
  private productsCache = new Map<string, CacheEntry<Product[]>>();
  private readonly cacheTtlMs = 60_000;

  constructor(private http: HttpClient) {}

  private clearProductsCache() {
    this.productsCache.clear();
  }

  // Products (with 60s client-side cache for instant tab/page switches)
  getProducts(filters?: { division?: Division; category?: string; search?: string; featured?: boolean; limit?: number }): Observable<Product[]> {
    let params = new HttpParams();
    if (filters?.division) params = params.set('division', filters.division);
    if (filters?.category) params = params.set('category', filters.category);
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.featured) params = params.set('featured', 'true');
    if (filters?.limit) params = params.set('limit', String(filters.limit));

    const key = params.toString();
    const cached = this.productsCache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return of(cached.data);
    }

    return this.http.get<Product[]>(`${this.base}/products`, { params }).pipe(
      tap((data) => {
        this.productsCache.set(key, { data, expiresAt: Date.now() + this.cacheTtlMs });
      }),
    );
  }

  getProductBySlug(slug: string) {
    return this.http.get<Product>(`${this.base}/products/${slug}`);
  }

  getAdminProducts() {
    return this.http.get<Product[]>(`${this.base}/products/admin/all`);
  }

  createProduct(data: Partial<Product>) {
    return this.http.post<Product>(`${this.base}/products`, data).pipe(
      tap(() => this.clearProductsCache()),
    );
  }

  updateProduct(id: string, data: Partial<Product>) {
    return this.http.patch<Product>(`${this.base}/products/${id}`, data).pipe(
      tap(() => this.clearProductsCache()),
    );
  }

  deleteProduct(id: string) {
    return this.http.delete(`${this.base}/products/${id}`).pipe(
      tap(() => this.clearProductsCache()),
    );
  }

  updateProductStock(id: string, stock: number, variantLabel?: string) {
    return this.http.patch<Product>(`${this.base}/products/${id}/stock`, { stock, variantLabel }).pipe(
      tap(() => this.clearProductsCache()),
    );
  }

  updateProductVisibility(id: string, isActive: boolean) {
    return this.http.patch<Product>(`${this.base}/products/${id}/visibility`, { isActive }).pipe(
      tap(() => this.clearProductsCache()),
    );
  }

  uploadProductImage(fileName: string, dataUrl: string) {
    return this.http.post<{ url: string }>(`${this.base}/products/upload-image`, {
      fileName,
      dataUrl,
    });
  }

  resolveImageUrl(url?: string): string {
    if (!url) return '/images/division-pharma.jpg';
    if (url.startsWith('/uploads/')) {
      const origin = this.base.replace(/\/api\/?$/, '');
      return `${origin}${url}`;
    }
    return url;
  }

  // Sub-Admin Approvals (Primary ADMIN only)
  getSubAdmins() {
    return this.http.get<any[]>(`${this.base}/admin/sub-admins`);
  }

  updateSubAdminApproval(id: string, status: 'APPROVED' | 'REJECTED') {
    return this.http.patch<any>(`${this.base}/admin/sub-admins/${id}/approval`, { status });
  }

  // Enquiries
  submitEnquiry(data: Partial<Enquiry>) {
    return this.http.post<Enquiry>(`${this.base}/enquiries`, data);
  }

  getEnquiries(division?: Division, status?: string) {
    let params = new HttpParams();
    if (division) params = params.set('division', division);
    if (status) params = params.set('status', status);
    return this.http.get<Enquiry[]>(`${this.base}/enquiries`, { params });
  }

  updateEnquiryStatus(id: string, payload: { status: string; adminNotes?: string; quotedAmount?: string }) {
    return this.http.patch<Enquiry>(`${this.base}/enquiries/${id}/status`, payload);
  }

  // Orders (WhatsApp confirmation — no online payment)
  createOrder(payload: any) {
    return this.http.post<Order>(`${this.base}/orders`, payload);
  }

  getOrders() {
    return this.http.get<Order[]>(`${this.base}/orders`);
  }

  updateOrderStatus(id: string, status: string) {
    return this.http.patch<Order>(`${this.base}/orders/${id}/status`, { status });
  }

  // Admin KPIs
  getDashboardStats() {
    return this.http.get<any>(`${this.base}/admin/stats`);
  }

  // Live WhatsApp Business Cloud API CRM Inbox
  getWhatsAppStatus() {
    return this.http.get<{ configured: boolean; webhookReady: boolean; graphVersion: string }>(
      `${this.base}/whatsapp/status`,
    );
  }

  getWhatsAppConversations() {
    return this.http.get<any[]>(`${this.base}/whatsapp/conversations`);
  }

  getWhatsAppMessages(phone: string) {
    return this.http.get<any[]>(`${this.base}/whatsapp/messages/${encodeURIComponent(phone)}`);
  }

  sendWhatsAppMessage(phone: string, body: string, contactName?: string) {
    return this.http.post<any>(`${this.base}/whatsapp/send`, { phone, body, contactName });
  }
}
