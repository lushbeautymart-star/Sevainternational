import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash').exec();
  }

  async findByEmailWithResetToken(email: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({ email: email.toLowerCase().trim() })
      .select('+passwordHash +resetPasswordTokenHash +resetPasswordExpiresAt')
      .exec();
  }

  async setResetToken(userId: string, tokenHash: string, expiresAt: Date) {
    return this.userModel
      .findByIdAndUpdate(userId, {
        resetPasswordTokenHash: tokenHash,
        resetPasswordExpiresAt: expiresAt,
      })
      .exec();
  }

  async updatePasswordAndClearReset(userId: string, passwordHash: string) {
    return this.userModel
      .findByIdAndUpdate(userId, {
        passwordHash,
        $unset: { resetPasswordTokenHash: '', resetPasswordExpiresAt: '' },
      })
      .exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async create(data: Partial<User>): Promise<UserDocument> {
    const user = new this.userModel(data);
    return user.save();
  }

  async listAll() {
    return this.userModel.find().sort({ createdAt: -1 }).lean().exec();
  }

  async listSubAdmins() {
    return this.userModel
      .find({ role: 'STAFF' })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }

  async updateApprovalStatus(id: string, approvalStatus: 'APPROVED' | 'PENDING' | 'REJECTED') {
    return this.userModel
      .findByIdAndUpdate(
        id,
        { approvalStatus, isActive: approvalStatus === 'APPROVED' },
        { new: true },
      )
      .lean()
      .exec();
  }

  async countPendingSubAdmins(): Promise<number> {
    return this.userModel.countDocuments({ role: 'STAFF', approvalStatus: 'PENDING' }).exec();
  }

  async countAll(): Promise<number> {
    return this.userModel.countDocuments().exec();
  }
}
