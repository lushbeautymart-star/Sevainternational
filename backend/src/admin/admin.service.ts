import { Injectable } from '@nestjs/common';
import { ProductsService } from '../products/products.service';
import { EnquiriesService } from '../enquiries/enquiries.service';
import { OrdersService } from '../orders/orders.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class AdminService {
  constructor(
    private productsService: ProductsService,
    private enquiriesService: EnquiriesService,
    private ordersService: OrdersService,
    private usersService: UsersService,
  ) {}

  async getDashboardStats() {
    const [productsByDivision, inventory, enquiries, orders, totalUsers, pendingSubAdmins] =
      await Promise.all([
        this.productsService.getStatsByDivision(),
        this.productsService.getInventorySummary(),
        this.enquiriesService.getStats(),
        this.ordersService.getStats(),
        this.usersService.countAll(),
        this.usersService.countPendingSubAdmins(),
      ]);
    return {
      productsByDivision,
      totalProducts: Object.values(productsByDivision).reduce((a: number, b: any) => a + Number(b), 0),
      inventory,
      enquiries,
      orders,
      totalUsers,
      pendingSubAdmins,
    };
  }

  listSubAdmins() {
    return this.usersService.listSubAdmins();
  }

  approveSubAdmin(id: string, status: 'APPROVED' | 'REJECTED') {
    return this.usersService.updateApprovalStatus(id, status);
  }
}
