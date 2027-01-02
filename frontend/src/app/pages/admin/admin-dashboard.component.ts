import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Enquiry, Order, Product } from '../../core/models/models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [DecimalPipe, DatePipe, FormsModule, ReactiveFormsModule],
  template: `
    <section class="section--sm bg-grey" style="min-height:80vh;">
      <div class="container">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;margin-bottom:24px;">
          <div>
            <div class="eyebrow" style="margin-bottom:4px;">
              {{ auth.isPrimaryAdmin() ? 'Primary Admin Console' : 'Sub-Admin Console' }}
            </div>
            <h1 style="margin:0;font-size:28px;">Pharma Dashboard &bull; CRM &bull; Inventory</h1>
          </div>
          <div style="display:flex;gap:10px;align-items:center;">
            <span class="badge badge--navy">{{ auth.currentUser()?.role }}</span>
            <span style="font-size:13.5px;color:var(--muted);">{{ auth.currentUser()?.email }}</span>
            <button type="button" class="btn btn--outline btn--sm" (click)="logout()">Sign Out</button>
          </div>
        </div>

        @if (msg()) { <div class="alert alert--success">{{ msg() }}</div> }

        <!-- TABS -->
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:24px;">
          <button type="button" class="btn btn--sm" [class.btn--navy]="tab() === 'dashboard'" [class.btn--outline]="tab() !== 'dashboard'" (click)="tab.set('dashboard')">Dashboard</button>
          <button type="button" class="btn btn--sm" [class.btn--navy]="tab() === 'crm'" [class.btn--outline]="tab() !== 'crm'" (click)="tab.set('crm')">CRM (WhatsApp) ({{ enquiries().length }})</button>
          <button type="button" class="btn btn--sm" [class.btn--navy]="tab() === 'inventory'" [class.btn--outline]="tab() !== 'inventory'" (click)="tab.set('inventory')">Inventory &amp; Stocks ({{ products().length }})</button>
          <button type="button" class="btn btn--sm" [class.btn--navy]="tab() === 'orders'" [class.btn--outline]="tab() !== 'orders'" (click)="tab.set('orders')">Orders ({{ orders().length }})</button>
          @if (auth.isPrimaryAdmin()) {
            <button type="button" class="btn btn--sm" [class.btn--navy]="tab() === 'subadmins'" [class.btn--outline]="tab() !== 'subadmins'" (click)="tab.set('subadmins')">
              Sub-Admins ({{ subAdmins().length }})
            </button>
          }
        </div>

        <!-- 1. DASHBOARD TAB -->
        @if (tab() === 'dashboard') {
          <div class="grid-4" style="margin-bottom:24px;">
            <div class="card card__body">
              <div class="kpi-lbl">Total Medicines</div>
              <div class="kpi-val">{{ stats()?.totalProducts ?? 0 }}</div>
            </div>
            <div class="card card__body">
              <div class="kpi-lbl">CRM Enquiries</div>
              <div class="kpi-val" style="color:var(--emerald);">{{ stats()?.enquiries?.total ?? 0 }}</div>
            </div>
            <div class="card card__body">
              <div class="kpi-lbl">Pending Orders</div>
              <div class="kpi-val" style="color:var(--gold-dark);">{{ stats()?.orders?.pendingOrders ?? 0 }}</div>
            </div>
            <div class="card card__body">
              <div class="kpi-lbl">Low Stock (&le;15)</div>
              <div class="kpi-val" style="color:var(--gold-dark);">{{ stats()?.inventory?.lowStockCount ?? 0 }}</div>
            </div>
          </div>

          <div class="grid-3">
            <div class="card card__body">
              <div class="kpi-lbl">Out of Stock Medicines</div>
              <div class="kpi-val" style="color:var(--danger);">{{ stats()?.inventory?.outOfStockCount ?? 0 }}</div>
              <button type="button" class="btn btn--outline btn--sm" (click)="tab.set('inventory')">Manage Stock</button>
            </div>
            <div class="card card__body">
              <div class="kpi-lbl">WhatsApp CRM Follow-Ups</div>
              <div class="kpi-val" style="color:var(--emerald);">{{ enquiries().length }}</div>
              <button type="button" class="btn btn--outline btn--sm" (click)="tab.set('crm')">Open CRM</button>
            </div>
            @if (auth.isPrimaryAdmin()) {
              <div class="card card__body">
                <div class="kpi-lbl">Pending Sub-Admin Approvals</div>
                <div class="kpi-val" style="color:var(--navy);">{{ stats()?.pendingSubAdmins ?? 0 }}</div>
                <button type="button" class="btn btn--navy btn--sm" (click)="tab.set('subadmins')">Review Requests</button>
              </div>
            }
          </div>
        }

        <!-- 2. CRM (WITH LIVE WHATSAPP INBOX) TAB -->
        @if (tab() === 'crm') {
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              @if (waStatus()?.configured) {
                <span class="badge badge--success">WhatsApp Cloud API Connected</span>
              } @else {
                <span class="badge badge--warn">Meta Cloud API Setup Pending (.env)</span>
              }
              <button type="button" class="btn btn--navy btn--sm" (click)="showAddLead.set(!showAddLead())">
                {{ showAddLead() ? 'Cancel' : '+ Add CRM Lead' }}
              </button>
            </div>
            <div style="display:flex;gap:8px;">
              <a href="https://wa.me/919119595951" target="_blank" rel="noopener" class="btn btn--outline btn--sm">WhatsApp App</a>
              <button type="button" class="btn btn--outline btn--sm" (click)="refreshAll(); refreshWhatsApp()">Refresh</button>
            </div>
          </div>

          <!-- LIVE WHATSAPP INBOX SPLIT PANE -->
          <div class="wa-inbox card" style="margin-bottom:22px;">
            <div class="wa-sidebar">
              <div style="padding:12px;border-bottom:1px solid var(--border);background:var(--grey);">
                <div style="font-size:12px;font-weight:700;color:var(--navy);text-transform:uppercase;margin-bottom:8px;">WhatsApp Chats ({{ waConversations().length }})</div>
                <div style="display:flex;gap:6px;">
                  <input class="form-input" style="padding:7px 9px;font-size:12.5px;" [(ngModel)]="newWaPhone" placeholder="Start chat: 9198XXXXXXXX" />
                  <button type="button" class="btn btn--primary btn--sm" style="padding:6px 10px;" (click)="startNewWaChat()">Go</button>
                </div>
              </div>
              <div style="overflow-y:auto;max-height:330px;">
                @for (c of waConversations(); track c.phone) {
                  <button
                    type="button"
                    class="wa-thread"
                    [class.is-active]="selectedWaPhone() === c.phone"
                    (click)="openWaThread(c.phone, c.contactName)"
                  >
                    <div style="display:flex;justify-content:space-between;gap:6px;">
                      <strong style="font-size:13.5px;color:var(--navy);">{{ c.contactName || c.phone }}</strong>
                      <span style="font-size:11px;color:var(--muted);">{{ c.messageCount }}</span>
                    </div>
                    <div style="font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">
                      {{ c.lastDirection === 'OUTBOUND' ? 'You: ' : '' }}{{ c.lastMessage }}
                    </div>
                  </button>
                } @empty {
                  <div style="padding:26px 16px;text-align:center;font-size:13px;color:var(--muted);">
                    No WhatsApp threads yet.<br>Enter a phone number above or wait for incoming webhook messages.
                  </div>
                }
              </div>
            </div>

            <div class="wa-chat">
              <div style="padding:12px 16px;border-bottom:1px solid var(--border);background:var(--navy);color:#fff;display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <strong style="font-size:14.5px;">{{ selectedWaName() || selectedWaPhone() || 'Select a conversation' }}</strong>
                  @if (selectedWaPhone()) {
                    <div style="font-size:11.5px;color:rgba(255,255,255,0.75);">+{{ selectedWaPhone() }}</div>
                  }
                </div>
                @if (selectedWaPhone()) {
                  <a [href]="'https://wa.me/' + selectedWaPhone()" target="_blank" rel="noopener" style="color:var(--gold);font-size:12px;font-weight:700;">Open in App &rarr;</a>
                }
              </div>

              <div class="wa-messages">
                @if (!selectedWaPhone()) {
                  <div style="margin:auto;text-align:center;color:var(--muted);font-size:14px;padding:20px;">
                    Select a chat on the left, click <strong>Chat</strong> on any lead below, or enter a number to start messaging.
                  </div>
                } @else {
                  @for (m of waMessages(); track m._id) {
                    <div class="wa-bubble" [class.wa-bubble--out]="m.direction === 'OUTBOUND'">
                      <div>{{ m.body }}</div>
                      <div style="font-size:10.5px;opacity:0.72;margin-top:4px;text-align:right;">
                        {{ m.createdAt | date:'shortTime' }} &bull; {{ m.status }}
                      </div>
                    </div>
                  } @empty {
                    <div style="margin:auto;color:var(--muted);font-size:13px;">No messages yet. Send the first message below.</div>
                  }
                }
              </div>

              @if (selectedWaPhone()) {
                <form (ngSubmit)="sendWaReply()" style="display:flex;gap:8px;padding:12px;border-top:1px solid var(--border);background:#fff;">
                  <input class="form-input" [(ngModel)]="waReplyText" name="waReply" placeholder="Type WhatsApp message..." style="flex:1;" />
                  <button type="submit" class="btn btn--primary btn--sm" [disabled]="!waReplyText.trim()">Send</button>
                </form>
              }
            </div>
          </div>

          @if (showAddLead()) {
            <div class="card card__body" style="margin-bottom:18px;">
              <h3 style="margin-bottom:12px;">Add Lead / WhatsApp Enquiry</h3>
              <form [formGroup]="leadForm" (ngSubmit)="createLead()">
                <div class="form-grid">
                  <div class="form-field"><label class="form-label">Full Name *</label><input class="form-input" formControlName="fullName"></div>
                  <div class="form-field"><label class="form-label">Pharmacy / Company</label><input class="form-input" formControlName="companyName"></div>
                  <div class="form-field"><label class="form-label">Email *</label><input class="form-input" type="email" formControlName="email"></div>
                  <div class="form-field"><label class="form-label">WhatsApp / Phone *</label><input class="form-input" formControlName="phone" placeholder="+91 9XXXXXXXXX"></div>
                  <div class="form-field"><label class="form-label">Medicine Name *</label><input class="form-input" formControlName="productName"></div>
                  <div class="form-field"><label class="form-label">Quantity *</label><input class="form-input" formControlName="quantity" placeholder="e.g., 100 Boxes"></div>
                  <div class="form-field">
                    <label class="form-label">Enquiry Type *</label>
                    <select class="form-select" formControlName="enquiryType">
                      <option value="B2B">B2B</option>
                      <option value="B2C">B2C</option>
                    </select>
                  </div>
                  <div class="form-field"><label class="form-label">Drug Licence No.</label><input class="form-input" formControlName="drugLicenceNumber"></div>
                  <div class="form-field form-field--full">
                    <button type="submit" class="btn btn--primary btn--sm" [disabled]="leadForm.invalid">Save Lead to CRM</button>
                  </div>
                </div>
              </form>
            </div>
          }

          <div class="data-table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Date</th><th>Lead / Pharmacy</th><th>Medicine</th><th>Qty</th><th>Licence / Rx</th><th>WhatsApp / Contact</th><th>Status</th></tr>
              </thead>
              <tbody>
                @for (e of enquiries(); track e._id) {
                  <tr>
                    <td>{{ e.createdAt | date:'shortDate' }}</td>
                    <td><strong>{{ e.fullName }}</strong><div style="font-size:12px;color:var(--muted);">{{ e.companyName || e.enquiryType }}</div></td>
                    <td><span class="badge badge--navy">{{ e.enquiryType }}</span><div style="font-size:13px;margin-top:3px;">{{ e.productName || '-' }}</div></td>
                    <td>{{ e.quantity }}</td>
                    <td style="font-size:12.5px;">{{ e.drugLicenceNumber || 'N/A' }} @if (e.hasPrescription) { <span class="badge badge--success">Rx</span> }</td>
                    <td>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button type="button" class="btn btn--primary btn--sm" style="padding:5px 10px;font-size:12px;" (click)="openWaThread(e.phone, e.fullName)">Chat</button>
                        <a [href]="crmWhatsAppUrl(e)" target="_blank" rel="noopener" class="btn btn--outline btn--sm" style="padding:5px 10px;font-size:12px;">App</a>
                        <a [href]="'mailto:' + e.email" class="btn btn--outline btn--sm" style="padding:5px 10px;font-size:12px;">Email</a>
                      </div>
                      <div style="font-size:11.5px;color:var(--muted);margin-top:3px;">{{ e.phone }}</div>
                    </td>
                    <td>
                      <select class="form-select" style="padding:6px 8px;width:auto;" [ngModel]="e.status" (ngModelChange)="updateEnquiry(e._id, $event)">
                        <option value="NEW">NEW</option>
                        <option value="REVIEWING">REVIEWING</option>
                        <option value="QUOTED">QUOTED</option>
                        <option value="VERIFIED">VERIFIED</option>
                        <option value="CLOSED">CLOSED</option>
                      </select>
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="7" style="text-align:center;color:var(--muted);padding:28px;">No CRM enquiries yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        }

        <!-- 3. INVENTORY & STOCKS TAB -->
        @if (tab() === 'inventory') {
          <div class="card card__body" style="margin-bottom:22px;">
            <h3 style="margin-bottom:10px;">Add New Pharmaceutical Product</h3>
            <p style="font-size:13px;color:var(--muted);margin-bottom:14px;">All medicines are automatically locked as <strong>quotation-only</strong> with direct online checkout disabled.</p>
            <form [formGroup]="productForm" (ngSubmit)="createProduct()">
              <div class="form-grid">
                <div class="form-field"><label class="form-label">Medicine Name *</label><input class="form-input" formControlName="name" placeholder="e.g., Azithromycin 500mg Tablets"></div>
                <div class="form-field">
                  <label class="form-label">Category *</label>
                  <select class="form-select" formControlName="category">
                    @for (cat of categories; track cat) {
                      <option [value]="cat">{{ cat }}</option>
                    }
                  </select>
                </div>
                <div class="form-field"><label class="form-label">Generic Name</label><input class="form-input" formControlName="genericName"></div>
                <div class="form-field"><label class="form-label">Dosage Strength</label><input class="form-input" formControlName="dosageStrength" placeholder="500mg / 20ml"></div>
                <div class="form-field"><label class="form-label">Dosage Form</label><input class="form-input" formControlName="dosageForm" placeholder="Tablet / Capsule / Vial"></div>
                <div class="form-field"><label class="form-label">Initial Stock Qty</label><input class="form-input" type="number" formControlName="stock"></div>
                <div class="form-field"><label class="form-label">Packaging</label><input class="form-input" formControlName="packaging" placeholder="10x10 Strip Box"></div>
                <div class="form-field"><label class="form-label">MOQ</label><input class="form-input" formControlName="moq" placeholder="100 Boxes"></div>
                <div class="form-field form-field--full"><label class="form-label">Description *</label><textarea class="form-textarea" style="min-height:68px;" formControlName="description"></textarea></div>
                <div class="form-field form-field--full">
                  <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:var(--navy);cursor:pointer;">
                    <input type="checkbox" formControlName="requiresPrescription">
                    Requires valid prescription (Rx)
                  </label>
                </div>
                <div class="form-field form-field--full">
                  <label class="form-label">Product Image (JPG / PNG / WEBP, max 5 MB)</label>
                  <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
                    <input type="file" accept="image/jpeg,image/png,image/webp" class="form-input" style="max-width:340px;padding:8px;" (change)="onProductImageSelected($event)" />
                    @if (uploadingImage()) {
                      <span style="font-size:13px;color:var(--emerald);font-weight:600;">Uploading image...</span>
                    }
                    @if (uploadedImageUrl()) {
                      <img [src]="api.resolveImageUrl(uploadedImageUrl())" alt="Preview" style="width:68px;height:52px;object-fit:cover;border-radius:6px;border:1px solid var(--border);" />
                      <button type="button" class="btn btn--outline btn--sm" (click)="uploadedImageUrl.set('')">Remove</button>
                    }
                  </div>
                </div>
                <div class="form-field form-field--full">
                  <button type="submit" class="btn btn--primary" [disabled]="productForm.invalid || uploadingImage()">Add Medicine</button>
                </div>
              </div>
            </form>
          </div>

          <div class="data-table-wrap">
            <table class="data-table" style="min-width:980px;">
              <thead>
                <tr>
                  <th style="min-width:260px;">Medicine</th>
                  <th>Category</th>
                  <th>Storefront</th>
                  <th>Availability</th>
                  <th>Stock Qty</th>
                  <th style="min-width:165px;">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (p of products(); track p._id) {
                  <tr [style.opacity]="p.isActive ? '1' : '0.68'">
                    <td>
                      <div style="display:flex;align-items:center;gap:12px;">
                        <img [src]="api.resolveImageUrl(p.images[0])" [alt]="p.name" style="width:48px;height:38px;object-fit:cover;border-radius:6px;border:1px solid var(--border);flex-shrink:0;" />
                        <div>
                          <strong style="display:block;line-height:1.3;">{{ p.name }}</strong>
                          <div style="font-size:12px;color:var(--muted);">{{ p.genericName || p.dosageForm || '-' }}</div>
                        </div>
                      </div>
                    </td>
                    <td><span class="badge badge--navy" style="font-size:10.5px;">{{ p.category }}</span></td>
                    <td>
                      @if (p.isActive) {
                        <span class="badge badge--success">Visible</span>
                      } @else {
                        <span class="badge badge--danger">Hidden</span>
                      }
                    </td>
                    <td>
                      @if ((p.stock || 0) <= 0) {
                        <span class="badge badge--danger">Out of Stock</span>
                      } @else if ((p.stock || 0) <= 15) {
                        <span class="badge badge--warn">Low Stock</span>
                      } @else {
                        <span class="badge badge--success">Available</span>
                      }
                    </td>
                    <td>
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:nowrap;">
                        <input
                          type="number" min="0" class="form-input"
                          style="width:82px;padding:6px 8px;"
                          [ngModel]="stockDrafts[p._id]"
                          (ngModelChange)="stockDrafts[p._id] = $event"
                        />
                        <button type="button" class="btn btn--navy btn--sm" (click)="saveStock(p)">Save</button>
                      </div>
                    </td>
                    <td>
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:nowrap;">
                        <button
                          type="button"
                          class="btn btn--sm"
                          [class.btn--outline]="p.isActive"
                          [class.btn--primary]="!p.isActive"
                          (click)="toggleVisibility(p)"
                        >
                          {{ p.isActive ? 'Hide' : 'Show' }}
                        </button>
                        @if (auth.isPrimaryAdmin()) {
                          <button type="button" class="btn btn--danger btn--sm" (click)="deleteProduct(p._id)">Delete</button>
                        }
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }

        <!-- 4. ORDERS TAB -->
        @if (tab() === 'orders') {
          <div class="alert alert--gold" style="margin-bottom:18px;">
            <strong>Auto-Inventory Rule:</strong> Setting an order status to <strong>CONFIRMED</strong> automatically deducts ordered quantities from <strong>Inventory &amp; Stocks</strong> (once per order).
          </div>
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Order #</th><th>Customer</th><th>Total</th><th>Stock Sync</th><th>WhatsApp</th><th>Status</th></tr></thead>
              <tbody>
                @for (o of orders(); track o._id) {
                  <tr>
                    <td><strong>{{ o.orderNumber }}</strong><div style="font-size:11.5px;color:var(--muted);">{{ o.createdAt | date:'shortDate' }}</div></td>
                    <td>{{ o.customerName }}<div style="font-size:12px;color:var(--muted);">{{ o.customerPhone }} &bull; {{ o.city }}</div></td>
                    <td><strong>&#8377;{{ o.totalAmount | number:'1.0-0' }}</strong></td>
                    <td>
                      @if (o.inventoryDeducted) {
                        <span class="badge badge--success">Deducted</span>
                      } @else {
                        <span class="badge badge--warn">Pending</span>
                      }
                    </td>
                    <td>
                      @if (o.whatsappUrl) {
                        <a [href]="o.whatsappUrl" target="_blank" rel="noopener" class="btn btn--primary btn--sm" style="padding:5px 10px;font-size:12px;">Open WA</a>
                      }
                    </td>
                    <td>
                      <select class="form-select" style="padding:6px 8px;width:auto;" [ngModel]="o.status" (ngModelChange)="updateOrder(o._id, $event)">
                        <option value="PENDING">PENDING</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="PACKED">PACKED</option>
                        <option value="DISPATCHED">DISPATCHED</option>
                        <option value="DELIVERED">DELIVERED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="6" style="text-align:center;color:var(--muted);padding:28px;">No orders yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        }

        <!-- 5. SUB-ADMINS TAB (PRIMARY ADMIN ONLY) -->
        @if (tab() === 'subadmins' && auth.isPrimaryAdmin()) {
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                @for (u of subAdmins(); track u._id) {
                  <tr>
                    <td><strong>{{ u.name }}</strong></td>
                    <td>{{ u.email }}</td>
                    <td>{{ u.phone || '-' }}</td>
                    <td>
                      <span class="badge"
                        [class.badge--success]="u.approvalStatus === 'APPROVED'"
                        [class.badge--warn]="u.approvalStatus === 'PENDING'"
                        [class.badge--danger]="u.approvalStatus === 'REJECTED'"
                      >{{ u.approvalStatus }}</span>
                    </td>
                    <td>
                      <div style="display:flex;gap:8px;">
                        @if (u.approvalStatus !== 'APPROVED') {
                          <button type="button" class="btn btn--primary btn--sm" (click)="setSubAdminApproval(u._id, 'APPROVED')">Approve</button>
                        }
                        @if (u.approvalStatus !== 'REJECTED') {
                          <button type="button" class="btn btn--danger btn--sm" (click)="setSubAdminApproval(u._id, 'REJECTED')">Reject</button>
                        }
                      </div>
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="5" style="text-align:center;color:var(--muted);padding:28px;">No sub-admin requests yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .kpi-lbl { font-size: 12px; color: var(--muted); font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px; }
    .kpi-val { font-family: var(--font-heading); font-size: 30px; font-weight: 800; color: var(--navy); margin-bottom: 8px; }
    .wa-inbox { display: grid; grid-template-columns: 300px 1fr; min-height: 410px; }
    .wa-sidebar { border-right: 1px solid var(--border); display: flex; flex-direction: column; background: #fff; }
    .wa-thread { width: 100%; text-align: left; padding: 12px 14px; border: 0; border-bottom: 1px solid var(--border); background: transparent; cursor: pointer; }
    .wa-thread:hover, .wa-thread.is-active { background: var(--emerald-light); }
    .wa-chat { display: flex; flex-direction: column; background: #f0f4f7; min-height: 410px; }
    .wa-messages { flex: 1; padding: 16px; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; max-height: 310px; }
    .wa-bubble { max-width: 74%; align-self: flex-start; background: #fff; color: var(--text); padding: 10px 14px; border-radius: 12px; box-shadow: 0 1px 4px rgba(16,43,70,0.08); font-size: 13.5px; }
    .wa-bubble--out { align-self: flex-end; background: var(--emerald); color: #fff; }
    @media (max-width: 820px) { .wa-inbox { grid-template-columns: 1fr; } .wa-sidebar { border-right: 0; border-bottom: 1px solid var(--border); } }
  `],
})
export class AdminDashboardComponent implements OnInit {
  api = inject(ApiService);
  auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  tab = signal<'dashboard' | 'crm' | 'inventory' | 'orders' | 'subadmins'>('dashboard');
  stats = signal<any>(null);
  enquiries = signal<Enquiry[]>([]);
  products = signal<Product[]>([]);
  orders = signal<Order[]>([]);
  subAdmins = signal<any[]>([]);
  showAddLead = signal(false);
  uploadingImage = signal(false);
  uploadedImageUrl = signal('');
  waStatus = signal<{ configured: boolean; webhookReady: boolean; graphVersion: string } | null>(null);
  waConversations = signal<any[]>([]);
  waMessages = signal<any[]>([]);
  selectedWaPhone = signal('');
  selectedWaName = signal('');
  newWaPhone = '';
  waReplyText = '';
  stockDrafts: Record<string, number> = {};
  msg = signal('');

