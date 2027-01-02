import { IsBoolean, IsEmail, IsEnum, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { Division, EnquiryStatus } from '../../common/enums/division.enum';

export class CreateEnquiryDto {
  @IsString()
  @MinLength(2)
  fullName: string;

  @IsOptional()
  @IsString()
  companyName?: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(7)
  phone: string;

  @IsIn(['B2B', 'B2C'])
  enquiryType: 'B2B' | 'B2C';

  @IsEnum(Division)
  division: Division;

  @IsOptional()
  @IsString()
  productId?: string;

  @IsOptional()
  @IsString()
  productName?: string;

  @IsString()
  quantity: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @IsString()
  drugLicenceNumber?: string;

  @IsOptional()
  @IsBoolean()
  hasPrescription?: boolean;

  @IsOptional()
  @IsString()
  message?: string;
}

export class UpdateEnquiryStatusDto {
  @IsEnum(EnquiryStatus)
  status: EnquiryStatus;

  @IsOptional()
  @IsString()
  adminNotes?: string;

  @IsOptional()
  @IsString()
  quotedAmount?: string;
}
