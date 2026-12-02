import { type NextRequest, NextResponse } from 'next/server';
import { envVars } from '@/config/env';
import {
  handleMetaLead,
  hasValidSignature,
  leadgenChanges,
  sameSecret,
} from '@/helpers/meta-leads';

/**
 * Meta's lead-form webhook (Facebook and Instagram instant forms). The Meta app's webhook URL is
 * https://stack360.co/api/leads/meta, subscribed to the Page's `leadgen` field. How each lead is
 * handled is in src/helpers/meta-leads.ts.
 */

const MAX_BODY_BYTES = 1_000_000;

/** Meta's subscribe check: echo `hub.challenge` when `hub.verify_token` is ours. */
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const expected = envVars.META_WEBHOOK_VERIFY_TOKEN?.trim();
  const token = params.get('hub.verify_token') ?? '';
  const challenge = params.get('hub.challenge') ?? '';
  if (
    !expected ||
    params.get('hub.mode') !== 'subscribe' ||
    !sameSecret(token, expected) ||
    !/^[A-Za-z0-9_-]{1,200}$/.test(challenge)
  ) {
    return new NextResponse('Forbidden', { status: 403 });
  }
  return new NextResponse(challenge, { headers: { 'Content-Type': 'text/plain' } });
}

export async function POST(request: NextRequest) {
  const appSecret = envVars.META_APP_SECRET?.trim();
  if (!appSecret) {
    // 503, so Meta keeps resending until the setting is there.
    console.error('Meta lead webhook: META_APP_SECRET is not set, so no lead can be checked.');
    return NextResponse.json({ error: 'Not set up.' }, { status: 503 });
  }

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Too large.' }, { status: 413 });
  }
  const raw = Buffer.from(await request.arrayBuffer());
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Too large.' }, { status: 413 });
  }
  if (!hasValidSignature(raw, request.headers.get('x-hub-signature-256'), appSecret)) {
    return NextResponse.json({ error: 'Bad signature.' }, { status: 403 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw.toString('utf8'));
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }
  const leads = leadgenChanges(payload, envVars.META_PAGE_ID?.trim() || undefined);
  if (!leads) {
    return NextResponse.json({ error: 'Not a Meta webhook.' }, { status: 400 });
  }

  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const outcomes = await Promise.all(leads.map((lead) => handleMetaLead(lead, host)));
  if (outcomes.includes('failed')) {
    // Meta resends the whole notice; the leads that did go through are skipped next time.
    return NextResponse.json({ received: true, retry: true }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
