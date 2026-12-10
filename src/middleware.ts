import { defineMiddleware } from 'astro:middleware';

// Adds security headers to responses rendered on the server (the CMS at /keystatic).
// Static pages get the same headers from public/_headers on Cloudflare.
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  if (context.isPrerendered) return response;
  const h = response.headers;
  h.set('X-Frame-Options', 'DENY');
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  h.set('Strict-Transport-Security', 'max-age=31536000');
  // Keep the CMS out of search results.
  if (context.url.pathname.includes('/keystatic')) h.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
});
