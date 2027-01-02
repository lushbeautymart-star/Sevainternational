import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument, OrderItem } from './order.schema';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto/order.dto';
import { ProductsService } from '../products/products.service';
import { MailService } from '../mail/mail.service';
import { Division, OrderStatus } from '../common/enums/division.enum';

const BUSINESS_WHATSAPP = '919119595951';
const BUSINESS_EMAIL = 'contact.sevainternational@gmail.com';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    private productsService: ProductsService,
    private mailService: MailService,
  ) {}

  private buildWhatsAppUrl(order: {
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    orderType: string;
    shippingAddress: string;
    city: string;
    state: string;
    pincode: string;
    items: OrderItem[];
    totalAmount: number;
  }): string {
    const lines = [
      `Hello Seva International Pvt. Ltd.,`,
      `New Order Request: *${order.orderNumber}*`,
      `Type: ${order.orderType}`,
      ``,
      `*Customer Details*`,
      `Name: ${order.customerName}`,
      `Phone: ${order.customerPhone}`,
      `Email: ${order.customerEmail}`,
      `Address: ${order.shippingAddress}, ${order.city}, ${order.state} - ${order.pincode}`,
      ``,
      `*Items*`,
      ...order.items.map(
        (i) => `- ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ''} x${i.quantity} = Rs.${i.unitPrice * i.quantity}`,
      ),
      ``,
      `*Estimated Total:* Rs.${order.totalAmount}`,
      `Please confirm availability and payment details.`,
    ];
    return `https://wa.me/${BUSINESS_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  async create(dto: CreateOrderDto, userId?: string): Promise<OrderDocument> {
    const uniqueIds = Array.from(new Set(dto.items.map((i) => i.productId)));
    const products = await this.productsService.findByIds(uniqueIds);
    const productMap = new Map(products.map((p) => [p._id.toString(), p]));

    const validatedItems: OrderItem[] = [];
    let totalAmount = 0;

    for (const reqItem of dto.items) {
      const product = productMap.get(reqItem.productId);
      if (!product) {
        throw new NotFoundException(`Product not found: ${reqItem.productId}`);
      }

      // STRICT COMPLIANCE GUARD: Block direct checkout of Pharmaceuticals server-side
      if (
        product.division === Division.PHARMACEUTICALS ||
        product.isQuotationOnly ||
        !product.directCheckoutAllowed
      ) {
        throw new BadRequestException(
          `"${product.name}" is a quotation-only product and cannot be checked out directly. Please submit a B2B/B2C enquiry.`,
        );
      }

      // Stock availability check
      let unitPrice = product.price;
      let availableStock = product.stock ?? 0;
      if (reqItem.variantLabel && product.variants?.length) {
        const matched = product.variants.find((v) => v.label === reqItem.variantLabel);
        if (matched) {
          unitPrice = matched.price;
          if (typeof matched.stock === 'number') availableStock = matched.stock;
        }
      } else if (dto.orderType === 'WHOLESALE' && product.wholesalePrice && product.wholesalePrice > 0) {
        unitPrice = product.wholesalePrice;
      }

      if (availableStock <= 0) {
        throw new BadRequestException(`"${product.name}" is currently out of stock.`);
      }
      if (reqItem.quantity > availableStock) {
        throw new BadRequestException(
          `Only ${availableStock} unit(s) of "${product.name}" currently available in stock.`,
        );
      }

      validatedItems.push({
        productId: product._id.toString(),
        name: product.name,
        division: product.division,
        variantLabel: reqItem.variantLabel,
        quantity: reqItem.quantity,
        unitPrice,
      });

      totalAmount += unitPrice * reqItem.quantity;
    }

    const orderNumber = `SEVA-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;
    const whatsappUrl = this.buildWhatsAppUrl({
      orderNumber,
      customerName: dto.customerName,
      customerEmail: dto.customerEmail,
      customerPhone: dto.customerPhone,
      orderType: dto.orderType,
      shippingAddress: dto.shippingAddress,
      city: dto.city,
      state: dto.state,
      pincode: dto.pincode,
      items: validatedItems,
      totalAmount,
    });

    const order = new this.orderModel({
      ...dto,
      userId,
      orderNumber,
      items: validatedItems,
      totalAmount,
      status: OrderStatus.PENDING,
      paymentStatus: 'WHATSAPP_CONFIRMATION',
      inventoryDeducted: false,
      whatsappUrl,
    });
    const saved = await order.save();

    // Send order notification emails to Business & Customer via SMTP
    const summaryText = `Order Ref: ${orderNumber}\nCustomer: ${dto.customerName} (${dto.customerPhone})\nEmail: ${dto.customerEmail}\nTotal: Rs.${totalAmount}\nWhatsApp: ${whatsappUrl}`;
    await Promise.all([
      this.mailService.sendMail(BUSINESS_EMAIL, `New Order Request ${orderNumber} — Seva International`, summaryText),
      this.mailService.sendMail(dto.customerEmail, `Order Request Received (${orderNumber}) — Seva International`, summaryText),
    ]);

    return saved;
  }

  async findAll() {
    return this.orderModel.find().sort({ createdAt: -1 }).lean().exec();
  }

  async findByUser(userId: string) {
    return this.orderModel.find({ userId }).sort({ createdAt: -1 }).lean().exec();
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid order ID.');
    }
    const existing = await this.orderModel.findById(id).exec();
    if (!existing) throw new NotFoundException('Order not found.');

    // Auto-deduct inventory ONCE when Admin/Sub-Admin confirms an order
    if (dto.status === OrderStatus.CONFIRMED && !existing.inventoryDeducted) {
      for (const item of existing.items) {
        await this.productsService.deductStock(item.productId, item.quantity, item.variantLabel);
      }
      existing.inventoryDeducted = true;
      this.logger.log(`[INVENTORY UPDATED] Deducted stock for confirmed order ${existing.orderNumber}`);
    }

    existing.status = dto.status;
    await existing.save();
    return existing.toObject();
  }

  async getStats() {
    const [totalOrders, pendingOrders, revenueAgg] = await Promise.all([
      this.orderModel.countDocuments().exec(),
      this.orderModel.countDocuments({ status: OrderStatus.PENDING }).exec(),
      this.orderModel.aggregate([
        { $match: { status: { $ne: OrderStatus.CANCELLED } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
    ]);
    return {
      totalOrders,
      pendingOrders,
      totalRevenue: revenueAgg[0]?.total || 0,
    };
  }
}
