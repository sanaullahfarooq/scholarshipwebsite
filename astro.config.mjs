import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import node from '@astrojs/node';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import { unified } from '@astrojs/markdown-remark';

// Three ways this site is built:
//
// 1. `npm run dev`             Local CMS at /keystatic, saving files on your PC.
//                              Keystatic `local` mode has NO login, so it only ever runs on your machine.
// 2. DEPLOY_TARGET=cloudflare  Static pages + the CMS on a Cloudflare Worker at /keystatic (and /admin).
//                              The CMS uses GitHub storage: editors sign in with GitHub and every save
//                              is a commit, so only people with write access to the repository can edit.
// 3. anything else             Fully static site with no CMS (GitHub Pages).
const isDevServer = process.argv.includes('dev');
const isCloudflare = !isDevServer && process.env.DEPLOY_TARGET === 'cloudflare';
const withCms = isDevServer || isCloudflare;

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
  // Static pages always end in /. When the CMS is included the setting is relaxed,
  // because the Keystatic API (/api/keystatic/...) is called without a trailing slash.
  trailingSlash: withCms ? 'ignore' : 'always',
  integrations: [
    react(),
    sitemap({ filter: (page) => !page.includes('/404') && !page.includes('/keystatic') && !page.includes('/admin') }),
    ...(withCms ? [keystatic()] : []),
  ],
  ...(isDevServer ? { adapter: node({ mode: 'standalone' }) } : {}),
  ...(isCloudflare
    ? {
        adapter: cloudflare({
          // Images are served as uploaded; no paid Cloudflare Images binding needed.
          imageService: 'passthrough',
          prerenderEnvironment: 'node',
        }),
        // Short, memorable address for the CMS.
        redirects: { '/admin': '/keystatic' },
      }
    : {}),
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
