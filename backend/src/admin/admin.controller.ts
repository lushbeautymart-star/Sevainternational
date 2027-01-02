import { BadRequestException, Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { Types } from 'mongoose';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Roles(Role.ADMIN, Role.STAFF)
  @Get('stats')
  getStats() {
    return this.adminService.getDashboardStats();
  }

  /** Sub-Admin approval endpoints — STRICTLY Primary ADMIN only */
  @Roles(Role.ADMIN)
  @Get('sub-admins')
  listSubAdmins() {
    return this.adminService.listSubAdmins();
  }

  @Roles(Role.ADMIN)
  @Patch('sub-admins/:id/approval')
  approveSubAdmin(
    @Param('id') id: string,
    @Body() body: { status: 'APPROVED' | 'REJECTED' },
  ) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid user ID.');
    }
    if (body.status !== 'APPROVED' && body.status !== 'REJECTED') {
      throw new BadRequestException('Status must be APPROVED or REJECTED.');
    }
    return this.adminService.approveSubAdmin(id, body.status);
  }
}
