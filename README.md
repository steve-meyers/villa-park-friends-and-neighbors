# Villa Park Friends and Neighbors

The website for Villa Park Friends and Neighbors (Villa Park FANs), a neighborhood group in Denver: [villaparkfans.com](https://villaparkfans.com).

It's an [Astro](https://astro.build) site hosted on Netlify. Posts, circles, resources, news links, and photos live as Markdown files and images in this repo, and admins edit them through [Decap CMS](https://decapcms.org) at `/admin`. Events come live from the group's shared Google Calendar, and the little free libraries map from a Google Sheet. Most pages are built ahead of time; the events pages, the libraries map, and the admin tools run as Netlify Functions. There's no database or server to maintain.

## Documentation

| Guide | Who it's for |
| :--- | :--- |
| [Editing content](docs/editing-content.md) | Admins: what each section of the CMS controls, events, the little libraries map, the homepage banner, and what needs a developer |
| [Managing photos](docs/photos.md) | Admins: uploading photos and getting them onto the home page, circle pages, and posts |
| [Newsletter Builder](docs/newsletter.md) | Admins: putting together the monthly newsletter and sending it with MailerLite |
| [Development and deploying](docs/development.md) | Maintainers: running the site locally, how it's put together, settings, and Netlify setup |

## Quick start

Requires Node 22.12 or newer.

| Command | Action |
| :--- | :--- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the local dev server at `localhost:4321` |
| `npm run build` | Build the production site to `./dist/` |
| `npm run preview` | Preview the build locally before deploying |

The events pages, libraries map, and admin tools need a few secret settings to work locally; see [Development and deploying](docs/development.md#environment-variables).
