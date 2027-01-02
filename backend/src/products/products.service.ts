import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from './product.schema';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';
import { Division } from '../common/enums/division.enum';

@Injectable()
export class ProductsService {
  constructor(@InjectModel(Product.name) private productModel: Model<ProductDocument>) {}

  private toSlug(input: string): string {
    return input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  private assertValidObjectId(id: string): void {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid product ID.');
    }
  }

  /** Enforce pharmaceutical quotation-only compliance rules server-side. */
  private applyCompliancePolicy(data: Partial<Product>): Partial<Product> {
    if (data.division === Division.PHARMACEUTICALS) {
      return {
        ...data,
        isQuotationOnly: true,
        directCheckoutAllowed: false,
        requiresDrugLicence: data.requiresDrugLicence ?? true,
        isRestrictedProduct: data.isRestrictedProduct ?? true,
      };
    }
    return {
      ...data,
      isQuotationOnly: false,
      directCheckoutAllowed: true,
    };
  }

  async findAll(query: {
    division?: Division;
    category?: string;
    search?: string;
    featured?: string;
    includeInactive?: boolean;
    limit?: number;
  }) {
    const filter: Record<string, any> = {};
    if (!query.includeInactive) filter.isActive = true;
    if (query.division) filter.division = query.division;
    if (query.category) {
      const cat = query.category.trim();
      const lower = cat.toLowerCase();
      if (lower === 'tablets' || lower === 'tablet') {
        filter.$or = [
          { category: /tablet/i },
          { dosageForm: /tablet/i },
          { name: /tablet/i },
        ];
      } else if (lower === 'capsules' || lower === 'capsule') {
        filter.$or = [
          { category: /capsule/i },
          { dosageForm: /capsule/i },
          { name: /capsule/i },
        ];
      } else if (lower.includes('syrup') || lower.includes('suspension')) {
        filter.$or = [
          { category: /syrup|suspension/i },
          { dosageForm: /syrup|suspension|liquid/i },
          { name: /syrup|suspension/i },
        ];
      } else if (lower === 'injections' || lower === 'injection') {
        filter.$or = [
          { category: /injection/i },
          { dosageForm: /injection|vial|ampoule|parenteral/i },
          { name: /injection|vial/i },
        ];
      } else {
        filter.category = new RegExp(`^${this.escapeRegex(cat)}$`, 'i');
      }
    }
    if (query.featured === 'true') filter.featured = true;
    if (query.search) {
      const rx = new RegExp(this.escapeRegex(query.search.trim()), 'i');
      const searchCond = [
        { name: rx },
        { category: rx },
        { genericName: rx },
        { brand: rx },
        { dosageForm: rx },
        { description: rx },
      ];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchCond }];
        delete filter.$or;
      } else {
        filter.$or = searchCond;
      }
    }

    const q = this.productModel
      .find(filter)
      .sort({ featured: -1, createdAt: -1 })
      .lean();

    if (query.limit && query.limit > 0) {
      q.limit(Math.min(query.limit, 100));
    }

    return q.exec();
  }

  async findBySlug(slug: string) {
    const product = await this.productModel.findOne({ slug: slug.toLowerCase().trim() }).lean().exec();
    if (!product) throw new NotFoundException('Product not found.');
    return product;
  }

  async findById(id: string) {
    this.assertValidObjectId(id);
    const product = await this.productModel.findById(id).lean().exec();
    if (!product) throw new NotFoundException('Product not found.');
    return product;
  }

  /** Batch fetch products in a single MongoDB query (avoids N+1 in OrdersService). */
  async findByIds(ids: string[]) {
    for (const id of ids) {
      this.assertValidObjectId(id);
    }
    return this.productModel.find({ _id: { $in: ids } }).lean().exec();
  }

  async create(dto: CreateProductDto): Promise<ProductDocument> {
    const slug = dto.slug ? this.toSlug(dto.slug) : `${this.toSlug(dto.name)}-${Date.now().toString(36)}`;
    const payload = this.applyCompliancePolicy({ ...dto, slug });
    const created = new this.productModel(payload);
    return created.save();
  }

  async update(id: string, dto: Partial<UpdateProductDto>) {
    const existing = await this.findById(id);
    const mergedDivision = dto.division ?? existing.division;
    const payload = this.applyCompliancePolicy({ ...dto, division: mergedDivision });
    const updated = await this.productModel.findByIdAndUpdate(id, payload, { new: true }).lean().exec();
    if (!updated) throw new NotFoundException('Product not found.');
    return updated;
  }

  async remove(id: string) {
    this.assertValidObjectId(id);
    const deleted = await this.productModel.findByIdAndDelete(id).lean().exec();
    if (!deleted) throw new NotFoundException('Product not found.');
    return { deleted: true, id };
  }

  /** Update stock directly from Admin / Sub-Admin Inventory tab. */
  async setStock(id: string, stock: number, variantLabel?: string) {
    this.assertValidObjectId(id);
    const safeStock = Math.max(0, Math.floor(Number(stock) || 0));
    const product = await this.productModel.findById(id).exec();
    if (!product) throw new NotFoundException('Product not found.');

    if (variantLabel && product.variants?.length) {
      const idx = product.variants.findIndex((v) => v.label === variantLabel);
      if (idx === -1) throw new NotFoundException(`Variant "${variantLabel}" not found.`);
      product.variants[idx].stock = safeStock;
      product.markModified('variants');
    } else {
      product.stock = safeStock;
    }
    await product.save();
    return product.toObject();
  }

  /** Deduct stock automatically when Admin confirms an order (never goes below 0). */
  async deductStock(id: string, quantity: number, variantLabel?: string) {
    if (!Types.ObjectId.isValid(id) || quantity <= 0) return null;
    const product = await this.productModel.findById(id).exec();
    if (!product) return null;

    if (variantLabel && product.variants?.length) {
      const idx = product.variants.findIndex((v) => v.label === variantLabel);
      if (idx !== -1) {
        const current = product.variants[idx].stock ?? 0;
        product.variants[idx].stock = Math.max(0, current - quantity);
        product.markModified('variants');
      }
    }
    const currentMain = product.stock ?? 0;
    product.stock = Math.max(0, currentMain - quantity);
    await product.save();
    return product;
  }

  async getInventorySummary() {
    const [lowStockCount, outOfStockCount] = await Promise.all([
      this.productModel.countDocuments({
        stock: { $gt: 0, $lte: 15 },
      }),
      this.productModel.countDocuments({
        $or: [{ stock: { $lte: 0 } }, { stock: { $exists: false } }],
      }),
    ]);
    return { lowStockCount, outOfStockCount };
  }

  async getStatsByDivision() {
    const counts = await this.productModel.aggregate([
      { $group: { _id: '$division', count: { $sum: 1 } } },
    ]);
    return counts.reduce((acc, row) => ({ ...acc, [row._id]: row.count }), {});
  }
}
