import { type NextRequest, NextResponse } from 'next/server';
import {
  INSTANTLY_LEADS_PATH,
  META_LEADS_PATH,
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_META_MAX_REQUESTS,
  RATE_LIMIT_WINDOW,
} from './constants/rate-limit';
import { getClientIp } from './lib/client-ip';
import { rateLimit } from './lib/rate-limit';

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const result = rateLimit(req, {
    windowMs: RATE_LIMIT_WINDOW,
    // Webhooks come from Meta's and Instantly's servers, several a minute at busy times.
    maxRequests:
      pathname === META_LEADS_PATH || pathname === INSTANTLY_LEADS_PATH
        ? RATE_LIMIT_META_MAX_REQUESTS
        : RATE_LIMIT_MAX_REQUESTS,
  });

  if (!result.success) {
    const ip = getClientIp(req);
    console.warn(
      `Rate limit exceeded | IP: ${ip} | Route: ${pathname} | Retry After: ${result.retryAfter}s`
    );
    return NextResponse.json(
      {
        success: false,
        error: 'Too many requests. Please try again later.',
        pathname,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(result.retryAfter),
        },
      }
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*'],
};
