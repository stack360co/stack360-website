import { type NextRequest, NextResponse } from 'next/server';
import { calendlyInvitee } from '@/helpers/calendly-invitee';
import { deliverLead } from '@/helpers/deliver-lead';
import { type GhlLeadKind, syncLeadToGhl } from '@/helpers/ghl';
import { sendKitEmail } from '@/helpers/kit-email';
import { sendAutoReply } from '@/helpers/lead-autoreply';
import {
  describeDomain,
  describeLead,
  domainRegistration,
  type LeadContextData,
  leadContextSchema,
} from '@/helpers/lead-context';
import { checkLeadQuality, type LeadQuality } from '@/helpers/lead-quality';
import { summarizeForm } from '@/helpers/markdown';
import { getClientIp } from '@/lib/client-ip';
import { FORM_FALLBACK_MESSAGE, isLikelySpam } from '@/lib/form-guard';
import { bookingPayloadSchema } from '@/schema/booking';
import { contactSchema } from '@/schema/contact';
import { hirePayloadSchema } from '@/schema/hire';
import { kitSchema } from '@/schema/kit';

const MAX_BODY_BYTES = 20_000;

/**
 * The lead into GoHighLevel, beside the Mattermost post and the sales@ email (HQ, 3 Dec 2026).
 * Never throws: GHL being down or unset must not cost us the lead. A booking needs the invitee's
 * email from Calendly first.
 */
async function syncToCrm(
  formType: GhlLeadKind,
  data: Record<string, unknown>,
  context: LeadContextData
): Promise<void> {
  try {
    const text = (key: string) =>
      typeof data[key] === 'string' && (data[key] as string).trim()
        ? (data[key] as string)
        : undefined;
    const person =
      formType === 'booking'
        ? await calendlyInvitee(String(data.inviteeUri ?? ''))
        : { name: text('name'), email: text('email') ?? '' };
    if (!person?.email) {
      if (formType === 'booking') {
        console.info(
          'GoHighLevel sync skipped for a booking: no invitee email (no Calendly token, or the lookup failed)'
        );
      }
      return;
    }
    await syncLeadToGhl({
      kind: formType,
      name: person.name,
      email: person.email,
      company: text('company'),
      context,
    });
  } catch (error) {
    console.error('GoHighLevel sync failed', error instanceof Error ? error.name : error);
  }
}

const payloadSchemas = {
  contact: contactSchema,
  hire: hirePayloadSchema,
  booking: bookingPayloadSchema,
  kit: kitSchema,
};

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json(
      { success: false, error: 'Your message is too long.' },
      { status: 413 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid request.' }, { status: 400 });
  }

  // Bots get the same reply as a real submission, so they have no reason to retry.
  if (isLikelySpam(body)) {
    return NextResponse.json({ success: true });
  }

  const formType = body.formType;
  const schema =
    typeof formType === 'string' && formType in payloadSchemas
      ? payloadSchemas[formType as keyof typeof payloadSchemas]
      : null;
  if (!schema) {
    return NextResponse.json({ success: false, error: 'Invalid request.' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: parsed.error.issues[0]?.message ?? 'Please check the form and try again.',
      },
      { status: 400 }
    );
  }

  // Calendly bookings arrive without a name or email; those are in Calendly itself.
  const person: { name?: string; email?: string; company?: string } =
    'email' in parsed.data ? parsed.data : {};
  const context = leadContextSchema.parse(body.context ?? {});
  const domain = person.email ? await domainRegistration(person.email) : undefined;
  const leadContext = describeLead({
    context,
    domain: domain && describeDomain(domain),
    email: person.email,
    headers: request.headers,
  });

  // Spam, scams and vendor pitches still reach Mattermost and sales@, marked, but stay out of
  // GoHighLevel (HQ for Waris, 4 Dec 2026). A booking has no text to judge, so it always goes in.
  const { message, notes } = parsed.data as { message?: string; notes?: string };
  const quality: LeadQuality =
    formType === 'booking'
      ? { filtered: false, reasons: [] }
      : checkLeadQuality({ ...person, message: message ?? notes, domainDays: domain?.days });
  if (quality.filtered) {
    console.info(`Lead kept out of GoHighLevel (${formType}): ${quality.reasons.join('; ')}`);
  }

  const summary = {
    ...summarizeForm(formType as string, parsed.data),
    filtered: quality.filtered ? quality.reasons : undefined,
  };

  // The lead goes to Mattermost and to sales@, and into GoHighLevel at the same time. One of the
  // first two landing is enough; if neither did, the visitor is given the sales email instead of
  // the raw error. GoHighLevel's result never changes the reply, and neither does the gate: a
  // filtered sender gets the same answer and emails as anyone else.
  const [delivered] = await Promise.all([
    deliverLead(summary, leadContext, person),
    quality.filtered
      ? undefined
      : syncToCrm(formType as GhlLeadKind, parsed.data as Record<string, unknown>, context),
  ]);
  if (delivered) {
    // Confirm receipt to the sender: fixed text, once per address. A failure here is only logged,
    // because the enquiry itself already reached us.
    if ((formType === 'contact' || formType === 'hire') && person.email) {
      try {
        await sendAutoReply({ to: person.email, form: formType, ip: getClientIp(request) });
      } catch (error) {
        console.error('Lead auto-reply failed', error);
      }
    }
    // The MTD kit request is answered with the kit itself, not the "we got your message" reply.
    if (formType === 'kit' && person.email) {
      try {
        const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
        await sendKitEmail({ to: person.email, ip: getClientIp(request), host });
      } catch (error) {
        console.error('Kit email failed', error);
      }
    }
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ success: false, error: FORM_FALLBACK_MESSAGE }, { status: 502 });
}
