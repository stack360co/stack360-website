/**
 * The name and email of a booking's invitee, read from Calendly's API, so a booking made on the
 * site can become a GoHighLevel contact. Calendly's embed tells the page only the booking's links,
 * never the person. Needs CALENDLY_API_TOKEN or CALENDLY_API_KEY (a Calendly personal access token, set on the Amplify
 * app, never in a chat); without it bookings still reach Mattermost and sales@ as before, but not
 * GHL. `uri` is already checked by bookingPayloadSchema to be an api.calendly.com invitee link, so
 * the token is never sent anywhere else.
 */
export async function calendlyInvitee(
  uri: string
): Promise<{ name?: string; email: string } | null> {
  // Waris saved it on Amplify as CALENDLY_API_KEY (3 Dec 2026); either name works.
  const token = (process.env.CALENDLY_API_TOKEN ?? process.env.CALENDLY_API_KEY)?.trim();
  if (!token || !uri.startsWith('https://api.calendly.com/')) {
    return null;
  }
  try {
    const response = await fetch(uri, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      console.error(`Calendly invitee lookup failed: ${response.status}`);
      return null;
    }
    const data = (await response.json()) as { resource?: { name?: string; email?: string } };
    const email = data.resource?.email?.trim();
    return email ? { name: data.resource?.name?.trim() || undefined, email } : null;
  } catch (error) {
    console.error(
      `Calendly invitee lookup failed: ${error instanceof Error ? error.name : 'error'}`
    );
    return null;
  }
}
