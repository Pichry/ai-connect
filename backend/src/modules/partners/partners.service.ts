import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePartnerDto } from './dto/create-partner.dto';
import { UpdatePartnerDto } from './dto/update-partner.dto';

@Injectable()
export class PartnersService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreatePartnerDto) {
    return this.prisma.partner.create({ data: dto });
  }

  findAll(includeUnpublished = false) {
    return this.prisma.partner.findMany({
      where: includeUnpublished ? undefined : { isPublished: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async update(id: string, dto: UpdatePartnerDto) {
    await this.ensureExists(id);
    return this.prisma.partner.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.partner.delete({ where: { id } });
    return { deleted: true };
  }

  private async ensureExists(id: string) {
    const exists = await this.prisma.partner.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException(`Partner ${id} not found`);
  }
}
