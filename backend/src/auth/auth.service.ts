import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import { RegisterDto, LoginDto, ForgotPasswordDto, ResetPasswordDto } from './dto/auth.dto';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByEmailWithPassword(dto.email);
    if (existing) {
      throw new ConflictException('An account with this email already exists.');
    }
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const isSubAdminRequest = dto.requestedRole === 'STAFF';

    const user = await this.usersService.create({
      name: dto.name.trim(),
      email: dto.email.toLowerCase().trim(),
      passwordHash,
      phone: dto.phone?.trim(),
      companyName: dto.companyName?.trim(),
      drugLicenceNumber: dto.drugLicenceNumber?.trim(),
      role: isSubAdminRequest ? Role.STAFF : Role.CUSTOMER,
      approvalStatus: isSubAdminRequest ? 'PENDING' : 'APPROVED',
      isActive: !isSubAdminRequest,
      licenceVerified: false,
    });

    if (isSubAdminRequest) {
      return {
        pendingApproval: true,
        message: 'Sub-admin account created and is pending approval from the primary Admin.',
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          approvalStatus: user.approvalStatus,
        },
      };
    }

    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmailWithPassword(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password.');
    }
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password.');
    }
    if (user.role === Role.STAFF && user.approvalStatus !== 'APPROVED') {
      throw new ForbiddenException(
        user.approvalStatus === 'REJECTED'
          ? 'Your sub-admin request was rejected by the primary Admin.'
          : 'Your sub-admin account is awaiting approval from the primary Admin.',
      );
    }
    if (!user.isActive) {
      throw new UnauthorizedException('User account is inactive.');
    }
    return this.buildAuthResponse(user);
  }

  /** Works for ALL roles: Primary Admin, Sub-Admin, and Customer. */
  async forgotPassword(dto: ForgotPasswordDto) {
    const email = dto.email.toLowerCase().trim();
    const genericMsg =
      'If an account exists for that email, a 6-digit password reset code has been generated (valid for 15 minutes).';

    const user = await this.usersService.findByEmailWithPassword(email);
    if (!user) {
      return { message: genericMsg };
    }

    const resetCode = crypto.randomInt(100000, 999999).toString();
    const tokenHash = crypto.createHash('sha256').update(resetCode).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    await this.usersService.setResetToken(user._id.toString(), tokenHash, expiresAt);

    // Send 6-digit code via SMTP (falls back cleanly to server log if SMTP not configured yet)
    await this.mailService.sendPasswordResetCode(email, resetCode);

    return { message: genericMsg };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const email = dto.email.toLowerCase().trim();
    const user = await this.usersService.findByEmailWithResetToken(email);

    if (!user || !user.resetPasswordTokenHash || !user.resetPasswordExpiresAt) {
      throw new BadRequestException('Invalid or expired password reset code.');
    }
    if (user.resetPasswordExpiresAt.getTime() < Date.now()) {
      throw new BadRequestException('Password reset code has expired. Please request a new one.');
    }

    const incomingHash = crypto.createHash('sha256').update(dto.resetCode.trim()).digest('hex');
    if (incomingHash !== user.resetPasswordTokenHash) {
      throw new BadRequestException('Invalid or expired password reset code.');
    }

    const newPasswordHash = await bcrypt.hash(dto.newPassword, 12);
    await this.usersService.updatePasswordAndClearReset(user._id.toString(), newPasswordHash);

    this.logger.log(`[PASSWORD RESET SUCCESS] Password updated for ${email} (${user.role})`);
    return { message: 'Password reset successful. You can now sign in with your new password.' };
  }

  private buildAuthResponse(user: any) {
    const payload = { sub: user._id.toString(), email: user.email, role: user.role };
    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        approvalStatus: user.approvalStatus || 'APPROVED',
        companyName: user.companyName,
        phone: user.phone,
        licenceVerified: user.licenceVerified,
      },
    };
  }
}
