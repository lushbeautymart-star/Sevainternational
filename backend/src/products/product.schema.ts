import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Division } from '../common/enums/division.enum';

export type ProductDocument = Product & Document;

@Schema({ _id: false })
export class ProductVariant {
  @Prop({ required: true })
  label: string; // e.g., "250g", "500g", "1kg", "10kg Carton"

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ default: 0, min: 0 })
  stock?: number;

  @Prop({ trim: true })
  sku?: string;
}

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ type: String, enum: Division, required: true, index: true })
  division: Division;

  @Prop({ required: true, trim: true, index: true })
  category: string; // e.g., "Tablets", "Capsules", "Antibiotics"

  @Prop({ required: true })
  description: string;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ min: 0, default: 0 })
  price: number; // 0 for quotation-only pharmaceutical formulations

  @Prop({ min: 0, default: 0 })
  wholesalePrice?: number;

  @Prop({ trim: true })
  unit?: string; // e.g., "10x10 Strip", "500g Pouch", "25kg Bag"

  @Prop({ default: 0, min: 0 })
  stock?: number;

  @Prop({ type: [ProductVariant], default: [] })
  variants: ProductVariant[];

  @Prop({ default: false })
  featured: boolean;

  @Prop({ default: true })
  isActive: boolean;

  // --- Regulatory / Compliance Controls (especially Pharmaceuticals) ---
  @Prop({ default: false })
  isQuotationOnly: boolean;

  @Prop({ default: true })
  directCheckoutAllowed: boolean;

  @Prop({ default: false })
  requiresPrescription: boolean;

  @Prop({ default: false })
  requiresDrugLicence: boolean;

  @Prop({ default: false })
  isRestrictedProduct: boolean;

  // --- Pharmaceutical Metadata ---
  @Prop({ trim: true })
  genericName?: string;

  @Prop({ trim: true })
  brand?: string;

  @Prop({ trim: true })
  manufacturer?: string;

  @Prop({ trim: true })
  dosageStrength?: string;

  @Prop({ trim: true })
  dosageForm?: string;

  // --- Shared Packaging / Origin Metadata ---
  @Prop({ trim: true })
  packaging?: string;

  @Prop({ trim: true })
  origin?: string;

  @Prop({ trim: true })
  moq?: string; // Minimum order quantity for wholesale / B2B
}

export const ProductSchema = SchemaFactory.createForClass(Product);
ProductSchema.index({ division: 1, isActive: 1, featured: -1, createdAt: -1 });
ProductSchema.index({ category: 1, division: 1, isActive: 1 });
ProductSchema.index({ name: 'text', category: 'text', genericName: 'text', description: 'text' });
