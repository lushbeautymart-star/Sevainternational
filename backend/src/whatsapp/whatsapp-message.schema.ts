import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WhatsAppMessageDocument = WhatsAppMessage & Document;

@Schema({ timestamps: true })
export class WhatsAppMessage {
  @Prop({ required: true, trim: true, index: true })
  phone: string;

  @Prop({ trim: true })
  contactName?: string;

  @Prop({ required: true, enum: ['INBOUND', 'OUTBOUND'] })
  direction: 'INBOUND' | 'OUTBOUND';

  @Prop({ required: true })
  body: string;

  @Prop({ trim: true, sparse: true, unique: true })
  metaMessageId?: string;

  @Prop({
    type: String,
    enum: ['RECEIVED', 'SENT', 'DELIVERED', 'READ', 'FAILED', 'QUEUED_NO_TOKEN'],
    default: 'RECEIVED',
  })
  status: string;

  @Prop({ trim: true })
  errorDetail?: string;
}

export const WhatsAppMessageSchema = SchemaFactory.createForClass(WhatsAppMessage);
WhatsAppMessageSchema.index({ phone: 1, createdAt: 1 });
