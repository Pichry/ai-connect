import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePublicationDto } from './dto/create-publication.dto';
import { UpdatePublicationDto } from './dto/update-publication.dto';

@Injectable()
export class ResearchService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreatePublicationDto) {
    return this.prisma.publication.create({ data: dto });
  }

  findAll(includeUnpublished = false) {
    return this.prisma.publication.findMany({
      where: includeUnpublished ? undefined : { isPublished: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async update(id: string, dto: UpdatePublicationDto) {
    await this.ensureExists(id);
    return this.prisma.publication.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.publication.delete({ where: { id } });
    return { deleted: true };
  }

  private async ensureExists(id: string) {
    const exists = await this.prisma.publication.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException(`Publication ${id} not found`);
  }
}
