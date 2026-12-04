/**
 * The free MTD client-chasing kit on /lp/accounting-automation#kit (HQ's plan of 1 Dec 2026,
 * approved by Waris: "Yes, do all four"). The files are built by scripts/mtd-kit and served from
 * an unlisted, noindex folder; the form emails the links, and /kit (for Meta lead forms, whose
 * thank-you screen has one button) offers both. A new version gets a new file name.
 */
export const MTD_KIT_FOLDER = '/downloads/mtd-client-chasing-kit';

export const MTD_KIT_FILES = [
  {
    label: 'The kit (PDF): dates, chase timetable and five email templates',
    button: 'Download the PDF guide',
    path: `${MTD_KIT_FOLDER}/mtd-client-chasing-kit-v1.pdf`,
  },
  {
    label: 'The records tracker (Excel): one row per client, next step worked out for you',
    button: 'Download the Excel tracker',
    path: `${MTD_KIT_FOLDER}/mtd-records-tracker-v1.xlsx`,
  },
] as const;

/** The optional "how many MTD clients" answer: ranges, so nobody has to count. */
export const MTD_CLIENT_RANGES = [
  'Under 25',
  '25 to 100',
  '100 to 250',
  'Over 250',
  'Not sure yet',
] as const;
