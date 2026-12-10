import { config, fields, collection, singleton } from '@keystatic/core';

const faqField = (label: string) =>
  fields.array(
    fields.object({
      question: fields.text({ label: 'Question' }),
      answer: fields.text({ label: 'Answer', multiline: true }),
    }),
    { label, itemLabel: (p) => p.fields.question.value || 'FAQ' }
  );

// Optional per-page SEO overrides. Leave empty to use the templates in Site Settings.
const seoFields = {
  seoTitle: fields.text({
    label: 'SEO title (optional)',
    description: 'Overrides the automatic title. Aim for 50–65 characters.',
  }),
  seoDescription: fields.text({
    label: 'SEO meta description (optional)',
    description: 'Overrides the automatic description. Aim for 140–160 characters.',
    multiline: true,
  }),
};

const REGIONS = ['Africa', 'Asia', 'Europe', 'Middle East', 'North America', 'Oceania', 'South America', 'Other'].map(
  (r) => ({ label: r, value: r })
);

export default config({
  // `npm run dev`: edits are saved as files on your PC ('local' has no login, dev only).
  // Live site (Cloudflare): editors sign in with GitHub and each save is a commit to
  // this repository. Only GitHub users with write access to the repo can save.
  storage: import.meta.env.DEV
    ? { kind: 'local' }
    : { kind: 'github', repo: { owner: 'sanaullahfarooq', name: 'scholarshipwebsite' } },
  ui: {
    brand: { name: 'Scholarship CMS' },
    navigation: {
      Content: ['scholarships', 'news', 'guides'],
      Categories: ['countries', 'levels', 'subjects'],
      Settings: ['siteSettings'],
    },
  },
  collections: {
    scholarships: collection({
      label: 'Scholarships',
      slugField: 'title',
      path: 'src/content/scholarships/*',
      format: { contentField: 'content' },
      columns: ['title', 'deadline'],
      entryLayout: 'content',
      schema: {
        title: fields.slug({
          name: { label: 'Scholarship title', validation: { isRequired: true } },
          slug: {
            label: 'URL slug',
            description: 'Becomes /scholarships/<slug>/. Short and keyword-rich, e.g. chevening-scholarship-uk',
          },
        }),
        host: fields.text({ label: 'Host university / funder', validation: { isRequired: true } }),
        countries: fields.multiRelationship({
          label: 'Study country (one or more)',
          collection: 'countries',
          validation: { length: { min: 1 } },
        }),
        levels: fields.multiRelationship({
          label: 'Degree levels',
          collection: 'levels',
          validation: { length: { min: 1 } },
        }),
        subjects: fields.multiRelationship({
          label: 'Fields of study',
          description: 'Leave empty if the scholarship is open to all subjects.',
          collection: 'subjects',
        }),
        funding: fields.select({
          label: 'Funding type',
          options: [
            { label: 'Fully funded', value: 'fully-funded' },
            { label: 'Partially funded', value: 'partially-funded' },
          ],
          defaultValue: 'fully-funded',
        }),
        fundingDetail: fields.text({
          label: 'Funding detail (optional)',
          description: 'e.g. Tuition + monthly stipend, 50% tuition waiver',
        }),
        eligibleNationalities: fields.text({
          label: 'Eligible nationalities',
          defaultValue: 'All nationalities',
        }),
        deadline: fields.date({
          label: 'Application deadline',
          description: 'Leave blank for rolling deadlines. Past deadlines show as "Closed".',
        }),
        deadlineLabel: fields.text({
          label: 'Deadline text override (optional)',
          description: 'e.g. Rolling, Varies by university',
        }),
        starts: fields.text({ label: 'Programme start', defaultValue: 'September 2027' }),
        awardsCount: fields.text({ label: 'Number of awards', defaultValue: 'Multiple' }),
        officialUrl: fields.url({
          label: 'Official website / application URL',
          validation: { isRequired: true },
        }),
        featured: fields.checkbox({ label: 'Feature on homepage', defaultValue: false }),
        publishedAt: fields.date({ label: 'Published', defaultValue: { kind: 'today' } }),
        updatedAt: fields.date({ label: 'Last updated', defaultValue: { kind: 'today' } }),
        summary: fields.text({
          label: 'Short summary (cards & Google snippet)',
          multiline: true,
          validation: { isRequired: true },
        }),
        coverImage: fields.image({
          label: 'Cover image (optional)',
          directory: 'public/images/uploads',
          publicPath: '/images/uploads/',
        }),
        eligibilityBullets: fields.array(fields.text({ label: 'Criterion' }), {
          label: 'Eligibility criteria',
          itemLabel: (p) => p.value || 'Criterion',
        }),
        coverageBullets: fields.array(fields.text({ label: 'Benefit' }), {
          label: 'What the scholarship covers',
          itemLabel: (p) => p.value || 'Benefit',
        }),
        applicationSteps: fields.array(fields.text({ label: 'Step' }), {
          label: 'How to apply (steps)',
          itemLabel: (p) => p.value || 'Step',
        }),
        faqs: faqField('FAQs'),
        ...seoFields,
        content: fields.markdoc({ label: 'Full description', extension: 'md' }),
      },
    }),

    countries: collection({
      label: 'Countries',
      slugField: 'name',
      path: 'src/content/countries/*',
      format: { contentField: 'content' },
      columns: ['name', 'region'],
      schema: {
        name: fields.slug({
          name: { label: 'Country name', validation: { isRequired: true } },
          slug: {
            label: 'URL slug',
            description: 'Page URL becomes /scholarships-in-<slug>/. e.g. usa, uk, germany. Don\'t change after publishing.',
          },
        }),
        shortName: fields.text({
          label: 'Short name for titles (optional)',
          description: 'e.g. USA, UK. Used in page titles instead of the full name.',
        }),
        code: fields.text({
          label: 'ISO 2-letter code (for the flag)',
          description: 'e.g. us, gb, de, fr, pk, ng',
          validation: { length: { min: 2, max: 2 } },
        }),
        region: fields.select({ label: 'Region', options: REGIONS, defaultValue: 'Europe' }),
        popular: fields.checkbox({ label: 'Show in menus & homepage', defaultValue: true }),
        intro: fields.text({ label: 'Intro paragraph (top of the country page)', multiline: true }),
        averageTuition: fields.text({ label: 'Average tuition' }),
        livingCost: fields.text({ label: 'Living cost' }),
        language: fields.text({ label: 'Language of study' }),
        postStudyWork: fields.text({ label: 'Post-study work visa' }),
        faqs: faqField('Country FAQs'),
        ...seoFields,
        content: fields.markdoc({ label: 'Country study guide (bottom of page)', extension: 'md' }),
      },
    }),

    levels: collection({
      label: 'Degree levels',
      slugField: 'name',
      path: 'src/content/levels/*',
      format: { contentField: 'content' },
      schema: {
        name: fields.slug({
          name: { label: 'Level name', description: "e.g. Master's, PhD", validation: { isRequired: true } },
          slug: { label: 'URL slug', description: 'Page URL becomes /<slug>-scholarships/. e.g. masters, phd' },
        }),
        order: fields.integer({ label: 'Menu order', defaultValue: 10 }),
        intro: fields.text({ label: 'Intro paragraph', multiline: true }),
        faqs: faqField('FAQs'),
        ...seoFields,
        content: fields.markdoc({ label: 'Guide text (bottom of page)', extension: 'md' }),
      },
    }),

    subjects: collection({
      label: 'Subjects',
      slugField: 'name',
      path: 'src/content/subjects/*',
      format: { contentField: 'content' },
      schema: {
        name: fields.slug({
          name: { label: 'Subject name', validation: { isRequired: true } },
          slug: { label: 'URL slug', description: 'Page URL becomes /<slug>-scholarships/. e.g. engineering' },
        }),
        intro: fields.text({ label: 'Intro paragraph', multiline: true }),
        faqs: faqField('FAQs'),
        ...seoFields,
        content: fields.markdoc({ label: 'Guide text (bottom of page)', extension: 'md' }),
      },
    }),

    news: collection({
      label: 'News',
      slugField: 'title',
      path: 'src/content/news/*',
      format: { contentField: 'content' },
      columns: ['title', 'publishedAt'],
      entryLayout: 'content',
      schema: {
        title: fields.slug({
          name: { label: 'Headline', validation: { isRequired: true } },
          slug: { label: 'URL slug', description: 'Becomes /news/<slug>/' },
        }),
        category: fields.select({
          label: 'Category',
          options: ['News', 'Results', 'Deadlines', 'Application Tips', 'Visa & Travel'].map((v) => ({ label: v, value: v })),
          defaultValue: 'News',
        }),
        author: fields.text({ label: 'Author', defaultValue: 'Editorial Team' }),
        publishedAt: fields.date({ label: 'Published', defaultValue: { kind: 'today' } }),
        updatedAt: fields.date({ label: 'Last updated (optional)' }),
        excerpt: fields.text({ label: 'Summary', multiline: true, validation: { isRequired: true } }),
        tags: fields.array(fields.text({ label: 'Tag' }), { label: 'Tags', itemLabel: (p) => p.value || 'Tag' }),
        coverImage: fields.image({
          label: 'Cover image (optional)',
          directory: 'public/images/uploads',
          publicPath: '/images/uploads/',
        }),
        ...seoFields,
        content: fields.markdoc({ label: 'Article', extension: 'md' }),
      },
    }),

    guides: collection({
      label: 'Guides',
      slugField: 'title',
      path: 'src/content/guides/*',
      format: { contentField: 'content' },
      entryLayout: 'content',
      schema: {
        title: fields.slug({
          name: { label: 'Guide title', validation: { isRequired: true } },
          slug: { label: 'URL slug', description: 'Becomes /guides/<slug>/' },
        }),
        category: fields.select({
          label: 'Category',
          options: ['Scholarship Guides', 'Application Tips', 'Funding & Visas', 'Test Prep'].map((v) => ({ label: v, value: v })),
          defaultValue: 'Application Tips',
        }),
        publishedAt: fields.date({ label: 'Published', defaultValue: { kind: 'today' } }),
        updatedAt: fields.date({ label: 'Last updated (optional)' }),
        readTime: fields.text({ label: 'Read time', defaultValue: '6 min read' }),
        excerpt: fields.text({ label: 'Summary', multiline: true, validation: { isRequired: true } }),
        coverImage: fields.image({
          label: 'Cover image (optional)',
          directory: 'public/images/uploads',
          publicPath: '/images/uploads/',
        }),
        ...seoFields,
        content: fields.markdoc({ label: 'Guide', extension: 'md' }),
      },
    }),
  },

  singletons: {
    siteSettings: singleton({
      label: 'Site settings & SEO',
      path: 'src/content/settings/site',
      format: { data: 'json' },
      schema: {
        siteName: fields.text({ label: 'Brand name', defaultValue: 'EduGrant' }),
        siteTagline: fields.text({ label: 'Tagline', defaultValue: 'Scholarships for International Students' }),
        siteDescription: fields.text({
          label: 'Default meta description',
          multiline: true,
          defaultValue: '',
        }),
        targetYear: fields.text({
          label: 'Target year',
          description: 'Replaces {year} in every title. Change once a year, e.g. 2027 → 2028.',
          defaultValue: '2027',
        }),
        heroTitle: fields.text({ label: 'Homepage headline', defaultValue: 'Fully Funded Scholarships {year} for International Students' }),
        heroSubtitle: fields.text({ label: 'Homepage sub-headline', multiline: true, defaultValue: '' }),
        contactEmail: fields.text({ label: 'Contact email', defaultValue: 'hello@example.com' }),
        socialFacebook: fields.url({ label: 'Facebook URL' }),
        socialTwitter: fields.url({ label: 'X / Twitter URL' }),
        socialLinkedin: fields.url({ label: 'LinkedIn URL' }),
        socialTelegram: fields.url({ label: 'Telegram channel URL' }),
        footerDisclaimer: fields.text({ label: 'Footer disclaimer', multiline: true, defaultValue: '' }),
        seo: fields.object(
          {
            countryTitle: fields.text({ label: 'Country page title', defaultValue: 'Fully Funded Scholarships in {country} for International Students {year}' }),
            countryDescription: fields.text({ label: 'Country page description', multiline: true, defaultValue: '' }),
            levelTitle: fields.text({ label: 'Degree page title', defaultValue: "Fully Funded {level} Scholarships {year} for International Students" }),
            levelDescription: fields.text({ label: 'Degree page description', multiline: true, defaultValue: '' }),
            subjectTitle: fields.text({ label: 'Subject page title', defaultValue: '{subject} Scholarships {year} for International Students' }),
            subjectDescription: fields.text({ label: 'Subject page description', multiline: true, defaultValue: '' }),
            levelCountryTitle: fields.text({ label: 'Degree + country page title', defaultValue: "Fully Funded {level} Scholarships in {country} {year}" }),
            levelCountryDescription: fields.text({ label: 'Degree + country page description', multiline: true, defaultValue: '' }),
            fundingTitle: fields.text({ label: 'Funding page title', defaultValue: '{funding} Scholarships {year} for International Students' }),
            fundingDescription: fields.text({ label: 'Funding page description', multiline: true, defaultValue: '' }),
            scholarshipTitle: fields.text({ label: 'Scholarship page title', defaultValue: '{title}' }),
          },
          {
            label: 'SEO title & description templates',
            description: 'Placeholders: {country} {level} {subject} {funding} {year} {count} {site}',
          }
        ),
      },
    }),
  },
});
