import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { isHttpUrl } from './lib/safe-url';

const imagePath = z
  .string()
  .regex(/^(\/(?!\/)|https:\/\/)/, 'Image must be a site path or https URL')
  .optional()
  .nullable();

const faqs = z
  .array(z.object({ question: z.string(), answer: z.string() }))
  .default([]);

// Optional per-page SEO overrides (empty = use the templates in Site Settings).
const seo = {
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
};

const scholarships = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/scholarships' }),
  schema: z.object({
    title: z.string(),
    host: z.string(),
    countries: z.array(z.string()).min(1, 'Pick at least one country'),
    levels: z.array(z.string()).min(1, 'Pick at least one degree level'),
    subjects: z.array(z.string()).default([]),
    funding: z.enum(['fully-funded', 'partially-funded']).default('fully-funded'),
    fundingDetail: z.string().optional().nullable(),
    eligibleNationalities: z.string().default('All nationalities'),
    deadline: z.coerce.date().optional().nullable(),
    deadlineLabel: z.string().optional().nullable(),
    starts: z.string().optional().nullable(),
    awardsCount: z.string().optional().nullable(),
    officialUrl: z.url().refine(isHttpUrl, 'officialUrl must be an http(s) URL'),
    featured: z.boolean().default(false),
    publishedAt: z.coerce.date().optional().nullable(),
    updatedAt: z.coerce.date().optional().nullable(),
    summary: z.string(),
    coverImage: imagePath,
    eligibilityBullets: z.array(z.string()).default([]),
    coverageBullets: z.array(z.string()).default([]),
    applicationSteps: z.array(z.string()).default([]),
    faqs,
    ...seo,
  }),
});

const countries = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/countries' }),
  schema: z.object({
    name: z.string(),
    shortName: z.string().optional().nullable(),
    code: z.string().length(2, 'Use the 2-letter ISO code, e.g. us'),
    region: z.string().default('Other'),
    intro: z.string().optional().nullable(),
    averageTuition: z.string().optional().nullable(),
    livingCost: z.string().optional().nullable(),
    language: z.string().optional().nullable(),
    postStudyWork: z.string().optional().nullable(),
    popular: z.boolean().default(false),
    faqs,
    ...seo,
  }),
});

const levels = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/levels' }),
  schema: z.object({
    name: z.string(),
    order: z.number().default(10),
    intro: z.string().optional().nullable(),
    faqs,
    ...seo,
  }),
});

const subjects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/subjects' }),
  schema: z.object({
    name: z.string(),
    intro: z.string().optional().nullable(),
    faqs,
    ...seo,
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    category: z.string().default('News'),
    author: z.string().default('Editorial Team'),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional().nullable(),
    excerpt: z.string(),
    tags: z.array(z.string()).default([]),
    coverImage: imagePath,
    ...seo,
  }),
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    category: z.string().default('Application Tips'),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional().nullable(),
    readTime: z.string().default('6 min read'),
    excerpt: z.string(),
    coverImage: imagePath,
    ...seo,
  }),
});

export const collections = { scholarships, countries, levels, subjects, news, guides };