  leadForm = this.fb.group({
    fullName: ['', Validators.required],
    companyName: [''],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    enquiryType: ['B2B', Validators.required],
    division: ['PHARMACEUTICALS', Validators.required],
    productName: ['', Validators.required],
    quantity: ['', Validators.required],
    drugLicenceNumber: [''],
  });

  categories = [
    'Tablets',
    'Capsules',
    'Syrups and Suspensions',
    'Injections',
    'Antibiotics',
    'Pain Management Medicines',
    'Dermatology Medicines',
    'Gastrointestinal Medicines',
    'Cardiovascular Medicines',
    'Vitamins and Supplements',
    'Other Pharmaceutical Formulations',
  ];

  productForm = this.fb.group({
    name: ['', Validators.required],
    division: ['PHARMACEUTICALS', Validators.required],
    category: ['Tablets', Validators.required],
    genericName: [''],
    dosageStrength: [''],
    dosageForm: [''],
    stock: [100],
    packaging: [''],
    moq: [''],
    requiresPrescription: [true],
    description: ['', Validators.required],
    featured: [true],
  });

  ngOnInit() {
    this.refreshAll();
  }

  refreshAll() {
    this.api.getDashboardStats().subscribe({ next: (s) => this.stats.set(s) });
    this.api.getEnquiries().subscribe({ next: (e) => this.enquiries.set(e) });
    this.api.getAdminProducts().subscribe({
      next: (p) => {
        this.products.set(p);
        this.stockDrafts = {};
        for (const item of p) this.stockDrafts[item._id] = item.stock ?? 0;
      },
    });
    this.api.getOrders().subscribe({ next: (o) => this.orders.set(o) });
    if (this.auth.isPrimaryAdmin()) {
      this.api.getSubAdmins().subscribe({ next: (u) => this.subAdmins.set(u) });
    }
    this.refreshWhatsApp();
  }

