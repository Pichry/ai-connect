import { PartialType } from '@nestjs/mapped-types';
import { CreateDonationTierDto } from './create-donation-tier.dto';

export class UpdateDonationTierDto extends PartialType(CreateDonationTierDto) {}
