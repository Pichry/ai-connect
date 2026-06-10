import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { DonationType } from '@prisma/client';

// Accepts Rwandan mobile numbers as 07XXXXXXXX, 7XXXXXXXX, +2507XXXXXXXX, or 2507XXXXXXXX.
// Covers MTN (078, 079) and Airtel (072, 073).
const RW_PHONE = /^(?:\+?250)?0?7\d{8}$/;

export class MobileMoneyDonationDto {
  // Amount in the smallest currency unit. RWF has no subunit, so 5000 = 5000 RWF.
  @IsInt()
  @Min(100)
  amount!: number;

  @IsEnum(DonationType)
  type!: DonationType;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  donorName!: string;

  @IsEmail()
  @MaxLength(200)
  donorEmail!: string;

  @IsString()
  @Matches(RW_PHONE, {
    message: 'phone must be a valid Rwandan mobile number (e.g. 0788123456)',
  })
  donorPhone!: string;

  @IsOptional()
  @IsBoolean()
  anonymous?: boolean;
}