  refreshWhatsApp() {
    this.api.getWhatsAppStatus().subscribe({ next: (s) => this.waStatus.set(s) });
    this.api.getWhatsAppConversations().subscribe({ next: (c) => this.waConversations.set(c) });
    if (this.selectedWaPhone()) {
      this.api.getWhatsAppMessages(this.selectedWaPhone()).subscribe({
        next: (m) => this.waMessages.set(m),
      });
    }
  }

  normalizeWaPhone(phone: string): string {
    const digits = (phone || '').replace(/[^0-9]/g, '');
    return digits.length === 10 ? `91${digits}` : digits;
  }

  startNewWaChat() {
    const clean = this.normalizeWaPhone(this.newWaPhone);
    if (!clean) return;
    this.openWaThread(clean, clean);
    this.newWaPhone = '';
  }

  openWaThread(phone: string, name?: string) {
    const clean = this.normalizeWaPhone(phone);
    if (!clean) return;
    this.selectedWaPhone.set(clean);
    this.selectedWaName.set(name || clean);
    this.api.getWhatsAppMessages(clean).subscribe({
      next: (m) => this.waMessages.set(m),
    });
  }

  sendWaReply() {
    const phone = this.selectedWaPhone();
    const text = this.waReplyText.trim();
    if (!phone || !text) return;
    this.api.sendWhatsAppMessage(phone, text, this.selectedWaName()).subscribe({
      next: (saved) => {
        this.waReplyText = '';
        this.waMessages.update((list) => [...list, saved]);
        this.refreshWhatsApp();
        if (saved.status === 'QUEUED_NO_TOKEN') {
          this.flash('Saved in CRM inbox (add WHATSAPP_PHONE_NUMBER_ID & WHATSAPP_ACCESS_TOKEN in .env to deliver live via Meta).');
        }
      },
    });
  }

