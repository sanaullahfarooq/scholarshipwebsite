import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site, link } from '../lib/site';
import { loadData, paths } from '../lib/data';

// Latest scholarships and news in one feed (used for social auto-posting and newsletters).
export async function GET(context: APIContext) {
  const d = await loadData();
  const items = [
    ...d.scholarships.map((s) => ({
      title: s.data.title,
      description: s.data.summary,
      link: link(paths.scholarship(s.id)),
      pubDate: s.data.publishedAt ?? s.data.updatedAt ?? new Date(),
      categories: ['Scholarship', ...s.data.countries, ...s.data.levels],
    })),
    ...d.news.map((n) => ({
      title: n.data.title,
      description: n.data.excerpt,
      link: link(paths.news(n.id)),
      pubDate: n.data.publishedAt,
      categories: ['News', n.data.category],
    })),
  ]
    .sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime())
    .slice(0, 50);

  return rss({
    title: `${site.siteName} – ${site.siteTagline}`,
    description: 'Latest scholarships and scholarship news for international students.',
    site: context.site ?? 'https://example.com',
    items,
  });
}
