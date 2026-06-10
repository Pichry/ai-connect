import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateSiteSettingsDto } from './dto/update-site-settings.dto';
import { SiteSettingsService } from './site-settings.service';

@Controller('site-settings')
export class SiteSettingsController {
  constructor(private readonly settings: SiteSettingsService) {}

  @Get()
  getAll() {
    return this.settings.getAll();
  }

  @Put()
  @UseGuards(JwtAuthGuard)
  update(@Body() dto: UpdateSiteSettingsDto) {
    return this.settings.upsertMany(dto.settings);
  }
}
