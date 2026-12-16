# Newsletter Builder

The monthly newsletter is put together at [villaparkfans.com/admin/newsletter](https://villaparkfans.com/admin/newsletter) (also linked from the bottom corner of `/admin`) and sent with MailerLite. Log in with your site admin account.

## Sending this month's newsletter

1. Fill in the fields on the left. Check any upcoming events to include (they're pulled from the group's Google Calendar), or add a custom one, and use Add/Remove for news items. The preview on the right updates as you go.
2. In MailerLite, create a new campaign and choose **Custom HTML** as the content type.
3. Click **Copy HTML for MailerLite** and paste it into MailerLite's HTML code editor, replacing everything there.
4. Click **Copy Plain Text for MailerLite** and paste it into the campaign's **Plain text** tab, replacing MailerLite's default boilerplate.
5. Copy the **Subject line** field into MailerLite's subject field.
6. Optionally, click **Save to repo** to keep a permanent copy.

## Saving your work

- **Autosave:** your progress saves to this browser as you type, so you can close the tab and come back.
- **Save draft to file / Load draft from file:** moves a draft to another computer or hands it to someone else.
- **Save to repo / Load from repo:** keeps a permanent copy in the site's repo under `email-templates/sent/`, and lets anyone with admin access load it again later. Saving here doesn't rebuild the website (see [the deploy skip rule](development.md#deploys-that-get-skipped)).

## Changing the newsletter's design

`email-templates/newsletter-template.html` is the design source for the newsletter. The Newsletter Builder (`src/pages/admin/newsletter.astro`) contains a matching copy of that markup, so a design change has to be made in both places. See the comment at the top of the template file.
