import { Module } from '@nestjs/common';
import { DonationTiersController } from './donation-tiers.controller';
import { DonationTiersService } from './donation-tiers.service';

@Module({
  controllers: [DonationTiersController],
  providers: [DonationTiersService],
})
export class DonationTiersModule {}
