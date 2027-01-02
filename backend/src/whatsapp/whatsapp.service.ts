import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { WhatsAppMessage, WhatsAppMessageDocument } from './whatsapp-message.schema';

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  constructor(
    @InjectModel(WhatsAppMessage.name)
    private msgModel: Model<WhatsAppMessageDocument>,
    private config: ConfigService,
  ) {}

  private normalizePhone(phone: string): string {
    const digits = (phone || '').replace(/[^0-9]/g, '');
    if (digits.length === 10) return `91${digits}`;
    return digits;
  }

  getStatus() {
    const phoneNumberId = this.config.get<string>('WHATSAPP_PHONE_NUMBER_ID', '');
    const accessToken = this.config.get<string>('WHATSAPP_ACCESS_TOKEN', '');
    const verifyToken = this.config.get<string>('WHATSAPP_VERIFY_TOKEN', '');
    return {
      configured: Boolean(phoneNumberId && accessToken),
      webhookReady: Boolean(verifyToken),
      graphVersion: this.config.get<string>('WHATSAPP_GRAPH_VERSION', 'v21.0'),
    };
  }

  verifyWebhook(mode?: string, token?: string, challenge?: string): string | null {
    const expected = this.config.get<string>('WHATSAPP_VERIFY_TOKEN', '');
    if (mode === 'subscribe' && expected && token === expected && challenge) {
      this.logger.log('Meta WhatsApp webhook verified successfully.');
      return challenge;
    }
    return null;
  }

  async handleIncomingWebhook(payload: any) {
    const entries = Array.isArray(payload?.entry) ? payload.entry : [];
    let savedCount = 0;

    for (const entry of entries) {
      const changes = Array.isArray(entry?.changes) ? entry.changes : [];
      for (const change of changes) {
        const value = change?.value;
        const contacts = Array.isArray(value?.contacts) ? value.contacts : [];
        const messages = Array.isArray(value?.messages) ? value.messages : [];

        for (const msg of messages) {
          const from = this.normalizePhone(msg.from || '');
          if (!from) continue;

          const contactProfile = contacts.find((c: any) => this.normalizePhone(c.wa_id || '') === from);
          const contactName = contactProfile?.profile?.name || from;
          const body =
            msg.type === 'text'
              ? msg.text?.body || ''
              : `[${msg.type || 'media'} message]`;
          const metaMessageId = msg.id || undefined;

          try {
            await this.msgModel.create({
              phone: from,
              contactName,
              direction: 'INBOUND',
              body,
              metaMessageId,
              status: 'RECEIVED',
            });
            savedCount++;
          } catch (err: any) {
            // Ignore duplicate webhook retries from Meta (E11000 duplicate key on metaMessageId)
            if (err?.code !== 11000) {
              this.logger.error(`Failed to store inbound WA message: ${err?.message}`);
            }
          }
        }
      }
    }
    return { received: true, savedCount };
  }

  async getConversations() {
    return this.msgModel.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$phone',
          phone: { $first: '$phone' },
          contactName: { $first: '$contactName' },
          lastMessage: { $first: '$body' },
          lastDirection: { $first: '$direction' },
          lastAt: { $first: '$createdAt' },
          messageCount: { $sum: 1 },
        },
      },
      { $sort: { lastAt: -1 } },
    ]);
  }

  async getMessages(phone: string) {
    const clean = this.normalizePhone(phone);
    if (!clean) throw new BadRequestException('Invalid phone number.');
    return this.msgModel.find({ phone: clean }).sort({ createdAt: 1 }).lean().exec();
  }

  async sendMessage(rawPhone: string, body: string, contactName?: string) {
    const phone = this.normalizePhone(rawPhone);
    const trimmed = (body || '').trim();
    if (!phone || !trimmed) {
      throw new BadRequestException('Phone number and message text are required.');
    }

    const phoneNumberId = this.config.get<string>('WHATSAPP_PHONE_NUMBER_ID', '');
    const accessToken = this.config.get<string>('WHATSAPP_ACCESS_TOKEN', '');
    const version = this.config.get<string>('WHATSAPP_GRAPH_VERSION', 'v21.0');

    let status = 'QUEUED_NO_TOKEN';
    let metaMessageId: string | undefined;
    let errorDetail: string | undefined;

    if (phoneNumberId && accessToken) {
      try {
        const res = await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: phone,
            type: 'text',
            text: { preview_url: false, body: trimmed },
          }),
        });
        const data: any = await res.json();
        if (res.ok) {
          status = 'SENT';
          metaMessageId = data?.messages?.[0]?.id;
        } else {
          status = 'FAILED';
          errorDetail = data?.error?.message || `HTTP ${res.status}`;
          this.logger.error(`Meta WA send failed for ${phone}: ${errorDetail}`);
        }
      } catch (err: any) {
        status = 'FAILED';
        errorDetail = err?.message || 'Network error';
        this.logger.error(`Meta WA send exception: ${errorDetail}`);
      }
    } else {
      this.logger.warn(
        `[WA MESSAGE SAVED — META TOKEN NOT SET] To: ${phone} | Body: ${trimmed}`,
      );
    }

    const doc = await this.msgModel.create({
      phone,
      contactName: contactName || phone,
      direction: 'OUTBOUND',
      body: trimmed,
      metaMessageId,
      status,
      errorDetail,
    });
    return doc.toObject();
  }
}
