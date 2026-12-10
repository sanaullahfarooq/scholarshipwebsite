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

### GitHub Pages (current, no online CMS)
1. Push this repository to GitHub.
2. Repository **Settings → Pages → Source: GitHub Actions**.
3. Every push to `main` deploys to `https://<user>.github.io/<repo>/`.

### Cloudflare Workers with online CMS at `/admin` (free plan)

Public pages are static files; only the CMS (`/keystatic`, with `/admin` redirecting there) runs on the Worker.
Editors sign in with GitHub, and each save becomes a commit that triggers a rebuild.

**Step 1: create the Cloudflare project**
1. dash.cloudflare.com → **Workers & Pages** → **Create** → **Import a repository** → connect GitHub → choose `scholarshipwebsite`.
2. Build command: `npm run build`. Deploy command: `npx wrangler deploy`.
3. **Build variables:** `DEPLOY_TARGET=cloudflare`, `BASE_PATH=/`, and `SITE_URL=https://<your-worker>.workers.dev` (or your domain).
4. Deploy. Note the `https://….workers.dev` address.

**Step 2: create the GitHub App used for CMS login**
1. GitHub → Settings → Developer settings → **GitHub Apps** → **New GitHub App**.
2. Homepage URL: your site address. **Callback URLs** (add both):
   - `https://<your-site>/api/keystatic/github/oauth/callback`
   - `http://127.0.0.1:4321/api/keystatic/github/oauth/callback`
3. Tick **Request user authorization (OAuth) during installation**. Untick **Webhook → Active**.
4. Repository permissions: **Contents: Read and write**, **Metadata: Read-only**. Everything else: No access.
5. "Where can this GitHub App be installed?" → **Only on this account**. Create it.
6. On the app page: copy the **Client ID**, click **Generate a new client secret**, and note the app's **slug** (the last part of its public URL).
7. **Install App** → only select repository `scholarshipwebsite`.

**Step 3: add the keys to Cloudflare** (Worker → Settings → Variables and Secrets)

| Name | Where | Value |
|---|---|---|
| `KEYSTATIC_GITHUB_CLIENT_ID` | Secret | Client ID from step 2 |
| `KEYSTATIC_GITHUB_CLIENT_SECRET` | Secret | Client secret from step 2 |
| `KEYSTATIC_SECRET` | Secret | A long random string (e.g. from a password generator, 40+ characters) |
| `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` | **Build** variable | The app slug |

Redeploy, then open `https://<your-site>/admin` and sign in with GitHub.
Never commit these values. Local copies belong in `.dev.vars`, which is git-ignored.

**Step 4 (optional):** Worker → Settings → Domains & Routes → add your custom domain, then update `SITE_URL`.
Once Cloudflare works, disable the GitHub Pages workflow (Actions → *Deploy Astro Site to GitHub Pages* → Disable).

## Security notes
- **CMS access:** on `npm run dev` the CMS saves local files (no login, your PC only). On Cloudflare it uses GitHub storage: only GitHub users with write access to the repository can save. Without the secrets above, the CMS cannot sign in or save anything. The GitHub Pages build contains no CMS at all.
- Security headers (`X-Frame-Options`, `nosniff`, HSTS, …) are set in `public/_headers` and `src/middleware.ts` on Cloudflare.
- Markdown is sanitized (`<script>`, `<iframe>`, event handlers and `javascript:` links are removed).
- External links must be `http(s)`. Pages ship a Content-Security-Policy that blocks inline and third-party scripts. If you add analytics or ads later, their domains must be added to the CSP in `src/layouts/BaseLayout.astro`.
- Dependabot checks npm packages and GitHub Actions weekly.