  crmWhatsAppUrl(e: Enquiry): string {
    const cleanPhone = (e.phone || '').replace(/[^0-9]/g, '');
    const withCode = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const text = `Hello ${e.fullName}, regarding your pharmaceutical enquiry for ${e.productName || 'medicines'} (Qty: ${e.quantity}) at Seva International Pvt. Ltd.`;
    return `https://wa.me/${withCode}?text=${encodeURIComponent(text)}`;
  }

  flash(text: string) {
    this.msg.set(text);
    setTimeout(() => this.msg.set(''), 3000);
  }

  updateEnquiry(id: string, status: string) {
    this.api.updateEnquiryStatus(id, { status }).subscribe({
      next: () => {
        this.flash('Enquiry status updated.');
        this.refreshAll();
      },
    });
  }

  createLead() {
    if (this.leadForm.invalid) return;
    this.api.submitEnquiry(this.leadForm.value as any).subscribe({
      next: () => {
        this.flash('CRM lead added! Click WhatsApp to message the customer.');
        this.leadForm.reset({ enquiryType: 'B2B', division: 'PHARMACEUTICALS' });
        this.showAddLead.set(false);
        this.refreshAll();
      },
    });
  }

  updateOrder(id: string, status: string) {
    this.api.updateOrderStatus(id, status).subscribe({
      next: () => {
        this.flash(status === 'CONFIRMED' ? 'Order confirmed & inventory stock updated!' : 'Order status updated.');
        this.refreshAll();
      },
    });
  }

