import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DonationStatus, Prisma } from '@prisma/client';
import { randomBytes, randomUUID } from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { MobileMoneyDonationDto } from './dto/mobile-money-donation.dto';
import { MtnMomoClient } from './mtn-momo.client';

function normalizeRwandaPhone(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.startsWith('250')) return digits;
  if (digits.startsWith('0')) return `25${digits}`;
  return `250${digits}`;
}

@Injectable()
export class DonationsService {
  private readonly logger = new Logger(DonationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly momo: MtnMomoClient,
    private readonly config: ConfigService,
  ) {}

  async chargeMobileMoneyRwanda(dto: MobileMoneyDonationDto) {
    const env = this.config.get<string>('MOMO_TARGET_ENVIRONMENT') ?? 'sandbox';
    // Sandbox only accepts EUR; production for Rwanda accepts RWF.
    const currency = env === 'sandbox' ? 'EUR' : 'RWF';

    const referenceId = randomUUID(); // doubles as txRef and as MoMo's X-Reference-Id
    const externalId = `ibgcbc_${Date.now()}_${randomBytes(3).toString('hex')}`;
    const normalizedPhone = normalizeRwandaPhone(dto.donorPhone);

    const donation = await this.prisma.donation.create({
      data: {
        amount: dto.amount,
        currency,
        type: dto.type,
        donorName: dto.donorName,
        donorEmail: dto.donorEmail,
        donorPhone: normalizedPhone,
        anonymous: dto.anonymous ?? false,
        paymentMethod: 'mobile',
        txRef: referenceId,
        provider: 'mtn-momo',
        providerTxId: externalId,
      },
    });

    try {
      // Convert smallest-unit Int to the major-unit string MoMo expects.
      // RWF has no subunit (use as-is); for EUR/USD divide by 100.
      const amountMajor =
        currency === 'RWF'
          ? String(dto.amount)
          : (dto.amount / 100).toFixed(2);

      await this.momo.requestToPay({
        referenceId,
        amount: amountMajor,
        currency,
        externalId,
        phoneNumber: normalizedPhone,
        payerMessage: 'IBG CBC donation',
        payeeNote: `Donation from ${dto.donorName}`,
      });
    } catch (err) {
      await this.prisma.donation.update({
        where: { id: donation.id },
        data: { status: DonationStatus.FAILED },
      });
      throw err;
    }

    // Webhook callback isn't reachable on localhost — kick off a background
    // poll that flips the status once MoMo resolves the request.
    void this.pollUntilResolved(referenceId);

    return {
      txRef: referenceId,
      donationId: donation.id,
      status: 'pending',
      message:
        env === 'sandbox'
          ? 'Sandbox: MTN simulates the response. In production the donor would get a real Mobile Money prompt.'
          : 'Check your phone — approve the Mobile Money prompt with your PIN.',
    };
  }

  /** Poll MoMo every 3s for up to 2 minutes; flip DB status when resolved. */
  private async pollUntilResolved(referenceId: string) {
    const deadline = Date.now() + 120_000;
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 3000));
      try {
        const status = await this.momo.getRequestToPayStatus(referenceId);
        if (status.status === 'PENDING') continue;

        const dbStatus =
          status.status === 'SUCCESSFUL'
            ? DonationStatus.SUCCEEDED
            : DonationStatus.FAILED;
        await this.prisma.donation.update({
          where: { txRef: referenceId },
          data: {
            status: dbStatus,
            completedAt:
              dbStatus === DonationStatus.SUCCEEDED ? new Date() : undefined,
          },
        });
        this.logger.log(`MoMo ${referenceId} resolved as ${dbStatus}`);
        return;
      } catch (err) {
        this.logger.warn(`status poll error for ${referenceId}: ${String(err)}`);
      }
    }
    this.logger.warn(`MoMo ${referenceId} did not resolve within 2 minutes`);
  }

  /**
   * Stays for compatibility with the old controller route. MTN MoMo has no
   * webhook header signature like Flutterwave did — they POST the same status
   * payload. We ignore the body and just re-poll the status from MoMo.
   */
  async handleWebhook(_receivedHash: string | undefined, payload: unknown) {
    const event = payload as { referenceId?: string };
    if (event?.referenceId) void this.pollUntilResolved(event.referenceId);
    return { received: true };
  }

  async findByTxRef(txRef: string) {
    const donation = await this.prisma.donation.findUnique({
      where: { txRef },
      select: {
        txRef: true,
        amount: true,
        currency: true,
        status: true,
        donorName: true,
        anonymous: true,
        createdAt: true,
        completedAt: true,
      },
    });
    if (!donation) throw new NotFoundException(`Donation ${txRef} not found`);
    return donation;
  }

  findAll(params: { status?: DonationStatus } = {}) {
    const where: Prisma.DonationWhereInput = {};
    if (params.status) where.status = params.status;
    return this.prisma.donation.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }
}
