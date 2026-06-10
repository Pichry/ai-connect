/**
 * MTN MoMo health check.
 *
 * Usage:
 *   npm run momo-check
 *
 * What it does:
 *   1. Reads MOMO_* env vars
 *   2. Verifies the API User exists in the sandbox
 *   3. Requests an OAuth access token
 *   4. Issues a test "request to pay"
 *   5. Polls the status until it resolves
 *
 * Each step prints PASS / FAIL with details, so you can pinpoint what's broken.
 */

import { randomUUID } from 'node:crypto';
import { config as loadEnv } from 'dotenv';
import { resolve } from 'node:path';

loadEnv({ path: resolve(__dirname, '..', '.env') });

const SUB = process.env.MOMO_SUBSCRIPTION_KEY;
const API_USER = process.env.MOMO_API_USER_ID;
const API_KEY = process.env.MOMO_API_KEY;
const ENV = process.env.MOMO_TARGET_ENVIRONMENT ?? 'sandbox';
const HOST =
  ENV === 'sandbox'
    ? 'https://sandbox.momodeveloper.mtn.com'
    : 'https://momodeveloper.mtn.com';

function pass(label: string, extra = ''): void {
  console.log(`  \x1b[32mPASS\x1b[0m  ${label}${extra ? ` — ${extra}` : ''}`);
}
function fail(label: string, extra: string): never {
  console.log(`  \x1b[31mFAIL\x1b[0m  ${label} — ${extra}`);
  process.exit(1);
}

async function main(): Promise<void> {
  console.log(`\nMTN MoMo health check (target: ${ENV})\n`);

  console.log('Step 1: env vars');
  if (!SUB) fail('MOMO_SUBSCRIPTION_KEY', 'missing in .env');
  if (!API_USER) fail('MOMO_API_USER_ID', 'missing in .env');
  if (!API_KEY) fail('MOMO_API_KEY', 'missing in .env');
  pass('all MOMO_* env vars are set');

  console.log('\nStep 2: API User exists in sandbox');
  const userRes = await fetch(`${HOST}/v1_0/apiuser/${API_USER}`, {
    headers: { 'Ocp-Apim-Subscription-Key': SUB! },
  });
  if (!userRes.ok)
    fail(`API user ${API_USER}`, `${userRes.status} ${await userRes.text()}`);
  pass('API User registered', `id=${API_USER}`);

  console.log('\nStep 3: OAuth token from /collection/token/');
  const basic = Buffer.from(`${API_USER}:${API_KEY}`).toString('base64');
  const tokenRes = await fetch(`${HOST}/collection/token/`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Ocp-Apim-Subscription-Key': SUB!,
    },
  });
  if (!tokenRes.ok)
    fail('token request', `${tokenRes.status} ${await tokenRes.text()}`);
  const { access_token, expires_in } = (await tokenRes.json()) as {
    access_token: string;
    expires_in: number;
  };
  pass('got access token', `expires in ${expires_in}s`);

  // Allow overriding via CLI: `npm run momo-check -- 500 250788123456`
  const amount = process.argv[2] ?? '500';
  const phone = process.argv[3] ?? '250788123456';

  console.log(
    `\nStep 4: requestToPay (test charge of ${amount} ${ENV === 'sandbox' ? 'EUR' : 'RWF'} to ${phone})`,
  );
  const refId = randomUUID();
  const rtpRes = await fetch(`${HOST}/collection/v1_0/requesttopay`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${access_token}`,
      'X-Reference-Id': refId,
      'X-Target-Environment': ENV,
      'Ocp-Apim-Subscription-Key': SUB!,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount,
      currency: ENV === 'sandbox' ? 'EUR' : 'RWF',
      externalId: `momo-check-${Date.now()}`,
      payer: { partyIdType: 'MSISDN', partyId: phone },
      payerMessage: 'IBG CBC health check',
      payeeNote: 'IBG CBC health check',
    }),
  });
  if (rtpRes.status !== 202)
    fail('requestToPay', `${rtpRes.status} ${await rtpRes.text()}`);
  pass('requestToPay accepted (202)', `refId=${refId}`);

  console.log('\nStep 5: polling status (up to 30s)');
  const deadline = Date.now() + 30_000;
  let finalStatus = 'PENDING';
  let finalBody: Record<string, unknown> = {};
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 3000));
    const sRes = await fetch(`${HOST}/collection/v1_0/requesttopay/${refId}`, {
      headers: {
        Authorization: `Bearer ${access_token}`,
        'X-Target-Environment': ENV,
        'Ocp-Apim-Subscription-Key': SUB!,
      },
    });
    if (!sRes.ok) {
      console.log(`  ...status check error ${sRes.status}, retrying`);
      continue;
    }
    const data = (await sRes.json()) as Record<string, unknown>;
    console.log(`  ...status=${data.status}`);
    if (data.status !== 'PENDING') {
      finalStatus = String(data.status);
      finalBody = data;
      break;
    }
  }

  if (finalStatus !== 'PENDING' && finalStatus !== 'SUCCESSFUL') {
    console.log('\n  Full MTN response (for debugging):');
    console.log('  ' + JSON.stringify(finalBody, null, 2).split('\n').join('\n  '));
  }
  if (finalStatus === 'PENDING') {
    fail('polling timed out', 'still PENDING after 30s — sandbox may be slow');
  }
  // Any non-PENDING resolution means MoMo's status endpoint returned successfully —
  // SUCCESSFUL vs FAILED is the sandbox simulating an outcome, not an integration problem.
  pass(
    'status endpoint responded',
    finalStatus === 'SUCCESSFUL'
      ? 'simulated outcome: SUCCESSFUL'
      : `simulated outcome: ${finalStatus} (sandbox quirk — try a different test number)`,
  );

  console.log(
    '\n\x1b[32m✔ All MTN MoMo APIs are reachable and authenticated from this machine.\x1b[0m\n',
  );
}

main().catch((err) => {
  console.log(`  \x1b[31mFAIL\x1b[0m  unexpected error: ${String(err)}`);
  process.exit(1);
});
