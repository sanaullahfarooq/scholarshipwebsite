import { getCollection, type CollectionEntry } from 'astro:content';
import { site, fill } from './site';

export type Scholarship = CollectionEntry<'scholarships'>;
export type Country = CollectionEntry<'countries'>;
export type Level = CollectionEntry<'levels'>;
export type Subject = CollectionEntry<'subjects'>;
export type News = CollectionEntry<'news'>;
export type Guide = CollectionEntry<'guides'>;

export const FUNDING = [
  { id: 'fully-funded', name: 'Fully Funded' },
  { id: 'partially-funded', name: 'Partially Funded' },
] as const;
export type FundingId = (typeof FUNDING)[number]['id'];

// ---------- URL scheme (single source of truth) ----------
export const paths = {
  scholarship: (id: string) => `/scholarships/${id}/`,
  country: (id: string) => `/scholarships-in-${id}/`,
  level: (id: string) => `/${id}-scholarships/`,
  subject: (id: string) => `/${id}-scholarships/`,
  funding: (id: string) => `/${id}-scholarships/`,
  levelCountry: (levelId: string, countryId: string) => `/${levelId}-scholarships-in-${countryId}/`,
  news: (id: string) => `/news/${id}/`,
  guide: (id: string) => `/guides/${id}/`,
};

export const countryLabel = (c: Country) => c.data.shortName || c.data.name;

// ---------- Status ----------
export type Status = 'open' | 'closing' | 'closed' | 'rolling';

export function daysLeft(deadline?: Date | null): number | null {
  if (!deadline) return null;
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((deadline.getTime() - today) / 86_400_000);
}

export function statusOf(s: Scholarship): Status {
  const d = daysLeft(s.data.deadline);
  if (d === null) return 'rolling';
  if (d < 0) return 'closed';
  if (d <= 30) return 'closing';
  return 'open';
}

export const isOpen = (s: Scholarship) => statusOf(s) !== 'closed';

export function deadlineText(s: Scholarship): string {
  if (s.data.deadlineLabel?.trim()) return s.data.deadlineLabel.trim();
  if (!s.data.deadline) return 'Rolling';
  return s.data.deadline.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

const published = (s: Scholarship) => (s.data.publishedAt ?? s.data.updatedAt ?? new Date(0)).getTime();

/** Open scholarships first (newest first), closed ones at the end. */
export function sortForListing(items: Scholarship[]): Scholarship[] {
  return [...items].sort((a, b) => {
    const oa = isOpen(a) ? 0 : 1;
    const ob = isOpen(b) ? 0 : 1;
    return oa - ob || published(b) - published(a);
  });
}

export function sortByDeadline(items: Scholarship[]): Scholarship[] {
  return [...items]
    .filter((s) => s.data.deadline && isOpen(s))
    .sort((a, b) => a.data.deadline!.getTime() - b.data.deadline!.getTime());
}

// ---------- Loading + validation ----------
let cache: Awaited<ReturnType<typeof build>> | undefined;

export async function loadData() {
  cache ??= await build();
  return cache;
}

async function build() {
  const [scholarships, countries, levels, subjects, news, guides] = await Promise.all([
    getCollection('scholarships'),
    getCollection('countries'),
    getCollection('levels'),
    getCollection('subjects'),
    getCollection('news'),
    getCollection('guides'),
  ]);

  const countryById = new Map(countries.map((c) => [c.id, c]));
  const levelById = new Map(levels.map((l) => [l.id, l]));
  const subjectById = new Map(subjects.map((s) => [s.id, s]));

  // Fail the build with a clear message if a scholarship points at a missing category.
  const problems: string[] = [];
  for (const s of scholarships) {
    for (const id of s.data.countries) if (!countryById.has(id)) problems.push(`${s.id}: unknown country "${id}"`);
    for (const id of s.data.levels) if (!levelById.has(id)) problems.push(`${s.id}: unknown level "${id}"`);
    for (const id of s.data.subjects) if (!subjectById.has(id)) problems.push(`${s.id}: unknown subject "${id}"`);
  }
  // Level, subject and funding pages share the /<slug>-scholarships/ namespace.
  const seen = new Map<string, string>();
  for (const [kind, ids] of [
    ['level', levels.map((l) => l.id)],
    ['subject', subjects.map((s) => s.id)],
    ['funding', FUNDING.map((f) => f.id)],
  ] as const) {
    for (const id of ids) {
      if (seen.has(id)) problems.push(`URL clash: ${kind} "${id}" and ${seen.get(id)} "${id}" both use /${id}-scholarships/`);
      seen.set(id, kind);
    }
  }
  if (problems.length) throw new Error(`Content problems:\n  - ${problems.join('\n  - ')}`);

  const sortedLevels = [...levels].sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name));
  const sortedSubjects = [...subjects].sort((a, b) => a.data.name.localeCompare(b.data.name));
  const sortedCountries = [...countries].sort((a, b) => a.data.name.localeCompare(b.data.name));

  const all = sortForListing(scholarships);
  const inCountry = (id: string) => all.filter((s) => s.data.countries.includes(id));
  const inLevel = (id: string) => all.filter((s) => s.data.levels.includes(id));
  // Scholarships open to all subjects (no subject chosen) appear on every subject page, after specific ones.
  const inSubject = (id: string) => [
    ...all.filter((s) => s.data.subjects.includes(id)),
    ...all.filter((s) => s.data.subjects.length === 0),
  ];
  const inFunding = (id: string) => all.filter((s) => s.data.funding === id);

  const countryCount = new Map(countries.map((c) => [c.id, inCountry(c.id).length]));
  const levelCount = new Map(levels.map((l) => [l.id, inLevel(l.id).length]));

  const byDate = <T extends { data: { publishedAt: Date } }>(xs: T[]) =>
    [...xs].sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());

  return {
    scholarships: all,
    countries: sortedCountries,
    levels: sortedLevels,
    subjects: sortedSubjects,
    news: byDate(news),
    guides: byDate(guides),
    countryById,
    levelById,
    subjectById,
    inCountry,
    inLevel,
    inSubject,
    inFunding,
    countryCount,
    levelCount,
    popularCountries: sortedCountries.filter((c) => c.data.popular),
  };
}

