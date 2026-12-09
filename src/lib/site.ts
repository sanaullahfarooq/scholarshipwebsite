import settings from '../content/settings/site.json';

export type SiteSettings = typeof settings;
export const site: SiteSettings = settings;
export const year = String(settings.targetYear || new Date().getFullYear() + 1);

const BASE = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

/** Internal link that respects the deploy base path (e.g. /repo-name on GitHub Pages). */
export function link(path = '/'): string {
  if (/^(https?:|mailto:|#)/i.test(path)) return path;
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${p}` || '/';
}

/** Public asset path (images uploaded via the CMS start with /images/...). */
export function asset(path?: string | null): string | undefined {
  if (!path) return undefined;
  return path.startsWith('/') ? link(path) : path;
}

/** Fill {placeholders} in an SEO template and tidy whitespace. */
export function fill(template: string | undefined | null, vars: Record<string, string | number>): string {
  const all: Record<string, string | number> = { year, site: site.siteName, ...vars };
  return (template || '')
    .replace(/\{(\w+)\}/g, (_, k) => (all[k] === undefined ? '' : String(all[k])))
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.:;])/g, '$1')
    // "1 scholarships" → "1 scholarship" (also "1 Master's scholarships")
    .replace(/\b1 ((?:\S+ ){0,2}?scholarship)s\b/gi, '1 $1')
    .trim();
}

export function formatDate(d?: Date | null): string {
  if (!d) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function isoDate(d?: Date | null): string | undefined {
  return d ? d.toISOString().slice(0, 10) : undefined;
}
