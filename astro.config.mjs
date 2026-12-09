import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import { unified } from '@astrojs/markdown-remark';

// SECURITY: Keystatic runs in `local` storage mode, whose API has no
// authentication and can read/write/delete files on the server. It must only
// ever run on a developer's own machine, so the CMS (and the Node adapter it
// needs) is enabled for `astro dev` only. Production builds are fully static.
// To edit content on a live server, switch keystatic.config.ts to
// `storage: { kind: 'github', ... }` (GitHub login) before re-enabling it here.
const isDevServer = process.argv.includes('dev');

// Strip raw HTML such as <script>, <iframe>, on* handlers and javascript: links
// from Markdown content, while keeping heading ids and classes that Astro adds.
const sanitizeSchema = {
  ...defaultSchema,
  clobberPrefix: '',
  attributes: {
    ...defaultSchema.attributes,
    '*': [...(defaultSchema.attributes?.['*'] ?? []), 'className', 'id'],
  },
};

export default defineConfig({
  // Set SITE_URL to your real domain (e.g. https://www.yourdomain.com) for correct canonical URLs and sitemap.
  site: process.env.SITE_URL || 'https://example.com',
  base: process.env.BASE_PATH || '/',
  // Static pages always end in /. The dev server is relaxed so the CMS API (/api/keystatic/...) works.
  trailingSlash: isDevServer ? 'ignore' : 'always',
  integrations: [
    react(),
    sitemap({ filter: (page) => !page.includes('/404') }),
    ...(isDevServer ? [keystatic()] : []),
  ],
  ...(isDevServer ? { adapter: node({ mode: 'standalone' }) } : {}),
  markdown: {
    processor: unified({ rehypePlugins: [[rehypeSanitize, sanitizeSchema]] }),
  },
  vite: {
    build: {
      // Always emit scripts as files so the Content-Security-Policy can
      // forbid inline scripts.
      assetsInlineLimit: 0,
    },
  },
});