export type Data = Awaited<ReturnType<typeof loadData>>;

// ---------- Taxonomy pages (one route generates all of them) ----------
export type TaxPage =
  | { kind: 'country'; slug: string; country: Country; items: Scholarship[] }
  | { kind: 'level'; slug: string; level: Level; items: Scholarship[] }
  | { kind: 'subject'; slug: string; subject: Subject; items: Scholarship[] }
  | { kind: 'funding'; slug: string; funding: (typeof FUNDING)[number]; items: Scholarship[] }
  | { kind: 'levelCountry'; slug: string; level: Level; country: Country; items: Scholarship[] };

const trim = (p: string) => p.replace(/^\/|\/$/g, '');

export function taxonomyPages(d: Data): TaxPage[] {
  const pages: TaxPage[] = [];
  for (const country of d.countries)
    pages.push({ kind: 'country', slug: trim(paths.country(country.id)), country, items: d.inCountry(country.id) });
  for (const level of d.levels)
    pages.push({ kind: 'level', slug: trim(paths.level(level.id)), level, items: d.inLevel(level.id) });
  for (const subject of d.subjects)
    pages.push({ kind: 'subject', slug: trim(paths.subject(subject.id)), subject, items: d.inSubject(subject.id) });
  for (const funding of FUNDING)
    pages.push({ kind: 'funding', slug: trim(paths.funding(funding.id)), funding, items: d.inFunding(funding.id) });
  // Combination pages only when at least one scholarship matches (no thin/empty pages).
  for (const level of d.levels)
    for (const country of d.countries) {
      const items = d.inLevel(level.id).filter((s) => s.data.countries.includes(country.id));
      if (items.length) pages.push({ kind: 'levelCountry', slug: trim(paths.levelCountry(level.id, country.id)), level, country, items });
    }
  return pages;
}

/** SEO title/description/H1 for a taxonomy page. */
export function taxonomySeo(p: TaxPage) {
  const t = site.seo;
  const count = p.items.length;
  // Per-page overrides apply to single-taxonomy pages; combination pages always use the template.
  const entry = p.kind === 'country' ? p.country : p.kind === 'level' ? p.level : p.kind === 'subject' ? p.subject : null;
  const vars: Record<string, string | number> = { count };
  let title = '';
  let description = '';
  let name = '';
  switch (p.kind) {
    case 'country':
      vars.country = countryLabel(p.country);
      title = fill(t.countryTitle, vars);
      description = fill(t.countryDescription, vars);
      name = `Scholarships in ${p.country.data.name}`;
      break;
    case 'level':
      vars.level = p.level.data.name;
      title = fill(t.levelTitle, vars);
      description = fill(t.levelDescription, vars);
      name = `${p.level.data.name} Scholarships`;
      break;
    case 'subject':
      vars.subject = p.subject.data.name;
      title = fill(t.subjectTitle, vars);
      description = fill(t.subjectDescription, vars);
      name = `${p.subject.data.name} Scholarships`;
      break;
    case 'funding':
      vars.funding = p.funding.name;
      title = fill(t.fundingTitle, vars);
      description = fill(t.fundingDescription, vars).replace(/Fully Funded|Partially Funded/g, (m) => m.toLowerCase());
      name = `${p.funding.name} Scholarships`;
      break;
    case 'levelCountry':
      vars.level = p.level.data.name;
      vars.country = countryLabel(p.country);
      title = fill(t.levelCountryTitle, vars);
      description = fill(t.levelCountryDescription, vars);
      name = `${p.level.data.name} in ${countryLabel(p.country)}`;
      break;
  }
  if (entry?.data.seoTitle) title = fill(entry.data.seoTitle, vars);
  if (entry?.data.seoDescription) description = fill(entry.data.seoDescription, vars);
  return { title, description, h1: title, name };
}
