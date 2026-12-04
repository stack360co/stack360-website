export const RATE_LIMIT_WINDOW = 60 * 1000;
export const RATE_LIMIT_MAX_REQUESTS = 5;

/**
 * Meta's lead-form webhook comes from Meta's servers, several leads a minute at busy times, and
 * every request is signed, so it gets a higher limit than the website's forms.
 */
export const META_LEADS_PATH = '/api/leads/meta';
export const RATE_LIMIT_META_MAX_REQUESTS = 120;
/** Instantly's servers send a webhook per reply, unsubscribe or interest change. */
export const INSTANTLY_LEADS_PATH = '/api/leads/instantly';
