# Managing photos

## Uploading: use the photo uploader, not the CMS's Upload button

Add photos with the **📷 Upload Photos** button in the bottom corner of `/admin`, or go straight to [villaparkfans.com/admin/photos](https://villaparkfans.com/admin/photos). The CMS's own Upload button is hidden on purpose; in the media library window, the **📷 Upload photos** link takes its place and opens the uploader in a new tab.

Why we use it instead of the CMS's built-in upload:

- **It shrinks photos first.** Phone photos are often 5–8 MB, and the CMS saves them full-size. Because every photo is stored in this repo, and git keeps deleted files in its history forever, full-size photos quickly bloat the repo. The uploader resizes each photo in your browser to 2400px on the long side (usually about 0.5 MB), which still looks sharp full-screen.
- **It strips location data.** Re-saving the photo removes its EXIF metadata, including the GPS location phones embed.
- **It handles a whole batch at once.** The CMS takes one photo at a time, and each upload is its own commit and site rebuild. The uploader takes up to 200 photos and saves them in a single commit, so the site rebuilds once.

How to use it:

1. Drag photos onto the page, or click to choose them.
2. Optionally fill in **Name the photos**, e.g. `winter-festival-2026` saves them as `winter-festival-2026-01.jpg`, `-02.jpg`, … Leave it blank to keep each file's own name. If a name is already taken, a number is added (`-2`, `-3`, …), so nothing is overwritten. Use a fresh prefix for each batch to keep names tidy.
3. Click **Upload**. When it says "Saved", the photos are in the CMS media library right away. They appear on the live site once Netlify finishes rebuilding, usually within a few minutes.
4. If you were editing a post, go back to that tab, then close and reopen the media library window to see the new photos.

Good to know:

- iPhone HEIC photos work in Safari. In Chrome, export them as JPEG first. (Photos chosen on the iPhone itself are usually converted to JPEG automatically.)
- If your login expires partway through, the upload stops and nothing is saved. Log in again and click Upload; your photos are still queued.

## Getting photos onto the site

Uploading only puts a photo in the media library. Photos don't have tags of their own; a photo shows up on a page by being attached to something in the CMS:

| Where it shows | How to put it there |
| :--- | :--- |
| **Home page and About page photo gallery** ("Around the Neighborhood") | **About Page Photos → Around the Neighborhood Gallery → Add photos**. Choose the photo, write a short description, then Publish. |
| **Home page: latest posts** | Set a blog post's **Featured Image**. The 3 newest posts show on the home page with their featured images. |
| **Circle pages: "Circle Highlights"** | On a blog post, set the **Featured Image** and pick one or more circles in **Circles**. The post and its photo appear on each of those circle pages. |
| **Inside a blog post** | In the post's **Body**, add an image. It shows only in that post. |

Always fill in the description / alt text: it's what screen readers read aloud, and it helps search engines.

## Repo size

All photos live in `public/images/uploads` in this repo. GitHub recommends keeping a repo under 1 GB. As of December 2026 it's about 190 MB, mostly full-size photos uploaded through the CMS before the uploader existed. At about 0.5 MB per uploaded photo there's room for well over a thousand more, but keep an eye on it. Deleting photos doesn't shrink the repo, since git keeps them in history. If it ever gets close, the options are to move photos out of the repo (e.g. Netlify Blobs or Cloudinary) or rewrite the git history.

## How the uploader works (for maintainers)

- The page is `src/pages/admin/photos.astro`. Resizing happens in the browser, so nothing full-size is ever sent to the server.
- `src/pages/api/photos/blob.ts` stores each photo in GitHub as a Git blob. `src/pages/api/photos/commit.ts` then adds the whole batch to `public/images/uploads` in one commit on `main`. Blobs from an abandoned batch are never committed and GitHub garbage-collects them.
- Both endpoints check the Netlify Identity login on every request, the same way the Newsletter Builder's save does, and use the `GITHUB_CONTENT_TOKEN` [environment variable](development.md#environment-variables) to talk to GitHub.
- The CMS's Upload button is hidden, and the link to the uploader added, by a small style and script in `public/admin/index.html`.
- The site serves resized copies of uploaded photos through the Netlify Image CDN (`src/lib/image.ts`), so even the old full-size photos load quickly for visitors.
