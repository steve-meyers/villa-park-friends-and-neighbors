# Editing content

Admins log in at [villaparkfans.com/admin](https://villaparkfans.com/admin) with the account they were invited with. The CMS there is a set of simple forms for the site's content.

## How publishing works

When you click **Publish**, the CMS saves your change straight to the site's repo (there's no draft or review step) and Netlify rebuilds the site. Changes are usually live within a few minutes. Every change is kept in the repo's history, so nothing is ever truly lost.

## What each section of the CMS controls

| CMS section | Where it shows on the site | Notes |
| :--- | :--- | :--- |
| **Blog Posts** | [/blog](https://villaparkfans.com/blog), each post's own page, and the 3 newest on the home page | Set a **Featured Image** and its alt text to give the post a photo. Pick **Circles** to also show the post on those circle pages (see below). |
| **Circles** | Each circle gets its own page at `/circles/<name>`, linked from the **Circles** menu and the About page | The description is the page's text. To add posts to a circle's page, tag the posts, not the circle. |
| **Resources** | [/resources](https://villaparkfans.com/resources) | Lower **Display Order** numbers show first. |
| **News** | [/news](https://villaparkfans.com/news) | Links to outside articles about the neighborhood. **Category** groups them; lower **Display Order** numbers show first. |
| **Pages → About Page** | The text of [/about](https://villaparkfans.com/about) | |
| **Pages → Villa Park Neighborhood Page** | The text of [/villa-park-denver](https://villaparkfans.com/villa-park-denver) | The **Intro** also shows on the home page. The map is built into the code. |
| **Homepage Banner** | A strip across the top of the home page | Turn it on or off with **Show Banner** without deleting anything. Add more than one message and they rotate. Each message can have a link. |
| **About Page Photos** | The "Around the Neighborhood" photo gallery on both the home page and the About page | See [Managing photos](photos.md). |

## Circles: getting a post onto a circle's page

A circle page shows its description, then a **Circle Highlights** list of every blog post tagged with that circle, newest first. To add one:

1. Open or create a blog post.
2. In **Circles**, pick one or more circles.
3. Publish. The post (with its featured image, if it has one) appears on each of those circle pages.

## Events come from Google Calendar, not the CMS

[/events](https://villaparkfans.com/events) shows a month view and a list of upcoming events, pulled live from the group's shared Google Calendar. To add or change an event, edit it in that Google Calendar. Anyone with edit access to the calendar can do this.

- Changes show on the site within about 5 minutes; no rebuild needed.
- Each event automatically gets its own shareable page with an **Add to Calendar** button and a downloadable `.ics` file.
- The event description is shown on its page, so links and formatting you add in Google Calendar carry over.

## Little free libraries map comes from a Google Sheet

[/little-libraries](https://villaparkfans.com/little-libraries) maps the neighborhood's little free libraries, pulled live from the "Villa Park Little Library Database" Google Sheet. To add or change a library, edit that sheet. Anyone with edit access to it can do this.

- Each row is one library: **Name**, **Latitude**, **Longitude**, **Address**, and optional **Notes**. Keep the columns in that order and don't rename the tab (`Sheet1`).
- Coordinates can be decimal (`39.73225`, `-105.03742`) or degrees-minutes-seconds (`39°43'56.1"`, `-105°02'14.7"`). Longitude in Denver is always negative. To get a spot's coordinates, right-click it in Google Maps on a computer.
- Changes show on the site within about 5 minutes; no rebuild needed.
- A row whose coordinates can't be read is left off the map rather than placed wrong, so if a library doesn't appear, check its coordinates for a typo (e.g. a `.` where the `°` should be).
- The map and list are public, so keep notes to what's fine for anyone to read.

## Photos

See [Managing photos](photos.md) for uploading photos and putting them on the home page, circle pages, and posts.

## Things that need a developer

These are built into the site's code rather than the CMS, so changing them means editing the code (or asking Claude to):

- Special event pages like [/winter-festival](https://villaparkfans.com/winter-festival)
- The contact form. Its submissions show up under **Forms** in the Netlify dashboard.
- The newsletter signup form (it's MailerLite's embed code)
- The Discord and Facebook group invites, the site menu, and the overall look of the site
