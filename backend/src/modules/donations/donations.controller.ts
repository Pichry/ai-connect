import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { DonationStatus } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DonationsService } from './donations.service';
import { MobileMoneyDonationDto } from './dto/mobile-money-donation.dto';

@Controller('donations')
export class DonationsController {
  constructor(private readonly donations: DonationsService) {}

  // Public: trigger an MTN MoMo PIN prompt on the donor's phone.
  @Post('mobile-money')
  @HttpCode(HttpStatus.CREATED)
  chargeMobileMoney(@Body() dto: MobileMoneyDonationDto) {
    return this.donations.chargeMobileMoneyRwanda(dto);
  }

  // MTN MoMo callback. Optional — we also poll status from the service.
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  webhook(
    @Headers('x-momo-signature') signature: string | undefined,
    @Body() payload: unknown,
  ) {
    return this.donations.handleWebhook(signature, payload);
  }

  // Public: status lookup (used by the frontend's polling).
  @Get(':txRef')
  findByTxRef(@Param('txRef') txRef: string) {
    return this.donations.findByTxRef(txRef);
  }

  // Admin: list all donations.
  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@Query('status') status?: DonationStatus) {
    return this.donations.findAll({ status });
  }
}
