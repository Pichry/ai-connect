/**
 * One-shot MTN MoMo sandbox setup.
 *
 * Usage:
 *   npm run momo-setup -- <YOUR_COLLECTIONS_SUBSCRIPTION_KEY>
 *
 * What it does:
 *   1. Generates a UUID (this becomes the API User ID)
 *   2. POST /v1_0/apiuser to register the API User in the sandbox
 *   3. POST /v1_0/apiuser/{id}/apikey to generate an API Key
 *   4. Prints the three values to paste into backend/.env
 */

import { randomUUID } from 'node:crypto';

const SANDBOX_BASE = 'https://sandbox.momodeveloper.mtn.com';

async function main() {
  const subscriptionKey = process.argv[2];
  if (!subscriptionKey) {
    console.error(
      'Usage: npm run momo-setup -- "<YOUR_COLLECTIONS_SUBSCRIPTION_KEY>"',
    );
    process.exit(1);
  }

  const apiUserId = randomUUID();
  const callbackHost = 'webhook.site'; // placeholder; replace with your real host later

  console.log(`Generated API User ID: ${apiUserId}`);
  console.log('Creating API User in sandbox...');

  const createUser = await fetch(`${SANDBOX_BASE}/v1_0/apiuser`, {
    method: 'POST',
    headers: {
      'X-Reference-Id': apiUserId,
      'Ocp-Apim-Subscription-Key': subscriptionKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ providerCallbackHost: callbackHost }),
  });

  if (!createUser.ok && createUser.status !== 201) {
    const text = await createUser.text();
    console.error(`Create API User failed (${createUser.status}): ${text}`);
    process.exit(1);
  }
  console.log(`  ✔ API User created (${createUser.status})`);

  console.log('Creating API Key for that user...');
  const createKey = await fetch(
    `${SANDBOX_BASE}/v1_0/apiuser/${apiUserId}/apikey`,
    {
      method: 'POST',
      headers: { 'Ocp-Apim-Subscription-Key': subscriptionKey },
    },
  );

  if (!createKey.ok) {
    const text = await createKey.text();
    console.error(`Create API Key failed (${createKey.status}): ${text}`);
    process.exit(1);
  }

  const { apiKey } = (await createKey.json()) as { apiKey: string };

  console.log('\n=== Paste these into backend/.env ===\n');
  console.log(`MOMO_TARGET_ENVIRONMENT=sandbox`);
  console.log(`MOMO_SUBSCRIPTION_KEY=${subscriptionKey}`);
  console.log(`MOMO_API_USER_ID=${apiUserId}`);
  console.log(`MOMO_API_KEY=${apiKey}`);
  console.log(`MOMO_CALLBACK_HOST=${callbackHost}`);
  console.log('\n(Then restart the backend.)');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
