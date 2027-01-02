export type Division = 'PHARMACEUTICALS';
export type UserRole = 'ADMIN' | 'STAFF' | 'CUSTOMER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyName?: string;
  phone?: string;
  approvalStatus?: 'APPROVED' | 'PENDING' | 'REJECTED';
  licenceVerified?: boolean;
}

export interface ProductVariant {
  label: string;
  price: number;
  stock?: number;
  sku?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  division: Division;
  category: string;
  description: string;
  images: string[];
  price: number;
  wholesalePrice?: number;
  unit?: string;
  stock: number;
  variants: ProductVariant[];
  featured: boolean;
  isActive: boolean;
  isQuotationOnly: boolean;
  directCheckoutAllowed: boolean;
  requiresPrescription: boolean;
  requiresDrugLicence: boolean;
  isRestrictedProduct: boolean;
  genericName?: string;
  brand?: string;
  manufacturer?: string;
  dosageStrength?: string;
  dosageForm?: string;
  packaging?: string;
  origin?: string;
  moq?: string;
}

export interface Enquiry {
  _id: string;
  fullName: string;
  companyName?: string;
  email: string;
  phone: string;
  enquiryType: 'B2B' | 'B2C';
  division: Division;
  productId?: string;
  productName?: string;
  quantity: string;
  city?: string;
  state?: string;
  drugLicenceNumber?: string;
  hasPrescription: boolean;
  message?: string;
  status: 'NEW' | 'REVIEWING' | 'QUOTED' | 'VERIFIED' | 'CLOSED';
  adminNotes?: string;
  quotedAmount?: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  division: Division;
  image: string;
  variantLabel?: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  orderType: 'RETAIL' | 'WHOLESALE';
  city: string;
  state: string;
  pincode: string;
  totalAmount: number;
  status: string;
  paymentStatus?: string;
  inventoryDeducted?: boolean;
  whatsappUrl?: string;
  createdAt: string;
  items: { name: string; quantity: number; unitPrice: number; variantLabel?: string }[];
}
