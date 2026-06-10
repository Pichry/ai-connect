import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDonationTierDto } from './dto/create-donation-tier.dto';
import { UpdateDonationTierDto } from './dto/update-donation-tier.dto';

@Injectable()
export class DonationTiersService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateDonationTierDto) {
    return this.prisma.donationTier.create({ data: dto });
  }

  findAll(includeUnpublished = false) {
    return this.prisma.donationTier.findMany({
      where: includeUnpublished ? undefined : { isPublished: true },
      orderBy: [{ order: 'asc' }, { amount: 'asc' }],
    });
  }

  async update(id: string, dto: UpdateDonationTierDto) {
    await this.ensureExists(id);
    return this.prisma.donationTier.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.donationTier.delete({ where: { id } });
    return { deleted: true };
  }

  private async ensureExists(id: string) {
    const exists = await this.prisma.donationTier.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException(`Donation tier ${id} not found`);
  }
}