  saveStock(p: Product) {
    const newStock = Number(this.stockDrafts[p._id] ?? p.stock ?? 0);
    this.api.updateProductStock(p._id, newStock).subscribe({
      next: () => {
        this.flash(`Stock updated for "${p.name}" → ${newStock}`);
        this.refreshAll();
      },
    });
  }

  toggleVisibility(p: Product) {
    const nextState = !p.isActive;
    this.api.updateProductVisibility(p._id, nextState).subscribe({
      next: () => {
        this.flash(
          nextState
            ? `"${p.name}" is now VISIBLE to customers.`
            : `"${p.name}" is now HIDDEN from customers (kept in Admin).`,
        );
        this.refreshAll();
      },
    });
  }

  onProductImageSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      this.flash('Image must be 5 MB or less.');
      input.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      this.uploadingImage.set(true);
      this.api.uploadProductImage(file.name, dataUrl).subscribe({
        next: (res) => {
          this.uploadedImageUrl.set(res.url);
          this.uploadingImage.set(false);
          this.flash('Image uploaded! Click Add Medicine to save.');
        },
        error: (err) => {
          this.uploadingImage.set(false);
          this.flash(err?.error?.message || 'Image upload failed.');
        },
      });
    };
    reader.readAsDataURL(file);
  }

  createProduct() {
    if (this.productForm.invalid) return;
    const payload: any = { ...this.productForm.value };
    if (this.uploadedImageUrl()) {
      payload.images = [this.uploadedImageUrl()];
    }
    this.api.createProduct(payload).subscribe({
      next: () => {
        this.flash('Medicine saved to inventory!');
        this.uploadedImageUrl.set('');
        this.productForm.reset({ division: 'PHARMACEUTICALS', category: 'Tablets', stock: 100, requiresPrescription: true, featured: true });
        this.refreshAll();
      },
    });
  }

  deleteProduct(id: string) {
    if (!confirm('Delete this medicine?')) return;
    this.api.deleteProduct(id).subscribe({
      next: () => {
        this.flash('Medicine deleted.');
        this.refreshAll();
      },
    });
  }

  setSubAdminApproval(id: string, status: 'APPROVED' | 'REJECTED') {
    this.api.updateSubAdminApproval(id, status).subscribe({
      next: () => {
        this.flash(`Sub-admin ${status.toLowerCase()}.`);
        this.refreshAll();
      },
    });
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
