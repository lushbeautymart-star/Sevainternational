import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { WhatsAppService } from './whatsapp.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('whatsapp')
export class WhatsAppController {
  constructor(private whatsapp: WhatsAppService) {}

  /** Public Meta Cloud API webhook verification handshake */
  @Get('webhook')
  verify(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
    @Res() res: Response,
  ) {
    const verified = this.whatsapp.verifyWebhook(mode, token, challenge);
    if (!verified) {
      throw new ForbiddenException('Webhook verification failed.');
    }
    return res.status(200).send(verified);
  }

  /** Public Meta Cloud API incoming message webhook */
  @Post('webhook')
  @HttpCode(200)
  receive(@Body() payload: any) {
    return this.whatsapp.handleIncomingWebhook(payload);
  }

  /** Protected Admin / Sub-Admin CRM Inbox endpoints */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @Get('status')
  status() {
    return this.whatsapp.getStatus();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @Get('conversations')
  conversations() {
    return this.whatsapp.getConversations();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @Get('messages/:phone')
  messages(@Param('phone') phone: string) {
    return this.whatsapp.getMessages(phone);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @Post('send')
  send(@Body() body: { phone: string; body: string; contactName?: string }) {
    return this.whatsapp.sendMessage(body.phone, body.body, body.contactName);
  }
}
