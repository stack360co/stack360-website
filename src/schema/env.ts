import z from 'zod';

export const serverSchema = z.object({
  // =========================
  // Server Variables (Only available on Node.js server)
  // =========================
  // NEXTAUTH_SECRET: z.string().min(1),
  // NEXTAUTH_URL: z.url(),
  // NEXT_URL: z.url(),
  // NEXT_BE_API_URL: z.url(),
  // NEXT_BE_API_HOST_NAME: z.string().min(1),
  // NEXT_BE_API_PORT: z.coerce.number(),
  MATTERMOST_WEBHOOK_ID: z.string().min(1),
  // Optional: also email each website lead to sales@ through Resend. Leave either one unset and
  // leads go to Mattermost only. No min(1): an empty value must not fail the whole server.
  RESEND_API_KEY: z.string().optional(),
  LEAD_EMAIL_FROM: z.string().optional(),
  // Optional: the DynamoDB table that limits the instant auto-reply to people who send the contact
  // or hire form (one per address, three per IP a day). Unset turns the auto-reply off.
  LEAD_AUTOREPLY_TABLE: z.string().optional(),
  // Optional: Facebook and Instagram lead forms (/api/leads/meta). Waris sets these on the Amplify
  // app; never in the repo or a chat. Without the app secret the route turns every lead away.
  // META_APP_SECRET checks Meta's signature; META_SYSTEM_USER_TOKEN fetches each lead;
  // META_WEBHOOK_VERIFY_TOKEN answers Meta's subscribe check; META_PAGE_ID (if set) ignores
  // leads from any other Page.
  META_APP_SECRET: z.string().optional(),
  META_SYSTEM_USER_TOKEN: z.string().optional(),
  META_WEBHOOK_VERIFY_TOKEN: z.string().optional(),
  META_PAGE_ID: z.string().optional(),
  // Optional: GoHighLevel, the CRM (since 3 Dec 2026). GHL_API_TOKEN is a Private Integration
  // token (contacts and opportunities, read and write) that Waris sets on the Amplify app, never in
  // the repo or a chat; without it leads skip GHL quietly. GHL_LOCATION_ID defaults to the
  // Stack360 sub-account. CALENDLY_API_TOKEN (a Calendly personal access token) lets a booking's
  // invitee be looked up, so bookings reach GHL too.
  GHL_API_TOKEN: z.string().optional(),
  GHL_LOCATION_ID: z.string().optional(),
  CALENDLY_API_TOKEN: z.string().optional(),
  // The name the Calendly token was saved under on Amplify (3 Dec 2026); read as an alias.
  CALENDLY_API_KEY: z.string().optional(),
  // Optional: the shared secret Instantly's webhook sends (X-Webhook-Secret header or ?key=) to
  // /api/leads/instantly. Waris sets it on Amplify and in the webhook himself. Unset: every
  // request is turned away.
  INSTANTLY_WEBHOOK_SECRET: z.string().optional(),
});

export const clientSchema = z.object({
  // =========================
  // Client Variables (Available on browser & server)
  // =========================
  // NEXT_PUBLIC_MAIN_DOMAIN: z.string().min(1),
  // NEXT_PUBLIC_PORT: z.coerce.number(),
  NEXT_PUBLIC_NODE_ENV: z.enum(['development', 'production', 'test']),
});

export const envSchema = serverSchema.extend(clientSchema.shape);
export type Env = z.infer<typeof envSchema>;
