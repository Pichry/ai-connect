import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAdvocacyFocusDto } from './dto/create-advocacy-focus.dto';
import { UpdateAdvocacyFocusDto } from './dto/update-advocacy-focus.dto';

@Injectable()
export class AdvocacyService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateAdvocacyFocusDto) {
    return this.prisma.advocacyFocus.create({ data: dto });
  }

  findAll(includeUnpublished = false) {
    return this.prisma.advocacyFocus.findMany({
      where: includeUnpublished ? undefined : { isPublished: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async update(id: string, dto: UpdateAdvocacyFocusDto) {
    await this.ensureExists(id);
    return this.prisma.advocacyFocus.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.advocacyFocus.delete({ where: { id } });
    return { deleted: true };
  }

  private async ensureExists(id: string) {
    const exists = await this.prisma.advocacyFocus.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException(`Advocacy focus ${id} not found`);
  }
}
