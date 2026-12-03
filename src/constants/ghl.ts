/**
 * GoHighLevel, the CRM since 3 Dec 2026 (Waris: "close twenty and replace with gohighlevel"). IDs
 * from HQ's note "2026-12-03 HQ - GoHighLevel setup plan": HQ built the pipeline and fields
 * through the API. If HQ rebuilds a field, its ID changes here too. None of these is secret; the
 * token (GHL_API_TOKEN) is, and lives only in the Amplify app's settings.
 */
export const GHL_API = 'https://services.leadconnectorhq.com';
export const GHL_API_VERSION = '2021-07-28';

/** The "Stack360" sub-account. GHL_LOCATION_ID overrides it. */
export const GHL_DEFAULT_LOCATION_ID = 'tsyQjlQNqoMziqBYBux3';

export const GHL_PIPELINE = {
  id: 'O1DAJzbU7LS7bBbnCHkb',
  stages: {
    newLead: '37a08d2d-f0ef-490d-a407-45340c848ab4',
    vetted: 'dddcfa95-b7aa-4cf5-bc8c-7e987a1837ed',
    contacted: 'b2733a41-e7bf-4043-9996-49053e6a0099',
    callBooked: '19fba6dd-1840-4181-b05c-d0a59aff8830',
    proposalSent: 'ad13b744-4206-47bc-88a0-e15a03e97cfd',
    onHold: 'aea27393-ed83-47bc-a5ec-f95890cd0dcd',
    won: '97dab2bd-7d2c-4b22-900f-74974452b4fa',
  },
} as const;

/** A booking moves an open opportunity forward to "Call booked", never back. */
export const GHL_STAGES_BEFORE_CALL = new Set<string>([
  GHL_PIPELINE.stages.newLead,
  GHL_PIPELINE.stages.vetted,
  GHL_PIPELINE.stages.contacted,
]);

/** Opportunity custom fields (dropdowns: the value must be one of GHL's options exactly). */
export const GHL_OPPORTUNITY_FIELDS = {
  leadSource: 'C2YLXzhBbhUyoLhphZwC',
  enquiryVia: 'yk7QQK1evPKytw7jqZHk',
  niche: '7Z00oWjEJcAckI7dhch4',
  scamCheck: 'cRwd2aWEIgOvDrTvXM7F',
} as const;

/** Contact custom fields. */
export const GHL_CONTACT_FIELDS = {
  utmSource: '7bu8yStEsEkjA52wZkWv',
  utmMedium: 'lx571D3KPldRdkPvKpxz',
  utmCampaign: 'fsGWSKL4oRCq2X5fQL8I',
  utmTerm: 'IJNcaiIhk6zXwMo8ZgNQ',
  utmContent: '2qD4HbFxf5YYPR4UZga8',
  adClickId: 'u5v7bBAMlcoTB0WCYJUr',
  adClickType: 'LxYVgDllHe82CHhjoR9s',
  adClickAt: '9kFLKeAvpAjvi6yI1VxB',
  adConsent: 'GNj6NdtYeBgJ99MYGjCj',
  landingPage: 'YLAFo5Nhx3YN30YKbM4O',
  firstReferrer: 'u5MwEfKMaU4pciQaFKZl',
  enquiryPage: 'mOxSjIzVDilloDvuBGZH',
  jobTitle: 'W6hoSzARF0JGWLMjVkVw',
} as const;

/** Kit leads get this tag: follow-ups stay about the kit only (PECR). */
export const GHL_KIT_TAG = 'kit download';

/** Replies to our cold emails (Instantly). HQ's GHL workflow adds the reply task. */
export const GHL_COLD_REPLY_TAG = 'cold email reply';

/** Opted out: never email them again (PECR). Set with email DND. */
export const GHL_DO_NOT_CONTACT_TAG = 'do not contact';
