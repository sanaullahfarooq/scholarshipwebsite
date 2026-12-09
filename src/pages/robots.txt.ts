import type { APIContext } from 'astro';
import { link } from '../lib/site';

export function GET(context: APIContext) {
  const sitemap = new URL(link('/sitemap-index.xml'), context.site ?? 'https://example.com').href;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
