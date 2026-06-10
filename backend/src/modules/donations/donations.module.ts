import { Module } from '@nestjs/common';
import { DonationsController } from './donations.controller';
import { DonationsService } from './donations.service';
import { MtnMomoClient } from './mtn-momo.client';

@Module({
  controllers: [DonationsController],
  providers: [DonationsService, MtnMomoClient],
})
export class DonationsModule {}
