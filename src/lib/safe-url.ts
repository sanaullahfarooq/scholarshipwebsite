/**
 * Returns the URL only if it is an absolute http(s) link, otherwise `fallback`.
 * Prevents `javascript:`, `data:` and similar URLs from CMS content ending up
 * in an href, where they would run script when clicked.
 */
export function safeHttpUrl(value: unknown, fallback = '#'): string {
  if (typeof value !== 'string') return fallback;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : fallback;
  } catch {
    return fallback;
  }
}

const EMAIL_RE = /^[^\s@<>"'?&#]+@[^\s@<>"'?&#]+\.[^\s@<>"'?&#]+$/;

/** Returns a `mailto:` link for a plain email address, otherwise `fallback`. */
export function safeMailto(value: unknown, fallback = '#'): string {
  return typeof value === 'string' && EMAIL_RE.test(value.trim())
    ? `mailto:${value.trim()}`
    : fallback;
}

/** Zod refinement helper: true for absolute http(s) URLs only. */
export function isHttpUrl(value: string): boolean {
  return safeHttpUrl(value, '') !== '';
}
