# EduGrant: Scholarship Directory (Astro + Keystatic)

A fast, SEO-optimised scholarship website. Content is managed in a local CMS and published as a static site (GitHub Pages now, Cloudflare Pages later).

> "EduGrant" is a placeholder brand. Change it in **CMS → Settings → Site settings & SEO**.

## Daily workflow

```bash
npm install        # first time only
npm run dev        # start the site + CMS on your computer
```

1. Open **http://localhost:4321/keystatic** and add or edit scholarships, news, guides, countries, degree levels or subjects.
2. Preview at **http://localhost:4321/**.
3. Commit and push to `main`. GitHub Actions rebuilds and publishes the site in about 2 minutes.

## URL structure (all generated automatically)

| Page | URL example | Title example |
|---|---|---|
| Country | `/scholarships-in-usa/` | Fully Funded Scholarships in USA for International Students 2027 |
| Degree | `/masters-scholarships/` | Fully Funded Master's Scholarships 2027 for International Students |
| Degree + country | `/masters-scholarships-in-usa/` | Fully Funded Master's Scholarships in USA 2027 |
| Subject | `/engineering-scholarships/` | Engineering Scholarships 2027 for International Students |
| Funding | `/fully-funded-scholarships/` | Fully Funded Scholarships 2027 for International Students |
| Scholarship | `/scholarships/<slug>/` | Scholarship title |
| News / guide | `/news/<slug>/`, `/guides/<slug>/` | Article title |
| Hubs | `/scholarships/`, `/scholarships-by-country/`, `/scholarships-by-degree/`, `/scholarships-by-subject/`, `/deadlines/` | |

Degree + country pages are only created when at least one scholarship matches, so there are no empty pages. Empty category pages are marked `noindex`.

## Managing categories

- **Add a country:** CMS → Countries → Add. Set the **URL slug** (e.g. `usa`, which becomes `/scholarships-in-usa/`), the **short name** used in titles (e.g. `USA`), and the 2-letter **ISO code** for the flag (e.g. `us`). The page, menus, filters and sitemap update automatically.
- **Remove a country:** first remove it from any scholarships that use it (the build stops with a clear message otherwise), then delete it.
- **Degree levels and subjects** work the same way (CMS → Degree levels / Subjects).
- Don't change a slug after publishing. It changes the URL and loses its Google ranking.

## SEO controls

- **Title and description templates:** CMS → Site settings & SEO → *SEO title & description templates*. Placeholders: `{country} {level} {subject} {funding} {year} {count} {site}`.
- **Target year:** one setting, used in every title. Change `2027` to `2028` once a year.
- **Per-page override:** every scholarship, country, level, subject, news post and guide has optional *SEO title* and *SEO meta description* fields.
- Built in: canonical URLs, Open Graph and Twitter tags, breadcrumbs, JSON-LD (Breadcrumb, CollectionPage/ItemList, Article, FAQPage, WebSite search), `sitemap-index.xml`, `robots.txt` and `rss.xml`.
- Expired scholarships stay online with a **Closed** badge, because old pages keep their ranking. Update the deadline when the new round opens.

## Deploying

### GitHub Pages (now)
1. Push this repository to GitHub.
2. Repository **Settings → Pages → Source: GitHub Actions**.
3. Every push to `main` deploys to `https://<user>.github.io/<repo>/`.

### Cloudflare Pages (later, free)
1. Cloudflare dashboard → Workers & Pages → Create → Pages → connect the GitHub repo.
2. Build command `npm run build`, output directory `dist`.
3. Environment variables: `SITE_URL=https://www.yourdomain.com`, `BASE_PATH=/`.
4. Add your custom domain. Optionally add a `public/_headers` file for real security headers (e.g. `X-Frame-Options: DENY`).

## Security notes
- **The CMS is local-only.** Keystatic uses `local` storage, which has no login, so it is enabled only under `npm run dev`. Production builds contain no CMS routes.
- To let other people edit on the live site, switch `keystatic.config.ts` to `storage: { kind: 'github', repo: 'owner/repo' }` (GitHub login) first.
- Markdown is sanitized (`<script>`, `<iframe>`, event handlers and `javascript:` links are removed).
- External links must be `http(s)`. Pages ship a Content-Security-Policy that blocks inline and third-party scripts. If you add analytics or ads later, their domains must be added to the CSP in `src/layouts/BaseLayout.astro`.
- Dependabot checks npm packages and GitHub Actions weekly.
