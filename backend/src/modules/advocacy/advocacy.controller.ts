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
import { CreateAdvocacyFocusDto } from './dto/create-advocacy-focus.dto';
import { UpdateAdvocacyFocusDto } from './dto/update-advocacy-focus.dto';
import { AdvocacyService } from './advocacy.service';

@Controller('advocacy-focus')
export class AdvocacyController {
  constructor(private readonly advocacy: AdvocacyService) {}

  @Get()
  findAll(@Query('all') all?: string) {
    return this.advocacy.findAll(all === 'true');
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateAdvocacyFocusDto) {
    return this.advocacy.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id') id: string, @Body() dto: UpdateAdvocacyFocusDto) {
    return this.advocacy.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.advocacy.remove(id);
  }
}
