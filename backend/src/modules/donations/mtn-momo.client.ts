import {
  Injectable,
  InternalServerErrorException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

type Env = 'sandbox' | 'mtnrwanda' | string;

function baseUrl(env: Env): string {
  if (env === 'sandbox') return 'https://sandbox.momodeveloper.mtn.com';
  // Production base is the same host with X-Target-Environment header.
  return 'https://momodeveloper.mtn.com';
}

export type RequestToPayInit = {
  referenceId: string; // X-Reference-Id (UUID) — also the lookup key for status
  amount: string; // major units as string, e.g. "1000"
  currency: string; // 'EUR' in sandbox, 'RWF' in Rwanda production
  externalId: string; // your own reference
  phoneNumber: string; // MSISDN without leading +, e.g. 250788123456
  payerMessage: string;
  payeeNote: string;
};

export type RequestToPayStatus = {
  amount: string;
  currency: string;
  financialTransactionId?: string;
  externalId: string;
  payer: { partyIdType: string; partyId: string };
  payerMessage?: string;
  payeeNote?: string;
  status: 'PENDING' | 'SUCCESSFUL' | 'FAILED';
  reason?: string | { code?: string; message?: string };
};

@Injectable()
export class MtnMomoClient {
  private readonly logger = new Logger(MtnMomoClient.name);
  private tokenCache: { token: string; expiresAt: number } | null = null;

  constructor(private readonly config: ConfigService) {}

  isConfigured(): boolean {
    return Boolean(
      this.config.get('MOMO_SUBSCRIPTION_KEY') &&
        this.config.get('MOMO_API_USER_ID') &&
        this.config.get('MOMO_API_KEY'),
    );
  }

  private requireConfig() {
    const subscriptionKey = this.config.get<string>('MOMO_SUBSCRIPTION_KEY');
    const apiUserId = this.config.get<string>('MOMO_API_USER_ID');
    const apiKey = this.config.get<string>('MOMO_API_KEY');
    const env = (this.config.get<string>('MOMO_TARGET_ENVIRONMENT') ?? 'sandbox') as Env;
    if (!subscriptionKey || !apiUserId || !apiKey) {
      throw new ServiceUnavailableException(
        'MTN MoMo is not configured: set MOMO_SUBSCRIPTION_KEY, MOMO_API_USER_ID, MOMO_API_KEY in .env',
      );
    }
    return { subscriptionKey, apiUserId, apiKey, env };
  }

  /** OAuth token used as Bearer on collection endpoints. Cached until expiry. */
  async getAccessToken(): Promise<string> {
    if (this.tokenCache && this.tokenCache.expiresAt > Date.now() + 5000) {
      return this.tokenCache.token;
    }

    const { subscriptionKey, apiUserId, apiKey, env } = this.requireConfig();
    const basic = Buffer.from(`${apiUserId}:${apiKey}`).toString('base64');

    const res = await this.rawFetch(`${baseUrl(env)}/collection/token/`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basic}`,
        'Ocp-Apim-Subscription-Key': subscriptionKey,
      },
    });

    if (!res.ok) {
      const text = await res.text();
      this.logger.error(`MoMo token request failed (${res.status}): ${text}`);
      throw new InternalServerErrorException('Could not obtain MoMo access token');
    }

    const data = (await res.json()) as {
      access_token: string;
      token_type: string;
      expires_in: number;
    };
    this.tokenCache = {
      token: data.access_token,
      expiresAt: Date.now() + data.expires_in * 1000,
    };
    return data.access_token;
  }

  /**
   * Triggers a Mobile Money PIN prompt on the donor's phone.
   * Returns immediately (status will be PENDING). Poll getRequestToPayStatus
   * by the same referenceId to learn the outcome.
   */
  async requestToPay(payload: RequestToPayInit): Promise<void> {
    const { subscriptionKey, env } = this.requireConfig();
    const token = await this.getAccessToken();
    const callbackHost =
      this.config.get<string>('MOMO_CALLBACK_HOST') ?? 'webhook.site';

    const res = await this.rawFetch(
      `${baseUrl(env)}/collection/v1_0/requesttopay`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'X-Reference-Id': payload.referenceId,
          'X-Target-Environment': env,
          'X-Callback-Url': `https://${callbackHost}/momo/callback`,
          'Ocp-Apim-Subscription-Key': subscriptionKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: payload.amount,
          currency: payload.currency,
          externalId: payload.externalId,
          payer: {
            partyIdType: 'MSISDN',
            partyId: payload.phoneNumber,
          },
          payerMessage: payload.payerMessage.slice(0, 160),
          payeeNote: payload.payeeNote.slice(0, 160),
        }),
      },
    );

    if (res.status !== 202) {
      const text = await res.text();
      this.logger.error(`requestToPay failed (${res.status}): ${text}`);
      throw new InternalServerErrorException(
        `MoMo payment request rejected (${res.status})`,
      );
    }
  }

  async getRequestToPayStatus(referenceId: string): Promise<RequestToPayStatus> {
    const { subscriptionKey, env } = this.requireConfig();
    const token = await this.getAccessToken();

    const res = await this.rawFetch(
      `${baseUrl(env)}/collection/v1_0/requesttopay/${referenceId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'X-Target-Environment': env,
          'Ocp-Apim-Subscription-Key': subscriptionKey,
        },
      },
    );

    if (!res.ok) {
      const text = await res.text();
      this.logger.error(`status check failed (${res.status}): ${text}`);
      throw new InternalServerErrorException(
        `MoMo status check failed (${res.status})`,
      );
    }

    return (await res.json()) as RequestToPayStatus;
  }

  private async rawFetch(url: string, init: RequestInit): Promise<Response> {
    try {
      return await fetch(url, init);
    } catch (err) {
      this.logger.error(`Network error calling MTN MoMo: ${String(err)}`);
      throw new ServiceUnavailableException('Cannot reach MTN MoMo');
    }
  }
}
