import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { RegisterEventDto } from './dto/register-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEventDto) {
    try {
      return await this.prisma.event.create({
        data: {
          ...dto,
          startsAt: new Date(dto.startsAt),
          endsAt: dto.endsAt ? new Date(dto.endsAt) : undefined,
        },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException('An event with this slug already exists');
      }
      throw err;
    }
  }

  findAll(includeUnpublished = false) {
    return this.prisma.event.findMany({
      where: includeUnpublished ? undefined : { isPublished: true },
      orderBy: { startsAt: 'asc' },
      include: { _count: { select: { registrations: true } } },
    });
  }

  async findOne(slug: string) {
    const event = await this.prisma.event.findUnique({
      where: { slug },
      include: { _count: { select: { registrations: true } } },
    });
    if (!event) throw new NotFoundException(`Event "${slug}" not found`);
    return event;
  }

  async update(id: string, dto: UpdateEventDto) {
    await this.ensureExists(id);
    return this.prisma.event.update({
      where: { id },
      data: {
        ...dto,
        startsAt: dto.startsAt ? new Date(dto.startsAt) : undefined,
        endsAt: dto.endsAt ? new Date(dto.endsAt) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.event.delete({ where: { id } });
    return { deleted: true };
  }

  async register(slug: string, dto: RegisterEventDto) {
    const event = await this.findOne(slug);

    if (event.capacity) {
      const count = await this.prisma.eventRegistration.count({
        where: { eventId: event.id },
      });
      if (count >= event.capacity) {
        throw new ConflictException('This event is full');
      }
    }

    try {
      return await this.prisma.eventRegistration.create({
        data: { ...dto, eventId: event.id },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException('You have already registered for this event');
      }
      throw err;
    }
  }

  private async ensureExists(id: string) {
    const exists = await this.prisma.event.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException(`Event ${id} not found`);
  }
}
