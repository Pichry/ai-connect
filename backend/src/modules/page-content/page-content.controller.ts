import {
  Body,
  Controller,
  Get,
  Param,
  Put,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdatePageContentDto } from './dto/update-page-content.dto';
import { PageContentService } from './page-content.service';

@Controller('page-content')
export class PageContentController {
  constructor(private readonly pageContent: PageContentService) {}

  @Get(':key')
  findOne(@Param('key') key: string) {
    return this.pageContent.findOne(key);
  }

  @Put(':key')
  @UseGuards(JwtAuthGuard)
  upsert(@Param('key') key: string, @Body() dto: UpdatePageContentDto) {
    return this.pageContent.upsert(key, dto);
  }
}
