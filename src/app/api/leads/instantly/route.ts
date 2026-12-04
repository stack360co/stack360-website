import { type NextRequest, NextResponse } from 'next/server';
import { markDoNotContact, syncLeadToGhl } from '@/helpers/ghl';
import { classifyInstantlyEvent } from '@/helpers/instantly';
import { sameSecret } from '@/helpers/meta-leads';

/**
 * Instantly webhooks into GoHighLevel (HQ, 3 Dec 2026). Instantly has no GHL integration, so its
 * reply events land here:
 * - reply_received (not an automatic reply) and lead_interested: the GHL contact, tagged "cold
 *   email reply", with one open Sales opportunity at New lead. HQ's GHL workflow adds the task.
 * - lead_unsubscribed, or a reply that asks us to stop: email DND and "do not contact", no
 *   opportunity, and any open one marked lost.
 * - Everything else (opens, sends, bounces, out-of-office): answered and ignored.
 *
 * Instantly is only trusted with INSTANTLY_WEBHOOK_SECRET, sent as the X-Webhook-Secret header
 * (Instantly webhooks carry custom headers). Not in the URL: query strings land in access logs.
 * Waris sets the value on Amplify and in the webhook himself, so it never passes through a chat.
 * Without it, every request is turned away. The secret is never logged.
 *
 * GHL failures are logged and answered 200 anyway, as with website leads: a retry storm would not
 * help, and Instantly keeps the reply in its own inbox.
 */

const MAX_BODY_BYTES = 300_000;

/** Header only: a secret in the URL would end up in access logs and Instantly's webhook history. */
function authorised(request: NextRequest, secret: string): boolean {
  const given = request.headers.get('x-webhook-secret') ?? '';
  return given.length > 0 && sameSecret(given, secret);
}

export async function POST(request: NextRequest) {
  const secret = process.env.INSTANTLY_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ error: 'Not configured.' }, { status: 503 });
  }
  if (!authorised(request, secret)) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Too large.' }, { status: 413 });
  }
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Too large.' }, { status: 413 });
  }
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return NextResponse.json({ error: 'Invalid payload.' }, { status: 400 });
  }

  const decision = classifyInstantlyEvent(payload as Record<string, unknown>);
  if (decision.action === 'ignore') {
    return NextResponse.json({ received: true, action: 'ignored', reason: decision.reason });
  }

  const { lead } = decision;
  const result =
    decision.action === 'optOut'
      ? await markDoNotContact({ ...lead, reason: decision.reason })
      : await syncLeadToGhl({
          kind: 'coldReply',
          email: lead.email,
          name: lead.name,
          company: lead.company,
          website: lead.website,
          campaign: lead.campaign,
          niche: lead.niche,
          context: {
            utmSource: 'instantly',
            utmMedium: 'cold-email',
            utmCampaign: lead.campaign,
          },
        });
  // GHL's error text (never the token) goes back to the only caller that can get here, Instantly,
  // so a failure shows in Instantly's webhook log as well as ours.
  return NextResponse.json({
    received: true,
    action: decision.action,
    ghl: result.status,
    ...(result.status === 'failed' ? { detail: result.detail } : {}),
  });
}
