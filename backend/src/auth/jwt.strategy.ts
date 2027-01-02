import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET', 'seva-dev-secret-change-in-production'),
    });
  }

  async validate(payload: { sub: string; email: string; role: string }) {
    const user = await this.usersService.findById(payload.sub);
    if (!user || !user.isActive || (user.role === 'STAFF' && user.approvalStatus !== 'APPROVED')) {
      throw new UnauthorizedException('User account is invalid, inactive, or pending approval.');
    }
    return {
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      approvalStatus: user.approvalStatus || 'APPROVED',
      companyName: user.companyName,
      licenceVerified: user.licenceVerified,
    };
  }
}
