export type KeyValuePair = { label: string; value?: string | null };

/** One enquiry's contents, shared by the Mattermost post and the sales@ email. */
export type FormSummary = {
  /** Markdown heading for the Mattermost post. */
  title: string;
  /** Short name for the email subject, e.g. "Contact form". */
  label: string;
  fields: KeyValuePair[];
  bodyHeader?: string;
  bodyContent?: string | null;
  /** Where it was sent, for the email's first line ("Kit download from …"). Default stack360.co. */
  source?: string;
  /** Set when the lead quality gate kept this lead out of GoHighLevel: the reasons. */
  filtered?: string[];
};

/** Marks a lead the quality gate kept out of GoHighLevel, in the email subject and Mattermost. */
export const FILTERED_TAG = '[Filtered – not sent to CRM]';

/** What a filtered lead says under its heading, in Mattermost and in the email. */
export function filteredNote(reasons: string[]): string {
  return `Why: ${reasons.join('; ')}. It still came here so you can check it. If it's a real enquiry, add it to GoHighLevel by hand.`;
}

/** Set as `via` on Meta lead forms' data, so the shared formats say where the lead came from. */
export const META_FORM_SOURCE = 'a Facebook or Instagram lead form';

function buildMarkdownMessage({
  title,
  fields,
  bodyHeader,
  bodyContent,
  filtered,
}: FormSummary): string {
  const lines: (string | null)[] = filtered?.length
    ? [`${title} ${FILTERED_TAG}`, '', `**${filteredNote(filtered)}**`, '']
    : [title, ''];

  fields.forEach(({ label, value }) => {
    if (value) {
      lines.push(`**${label}:** ${value}`);
    }
  });

  if (bodyContent) {
    lines.push('');
    if (bodyHeader) {
      lines.push(`**${bodyHeader}:**`);
    }
    lines.push(bodyContent);
  }

  return lines.filter(Boolean).join('\n');
}

const formSummaries: Record<string, (data: Record<string, any>) => FormSummary> = {
  contact: ({ name, email, company, message }) => ({
    title: '## 📩 New Contact Form Submission',
    label: 'Contact form',
    fields: [
      { label: 'Name', value: name },
      { label: 'Email', value: email },
      { label: 'Company', value: company },
    ],
    bodyHeader: 'Message',
    bodyContent: message,
  }),

  hire: ({ name, email, company, skillLabels, needLabel, notes }) => ({
    title: '## 💼 New Hire Talent Request',
    label: 'Hire request',
    fields: [
      { label: 'Name', value: name },
      { label: 'Email', value: email },
      { label: 'Company', value: company },
      { label: 'Skills', value: skillLabels },
      { label: 'Need', value: needLabel },
    ],
    bodyHeader: 'Notes',
    bodyContent: notes,
  }),

  // A download, not a request for a call: the label says so in the sales@ subject and Mattermost.
  // The same format whether it came from /lp/accounting-automation#kit or a Meta lead form.
  kit: ({ name, email, company, mtdClients, via }) => ({
    title: '## 📘 Kit download: MTD client-chasing kit',
    label: 'Kit download',
    fields: [
      { label: 'Name', value: name },
      { label: 'Email', value: email },
      { label: 'Practice', value: company },
      { label: 'MTD clients', value: mtdClients },
    ],
    bodyContent: `Asked for the free MTD client-chasing kit ${via ? `in ${via}` : 'on stack360.co (see "Sent from" under Lead context)'}; the site emails them the links (once per address). This is not a review request: they have not asked for a call.`,
    source: via,
  }),

  // Meta lead form "founding-v1" (the founding practice offer, Ad C).
  founding: ({ name, email, company, role, mtdClients, via }) => ({
    title: '## 🏷️ Founding offer: application',
    label: 'Founding offer',
    fields: [
      { label: 'Name', value: name },
      { label: 'Email', value: email },
      { label: 'Practice', value: company },
      { label: 'Role', value: role },
      { label: 'MTD clients', value: mtdClients },
    ],
    bodyContent:
      'Applied for the founding practice offer. The form’s thank-you screen promised a reply within one working day.',
    source: via,
  }),

  // A Meta lead form with no format of its own yet: every answer is listed as sent.
  meta: ({ name, email, company, role, mtdClients, via }) => ({
    title: '## 📣 Meta lead form',
    label: 'Meta lead form',
    fields: [
      { label: 'Name', value: name },
      { label: 'Email', value: email },
      { label: 'Company', value: company },
      { label: 'Role', value: role },
      { label: 'MTD clients', value: mtdClients },
    ],
    bodyContent:
      'Sent a Facebook or Instagram lead form the site has no format for yet (see Form under Lead context), so no email went to them. Check the answers and reply as usual.',
    source: via,
  }),

  booking: ({ inviteeUri, eventUri }) => ({
    title: '## 📅 New Calendly Booking From The Website',
    label: 'Calendly booking',
    fields: [
      { label: 'Calendly invitee', value: inviteeUri },
      { label: 'Calendly event', value: eventUri },
    ],
    bodyContent: 'Their name, email and time are in Calendly. This adds how they found us.',
  }),
};

export function summarizeForm(formType: string, reqBody: Record<string, any>): FormSummary {
  const summarize = formSummaries[formType];
  if (!summarize) {
    throw new Error(`Invalid Form Type detected: ${formType}`);
  }
  return summarize(reqBody);
}

export function generateFormText(summary: FormSummary, leadContext: KeyValuePair[] = []): string {
  const contextLines = leadContext
    .filter(({ value }) => value)
    .map(({ label, value }) => `**${label}:** ${value}`);
  const message = buildMarkdownMessage(summary);
  const text = contextLines.length
    ? [message, '', '#### Lead context', ...contextLines].join('\n')
    : message;
  // Visitor text must not be able to ping the whole channel.
  return text.replace(/@(channel|all|here)\b/gi, '@​$1');
}
