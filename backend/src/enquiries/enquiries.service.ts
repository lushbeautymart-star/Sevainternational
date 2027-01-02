import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Enquiry, EnquiryDocument } from './enquiry.schema';
import { CreateEnquiryDto, UpdateEnquiryStatusDto } from './dto/enquiry.dto';
import { Division, EnquiryStatus } from '../common/enums/division.enum';

@Injectable()
export class EnquiriesService {
  constructor(@InjectModel(Enquiry.name) private enquiryModel: Model<EnquiryDocument>) {}

  async create(dto: CreateEnquiryDto): Promise<EnquiryDocument> {
    const enquiry = new this.enquiryModel({
      ...dto,
      status: EnquiryStatus.NEW,
    });
    return enquiry.save();
  }

  async findAll(division?: Division, status?: EnquiryStatus) {
    const filter: Record<string, any> = {};
    if (division) filter.division = division;
    if (status) filter.status = status;
    return this.enquiryModel.find(filter).sort({ createdAt: -1 }).lean().exec();
  }

  async updateStatus(id: string, dto: UpdateEnquiryStatusDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid enquiry ID.');
    }
    const updated = await this.enquiryModel
      .findByIdAndUpdate(id, dto, { new: true })
      .lean()
      .exec();
    if (!updated) throw new NotFoundException('Enquiry not found.');
    return updated;
  }

  async getStats() {
    const [total, byStatus, byDivision] = await Promise.all([
      this.enquiryModel.countDocuments().exec(),
      this.enquiryModel.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      this.enquiryModel.aggregate([{ $group: { _id: '$division', count: { $sum: 1 } } }]),
    ]);
    return {
      total,
      byStatus: byStatus.reduce((a, r) => ({ ...a, [r._id]: r.count }), {}),
      byDivision: byDivision.reduce((a, r) => ({ ...a, [r._id]: r.count }), {}),
    };
  }
}
