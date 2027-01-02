import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Division, EnquiryStatus } from '../common/enums/division.enum';

export type EnquiryDocument = Enquiry & Document;

@Schema({ timestamps: true })
export class Enquiry {
  @Prop({ required: true, trim: true })
  fullName: string;

  @Prop({ trim: true })
  companyName?: string;

  @Prop({ required: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, trim: true })
  phone: string;

  @Prop({ required: true, enum: ['B2B', 'B2C'], default: 'B2B' })
  enquiryType: 'B2B' | 'B2C';

  @Prop({ type: String, enum: Division, required: true, index: true })
  division: Division;

  @Prop({ trim: true })
  productId?: string;

  @Prop({ trim: true })
  productName?: string;

  @Prop({ required: true, trim: true })
  quantity: string;

  @Prop({ trim: true })
  city?: string;

  @Prop({ trim: true })
  state?: string;

  @Prop({ trim: true })
  drugLicenceNumber?: string;

  @Prop({ default: false })
  hasPrescription: boolean;

  @Prop({ trim: true })
  message?: string;

  @Prop({ type: String, enum: EnquiryStatus, default: EnquiryStatus.NEW, index: true })
  status: EnquiryStatus;

  @Prop({ trim: true })
  adminNotes?: string;

  @Prop({ trim: true })
  quotedAmount?: string;
}

export const EnquirySchema = SchemaFactory.createForClass(Enquiry);
EnquirySchema.index({ status: 1, division: 1, createdAt: -1 });
EnquirySchema.index({ createdAt: -1 });
