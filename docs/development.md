# Development and deploying

## Running locally

Requires Node 22.12 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
```

`npm run build` builds the production site to `./dist/`, and `npm run preview` serves that build locally.

**Pull before you start.** Admins edit content through the CMS, which commits straight to `main`, so new commits land without anyone mentioning it. Run `git pull` before starting work.

**Logins only work on the deployed site.** The admin tools (`/admin`, `/admin/newsletter`, `/admin/photos`) rely on Netlify Identity, so locally you can view them but not save anything. Test saving on the live site.

## Project structure

```text
/
├── docs/                    # these guides
├── email-templates/         # newsletter design source; saved newsletters go in sent/
├── netlify.toml             # build settings and the deploy skip rule
├── public/
│   ├── admin/
│   │   ├── index.html       # Decap CMS (hides its Upload button; see docs/photos.md)
│   │   └── config.yml       # CMS forms: one entry per content collection
│   └── images/
│       └── uploads/         # every uploaded photo
└── src/
    ├── components/          # banner, photo gallery, Discord/Facebook invites, newsletter signup, snowfall
    ├── content/             # the Markdown content admins edit (blog, circles, resources, news, pages, banner, gallery)
    ├── content.config.ts    # schema for each content collection
    ├── data/                # Villa Park boundary for the neighborhood map
    ├── layouts/
    │   └── BaseLayout.astro # header, menu, light/dark toggle, homepage banner, footer
    ├── lib/                 # Google Calendar, Google Sheets (little libraries), image CDN, and GitHub helpers
    ├── pages/
    │   ├── admin/           # Newsletter Builder and photo uploader
    │   ├── api/             # endpoints behind those admin tools
    │   ├── blog/, circles/  # post and circle pages built from content
    │   ├── events/          # per-event pages and .ics downloads
    │   └── ...              # home, about, contact, events, little-libraries, news, resources, villa-park-denver, winter-festival
    └── styles/global.css    # colors, fonts, and theme
```

## How pages are built

Most pages are **built ahead of time** when the site deploys: the home page, blog, circles, resources, news, about, the Villa Park neighborhood page, contact, and the Winter Festival page. Content changes go live when Netlify finishes rebuilding.

These pages **run on demand** as Netlify Functions (`export const prerender = false`):

- `/events`, `/events/<event>`, and `/events/<event>.ics` fetch from Google Calendar on each request. Netlify's CDN caches them for 5 minutes.
- `/little-libraries` fetches the little library list from a Google Sheet (`src/lib/libraries.ts`), also cached for 5 minutes. The map itself is drawn in the browser with [Leaflet](https://leafletjs.com) and OpenStreetMap tiles.
- `/admin/newsletter` and `/admin/photos`, plus their endpoints under `/api/newsletter/*` and `/api/photos/*`.

The map on `/villa-park-denver` also uses Leaflet. Its outline is `src/data/villa-park-boundary.json`, a simplified copy of the Villa Park shape in the City of Denver's statistical neighborhoods open data. The park and station pins are listed in `src/pages/villa-park-denver.astro`.

`/villa-park-rno` is a short link to the RNO section of the About page, set under `redirects` in `astro.config.mjs`. It depends on the "Our RNO" heading in `src/content/pages/about.md`; if that heading is renamed, update the link.

## Content collections and the CMS

Each kind of content is a collection: a folder of Markdown files under `src/content/`. Two files describe each collection, and they have to agree:

- `src/content.config.ts` defines the fields the site expects (and fails the build if a file doesn't match).
- `public/admin/config.yml` defines the form admins see in the CMS.

When adding or renaming a field, change both.

## Images

`optimizedImage()` in `src/lib/image.ts` builds a Netlify Image CDN URL that resizes a photo on the fly, so visitors get a small version even when the original is large. Use it wherever an uploaded photo is shown. Images inside Markdown are rewritten the same way by `src/lib/rehype-optimize-images.mjs`. The CDN only exists on Netlify, so in local dev the original image is used.

For how photos are uploaded and stored, see [Managing photos](photos.md).

### Link preview images

When a page is shared on Discord, Facebook, or in a text, the preview shows its `og:image`. `BaseLayout` uses `public/images/og-default.png` unless a page passes its own with the `image` prop, e.g. `<BaseLayout image="/images/og-little-libraries.png">`. Every new page should get its own: a 1200×630 PNG in `public/images/og-<page>.png`, in the same style as the existing ones (the site's colors, fonts, and pinned-card look). The existing ones were made by laying out the card as an HTML page and screenshotting it at 1200×630.

## Environment variables

Set these in Netlify under **Site configuration → Environment variables**. For local development, put them in a `.env` file at the repo root (it's git-ignored).

| Variable | Used by | What it is |
| :--- | :--- | :--- |
| `GOOGLE_CALENDAR_API_KEY` | Events pages and the Newsletter Builder's event picker | A Google Cloud API key with the Google Calendar API enabled. The calendar itself must be public; its ID is in `src/lib/calendar.ts`. |
| `GOOGLE_SHEETS_API_KEY` | Little free libraries map | A Google Cloud API key with the Google Sheets API enabled. The sheet must be viewable by anyone with the link; its ID is in `src/lib/libraries.ts`. |
| `GITHUB_CONTENT_TOKEN` | Newsletter Builder's save/load, photo uploader | A GitHub token with read and write access to this repo's contents. A fine-grained token scoped to just this repo is best. |

## Deploying (Netlify)

Every push to `main` deploys automatically, whether it comes from a developer or from the CMS.

Setting up from scratch:

1. Push this repo to GitHub.
2. In Netlify: **Add new site → Import an existing project**, and pick this repo. The build command (`npm run build`) and publish directory (`dist`) are already set in `netlify.toml`.
3. Add the [environment variables](#environment-variables) above.
4. Enable **Identity** (Site configuration → Identity → Enable). Under Identity settings, set registration to **Invite only** so only people you invite can log in.
5. Enable **Git Gateway** (Identity → Services → Git Gateway). This lets the CMS commit changes for logged-in admins without them needing a GitHub account.
6. Invite admins from the Identity tab. They'll get an email invite, set a password, and can then log in at `/admin`.
7. Contact form submissions show up under **Forms** in the Netlify dashboard automatically; that's what `data-netlify="true"` on the contact form enables.

### Deploys that get skipped

`netlify.toml` has an `ignore` rule that skips the deploy when a push only changes files that aren't part of the website: saved newsletters in `email-templates/sent/`, the guides in `docs/`, `README.md`, `CLAUDE.md`, and `AGENTS.md`. A push that also changes anything else deploys as usual. If you add another non-site folder, add it to that rule too.

Netlify has also, at least once, canceled a deploy of real site changes with "Canceled build due to no content change". If a push doesn't show up on the site, check the latest deploy in the Netlify dashboard. If it says that, use **Deploys → Trigger deploy → Clear cache and deploy site**.

## Working with AI coding assistants

`CLAUDE.md` and `AGENTS.md` hold instructions for AI assistants like Claude Code: pull before starting (because of the CMS commits) and how to run the dev server.

## Adding a database later

If the group later wants member accounts, comments, or event RSVPs, add a hosted database such as [Netlify Database](https://docs.netlify.com) or [Supabase](https://supabase.com) and call it from the specific pages that need it. The rest of the site stays as it is; no rewrite needed.
