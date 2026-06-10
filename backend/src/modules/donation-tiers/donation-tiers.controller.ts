import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateDonationTierDto } from './dto/create-donation-tier.dto';
import { UpdateDonationTierDto } from './dto/update-donation-tier.dto';
import { DonationTiersService } from './donation-tiers.service';

@Controller('donation-tiers')
export class DonationTiersController {
  constructor(private readonly tiers: DonationTiersService) {}

  @Get()
  findAll(@Query('all') all?: string) {
    return this.tiers.findAll(all === 'true');
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateDonationTierDto) {
    return this.tiers.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id') id: string, @Body() dto: UpdateDonationTierDto) {
    return this.tiers.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.tiers.remove(id);
  }
}
