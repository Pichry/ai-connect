import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdatePageContentDto } from './dto/update-page-content.dto';

// Fallback copy returned when a page has never been edited, so public pages
// always render something sensible even before an admin saves content.
const DEFAULTS: Record<string, { heading: string; intro: string }> = {
  team: {
    heading: 'Our Team',
    intro:
      'Meet the passionate individuals driving cultural preservation and community empowerment.',
  },
  programs: {
    heading: 'Our Programs',
    intro:
      'Initiatives that bridge cultures, empower youth, and strengthen communities.',
  },
  gallery: {
    heading: 'Gallery',
    intro: 'Moments from our work, events, and the communities we serve.',
  },
  partners: {
    heading: 'Our Partners',
    intro: 'Collaborating with local and global institutions to amplify our impact.',
  },
  research: {
    heading: 'Research & Publications',
    intro:
      'Evidence-based insights driving cultural preservation and community development.',
  },
  advocacy: {
    heading: 'Advocacy',
    intro:
      'Amplifying community voices and driving policy change for cultural preservation and inclusion.',
  },
};

@Injectable()
export class PageContentService {
  constructor(private readonly prisma: PrismaService) {}

  async findOne(key: string) {
    const existing = await this.prisma.pageContent.findUnique({ where: { key } });
    if (existing) return existing;
    const fallback = DEFAULTS[key] ?? { heading: '', intro: '' };
    return { key, ...fallback, updatedAt: null };
  }

  upsert(key: string, dto: UpdatePageContentDto) {
    return this.prisma.pageContent.upsert({
      where: { key },
      update: dto,
      create: { key, ...dto },
    });
  }
}
