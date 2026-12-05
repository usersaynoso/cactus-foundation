# Configuration reference

The configuration page lives at `/<your-admin-path>/config`. All settings are saved to the database. Secrets (API keys, passwords) are stored in environment variables and never in the database.

---

## How the page is laid out

Along the top are **General**, **Email**, **Integrations**, and a tab for each module that has more than a couple of settings. General holds most of the site-wide plumbing as pages of its own, in this order: **Site**, **Speed**, **Media**, **Admin Menu**, **Notifications**, **GDPR & Legal**, **Schedules**, **Backup & restore**, then any module that files its settings under General (Google Tag, SEO and Gazette do), and **Danger zone**, which is always last. Every one of those pages keeps the address it had when it was a tab of its own (`?tab=speed`, `?tab=media` and so on), so old bookmarks still land.

**Show Settings tabs in a sidebar** (General → Site → Settings page) moves those tabs down the left of the page instead, with the open one unfolded to show its pages or sub-tabs - a module's own sub-tabs included. Tick **Also hide the sub-tabs on every settings page** as well and the rows of sub-tabs come off the top of each page, so the sidebar is the only way round. Both only apply on a screen wide enough for a sidebar; on a phone the tabs stay along the top. Both are saved with the page's Save button and stored in the same place as the admin menu customisations, so they need no database change.

## General → Site

### Updates

At the top of the Site page, Cactus checks whether a newer version is available. The check runs against the upstream Cactus Foundation repository and is cached for 10 minutes.

The panel shows "Checking for updates..." while a check is in flight, and only auto-checks once per visit - reloading the page or navigating back within 10 seconds reuses the last known result instead of checking again. A **Refresh** button forces an immediate re-check at any time, bypassing both the 10-second client-side window and the server's 10-minute cache.

**Update channel** - choose which releases to consider:

- **Public** (default) - stable releases only.
- **Beta** - stable and pre-releases. Useful for trying upcoming features before they reach the stable channel.

The preference is saved immediately and the update check refreshes straight away.

**Update states:**

- **Up to date** - shows the current version number.
- **Update available** - shows the version jump (e.g. v0.5.97 → v0.5.100), the combined release notes for every version since yours, and an **Update now** button.
- **Not configured** - shown when GitHub is not set up; links to Settings → Integrations.

**What the Update button does:** Cactus fetches the files that changed between your version and the latest release, copies them into your GitHub repository, and triggers a redeploy. Your content, pages, media, and user accounts are never touched. Only core Cactus files are updated.

### General site settings

| Field | Description | Default |
|-------|-------------|---------|
| Site name | Shown in the admin sidebar, browser title, and any emails your site sends | `My Cactus Site` |
| Tagline | A short description, shown on the public homepage | — |
| Description | A longer description used in page metadata | — |
| Homepage | What the root of your site (`/`) shows: an info page, or content a module offers (for example TG Finance's Money screen), which `/` then redirects to | — |
| Main menu | The default navigation menu shown in the site header | — |
| Timezone | The clock the site keeps. Times and dates worked out on the server - notifications, the Inbox, contact-form messages, order dates on a customer's own order page and receipt, and delivery estimates - are all shown in this zone. A live clock beside the dropdown shows the current time there, so you can check it rather than trust it. Screens drawn in your own browser (the media library, order screens in the admin) still follow your computer's clock, which only differs if you are working from another country. | `UTC` |
| Locale | Sets the language attribute and date formatting. Does not translate the admin interface. | `en-GB` |
| Date format | How dates are displayed (e.g. `DD/MM/YYYY`) | `DD/MM/YYYY` |
| Time format | How times are displayed (e.g. `HH:mm`) | `HH:mm` |
| Dialling code | Which country a phone number typed without one belongs to. Somewhere in the site, somebody types 020 8138 0512 and means a whole number; this is the part a phone company needs and nobody says out loud. Anything typed in full, with its own + and country code, ignores this entirely. | `+44` |
| Admin path | The secret URL prefix for the admin area. Changing it takes effect automatically. | Set during setup |
| Admins can use their admin passkey to sign in to their member account | Lets an admin's existing passkey sign them in to the member account with the same verified email address, so they need no second passkey (`adminPasskeySignInForMembers`). One way only: a member passkey never opens the admin area. Has no effect while member passkeys are Off. See [Members](Members#using-your-admin-passkey-as-a-member) | Off |
| Trust this browser (days) | How long a "trust this browser" cookie lasts before asking for a one-time sign-in code again | `28` |

**Site URL** is shown read-only. It comes from your hosting environment and cannot be changed here. Changing it requires updating your hosting settings and redeploying - and re-registering all passkeys, since they're tied to your domain.

### Danger zone - Reset Everything

On **General → Danger zone**, always the last of General's pages, is a **Reset Everything** button. Confirming will permanently remove all the optional credentials you've entered through the admin (email, media, integration keys). Your core settings (`DATABASE_URL`, `SESSION_SECRET`, `SITE_URL`, and your Vercel connection) are not affected. The site redeploys automatically after the reset.

### Speed settings

**General → Speed**, one page, because these belong together: they are the ones that decide how quickly a page reaches a visitor, plus the one that measures it.

| Field | Description | Default |
|-------|-------------|---------|
| Keep ready-made copies of your pages | Normally every visitor waits while their page is built from scratch, even if a hundred people asked for the same one a minute earlier. Turn this on and a copy is kept for a short while and handed straight out instead - quicker for them, cheaper for you. Anyone signed in always gets a freshly built page. See **Speeding up your site** below. | Off |
| How long to keep a copy | Only shown when the above is ticked. How long an old copy may be handed out before a fresh one is built: 1 minute, 5 minutes, 15 minutes, 1 hour, 6 hours or 24 hours. | `5 minutes` |
| How long to keep the odds and ends | Only shown when the above is ticked. A second, longer window for the addresses nobody really browses - a product page with a colour and size already chosen in the address bar, a filtered list, and the files search engines read rather than people. A shop with a few hundred products can have twenty thousand of those, and they change far less often than the pages they came from. **Same as above** switches it off. | `Same as above` |
| Second copy, closer to home | Only shown when the above is ticked, and only does anything when something else - Cloudflare, usually - is storing copies in front of your site. Lets your host keep a short-lived copy of its own underneath, so the times nobody else has one ready do not all land back on your site at once. The catch: editing a page throws the other stored copies away immediately, but this one waits out its own window first. | `1 minute` |
| Measure how fast pages feel for real visitors | Adds Vercel's Speed Insights to your pages: it times how quickly they load for the people actually using them and reports it to your Vercel dashboard. No cookies, nobody identified. Untick it and the script is never sent at all, rather than sent and told to keep quiet - useful if your Vercel plan charges for the measurements. | On |
| My site's traffic goes through Cloudflare | Tick only if visitors genuinely reach your site through Cloudflare - in Cloudflare's DNS settings your site's record shows an **orange** cloud, not a grey one. It tells Cactus where to find a visitor's real location, which is what stops one person getting their password wrong from locking out everyone else nearby. Ticking it when it isn't true is worse than leaving it alone. | Off |

---

## Speeding up your site

### What is already fast

Two things people usually ask for are already on, and there is no switch for either because neither needs one.

**Compression.** Every page, stylesheet and script your site sends is already compressed before it leaves - with Brotli, which is a little better than gzip. Your host does it automatically. There is nothing to turn on and nothing to configure.

**Long-lived files.** Stylesheets, scripts and fonts are already marked so a browser keeps them for a year and never asks for them twice.

### What was slow, and the switch that fixes it

Out of the box, every visit builds its page from scratch. A hundred people asking for the same page in the same minute means a hundred rebuilds and a hundred trips to the database, and each of those visitors waits for their own.

**Settings → General → Speed → Keep ready-made copies of your pages** changes that. A finished page is kept for a short while and handed straight out to whoever asks next. It is usually the single biggest difference you can make to how quickly your site feels, and because a stored copy costs no work, it generally lowers your hosting bill rather than raising it.

**Who never gets a stored copy:**

- You, or anyone else signed in to the admin.
- Any signed-in member.
- Anything that isn't a straightforward page view - forms, checkouts, sign-ins.

So nobody is ever handed a page meant for somebody else.

**How long?** Editing a page clears its copy right away. The window you choose only governs how long something you changed *elsewhere* - a price, a menu, a product - might take to appear. Five minutes suits most sites. Pick an hour if your pages barely change and you want every last scrap of speed.

**Turning it off** clears every stored copy immediately, so the site goes back to how it was straight away.

### The odds and ends, and why they are worth a longer window

Not every address on your site is a page somebody browses. A shop with options publishes an address for every buyable combination - a desk in grey oak, 160cm wide, with cable ports - and search engines are told about all of them, because each is a different picture and a different price and worth finding on its own. So are the files search engines read rather than people: your sitemap, `robots.txt`, your feeds.

There can be an enormous number of these. A catalogue of seven hundred products can easily publish twenty thousand addresses, and every one of them is stored and rebuilt separately. They also change far less often than the pages they came from, because the thing behind them is the same product.

**How long to keep the odds and ends** gives that lot a window of their own - up to a week - without touching how fresh your ordinary pages are. It is the single cheapest thing on this tab if you run a shop with options, and it makes no difference at all to a site that has none. It never shortens anything: if it is set below your ordinary window, the ordinary one still applies.

### Second copy, closer to home

This one only matters if something else is storing copies in front of your site, which in practice means Cloudflare.

When Cloudflare is holding the copies, your host deliberately holds none - that is what lets editing a page clear the lot straight away, because there is only one place to clear. The cost is that every time Cloudflare hasn't got a copy ready - a crawler arriving somewhere new, a window that has just closed - the work lands back on your site.

**Second copy, closer to home** lets your host keep a short-lived copy underneath to absorb exactly that. The trade is that a change you save takes up to that long to be visible everywhere, rather than being instant. A minute is a fair swap and is the default. Choose **don't keep one** if you would rather every change be live absolutely everywhere the second you press save.

### Getting it for free with Cloudflare

The switch works with whatever sits in front of your site. If you would rather not pay your host for the traffic, Cloudflare will do the same job on its free plan, and if you already use Cloudflare for your domain's DNS you are most of the way there.

1. In the Cloudflare dashboard, open your domain's **DNS** settings. Your site's main record probably shows a **grey** cloud, which means Cloudflare is only answering DNS questions and traffic goes straight past it. Click it so it turns **orange**.
2. Under **SSL/TLS**, set the encryption mode to **Full (strict)**. Anything else and visitors get an endless redirect loop.
3. Under **Caching → Cache Rules**, add a rule that applies to your whole site and sets it as **eligible for cache**. Cloudflare's free plan does not store pages by default, only images and scripts, so without this rule nothing changes.
4. Back in Cactus, tick **My site's traffic goes through Cloudflare** in Settings → General → Speed. This one matters for safety rather than speed: without it, everyone arriving through the same Cloudflare location looks like a single visitor, and one person mistyping their password could lock the rest of them out of signing in.

**Optional, but worth it.** Fill in `CLOUDFLARE_ZONE_ID` and `CLOUDFLARE_PURGE_API_TOKEN` in the **Clearing copies the moment you edit** card at the bottom of Settings → General → Speed, and editing a page clears Cloudflare's copy the instant you save, instead of waiting out the window. Like every credential entered through the admin, they take effect on the next deployment. Everything works without them; you just wait a bit longer to see your own changes.

Once both are set (and live - after that next deployment) a **Purge everything now** button appears underneath, for anything that does not go through a page save: a new theme, a bulk price change. It throws away every stored copy of your pages - the site's own and Cloudflare's - and tells you straight away whether it worked, rather than waiting quietly for pages to age out.

---

## Branding

Branding - your logo, favicon, app icons, and app identity - has **moved to Appearance → Styles**, where it is now the first tab. It still needs a media provider configured in the **Media** tab (below) before you can upload, and it still replaces the Cactus defaults across the whole site. See [Appearance and design](Appearance-and-design) for the full walk-through.

---

## Email tab

Two sub-tabs: **Delivery** (who your email comes from and how it gets out) and **Templates** (what every email actually says, and what it looks like).

### Delivery

| Field | Description |
|-------|-------------|
| From name | The display name on outgoing emails (e.g. "My Site") |
| From address | The email address outgoing messages come from |

**Send the site's email through** - Brevo or SMTP (an ordinary mail account, such as iCloud+ on `smtp.mail.me.com:587` with an app-specific password). Both can be set up at once; the choice decides which one carries the mail, and the line under it says which one is **in use** right now. Saved with the page's Save button. Until somebody chooses, the old rule applies - Brevo if its key is set, SMTP otherwise - so nothing changes on an existing site by itself. Choose one whose details are not filled in yet and mail keeps going through the other rather than stopping, with a warning on the screen until the details are added. The **Details for** buttons underneath only change which set of credentials you are looking at.

Worth knowing when you choose: Brevo adds its own unsubscribe link to every email it sends, order confirmations included, and some mail programs then offer the customer an *Unsubscribe* button - press it and Brevo stops sending them anything at all. SMTP adds nothing, but has daily limits of its own (iCloud: 1,000 messages and 1,000 recipients a day) and never reports *delivered*. Unified Inbox campaigns always go through Brevo whichever you choose here.

**Notice when emails are opened and links in them are followed** (on by default). For mail sent over SMTP, the site adds an invisible picture and sends each link through its own address on the way to where it was going, so it can tell you when a message was opened and which link was followed. Where that shows: under each reply in the Unified Inbox, and against each automatic email on a person's page there. Sign-in codes, sign-in links, recovery links and email-change notices are never tracked. Mail sent through Brevo is never tracked by the site, because Brevo counts its own. A bounce is matched back to the email it is about when it lands in a mailbox the Unified Inbox collects - so send through an address the inbox reads if you want to hear about them. With nothing bounced back after two days, an email is shown as **Accepted, nothing bounced back**, never as *Delivered*: nobody tells an ordinary mail account that.

#### Tracking pixels and the law (UK)

A tracking picture reads information from the recipient's device, which puts it under **PECR regulation 6** (the "cookie rule" - it covers pixels too) as well as UK GDPR. The ICO's view is that tracking whether a named person opened an email is not "strictly necessary" to send it, so strictly it needs consent, and at the very least it must be explained. Link tracking records what a named person clicked, which is personal data under UK GDPR. In practice:

- **Say so in your privacy notice.** Something like: *"Emails we send may contain a small image and links that pass through our website, which tell us whether the email was opened and which links were followed, along with the time, the internet address and the kind of device used. We use this to know whether our messages arrived and were read, and we keep it for as long as our email records (12 months by default)."*
- **Transactional mail** (order confirmations, quotes) sits most comfortably on legitimate interests; marketing is where the ICO expects consent. Campaigns stay on Brevo and are governed by your Brevo settings, not this switch.
- **If in doubt, switch it off.** Nothing else about sending changes. The records live with the email log and go when it does, after the window set under **Legal pages and data retention** (12 months unless you change it). Erasing a person in the Unified Inbox keeps the email log - and so these records - as it always has; the screen says so before you confirm.

This is guidance, not legal advice.

Saving email credentials triggers a short redeploy. A progress screen appears while the rebuild runs, then returns you to the admin when done.

If the rebuild takes longer than expected, a **Dismiss and continue** button appears after two minutes. Clicking it returns you to the admin while the rebuild continues in the background.

A **Send a test email** button sends a one-off email using the current From name/address and provider credentials, to a chosen address (or your own admin address if left blank). Use it to confirm outgoing mail actually reaches an inbox - a saved config with no errors doesn't guarantee your provider accepts the From address; some providers reject unverified sender addresses at send time.

When you type new credentials into the Brevo or SMTP card, a second **Send a test email** button appears next to **Save credentials**. It tests the values you've just typed (before saving, so no redeploy) by sending a test email to your own admin address. Any field you leave blank falls back to the value already saved in your environment, so you can test a changed password against an unchanged host. If the test fails, the provider's error appears in the card. Test sends are recorded in the site's outgoing email log alongside every other email, so a test you sent last week is still there to look at when you are working out what changed.

### Templates

Every email your site sends: the member ones (welcome, verification, magic sign-in link, digests, security alerts), the account and security ones (login code, password changed, account recovery), and one section per module you have installed - Shop's order emails, Boards digests, contact form notifications, and so on. Only modules you actually have installed appear.

The tab opens on a single **Section** dropdown and nothing else. A busy site can send well over a hundred different emails, and all of them at once is a wall rather than a menu - so pick the section you are after first. The emails in it then appear as a row of pills across the top; the ones you have reworded are marked **Edited**, and any you have switched off are marked **Off**. If your site only has the one section, it is chosen for you.

Pick an email from the pills and the editor opens underneath, with the finished email alongside it on the right:

- **Subject** and **Message**. The message is just the words - the header, footer and colours come from the wrapper design, so you are not editing the same logo eleven times. Every message starts life with its own subject repeated as a heading, so the email opens with a title rather than diving straight into a sentence. It is ordinary wording in the box like everything else: reword it, move it down the page, or delete the line if you would rather it were not there.
- **The wording you can drop in**, listed as chips. `{{siteName}}`, `{{orderNumber}}`, and so on. Each one has a small copy button beside it, so you can drop it into the message without retyping the curly brackets and wondering later why nothing filled in. Anything marked with a `*` has to stay in: a sign-in email with the code taken out is no use to whoever receives it, so saving one is refused rather than allowed and regretted.
- **Wrapper design** - the design wrapped around this particular email. Leave it on **Site default** unless one email wants a look of its own.
- **Send this email** - a tick you can clear to stop one going out entirely. Emails people need in order to get into their account do not have this tick; they always send.
- **The preview sits permanently to the right** and redraws itself a moment after you stop typing - there is no button to press and nothing to close afterwards. It shows the finished email, wrapper and all. Anything that only exists at the moment of sending - an order number, a sign-in code, a link - appears as an obvious stand-in so nobody mistakes a preview for the real thing. Things the site already knows about itself, `{{siteName}}` chief among them, show their real values, because seeing your own site's name replaced by a placeholder is a fine way to conclude the tag is broken and type the name in by hand. On a narrow screen the preview drops underneath the editor rather than squeezing in beside it. Optional lines - the ones you wrap in `{{#if ...}}` so they disappear when there is nothing to say - are shown switched **on**, so the preview is the fullest version of the email rather than the barest one.
- **Saying something else when the line is off** - put `{{else}}` inside the block: `{{#if hasDeliveryDay}}Delivery is booked for {{deliveryWhen}}.{{else}}We will tell you the day before it comes.{{/if}}`. The part after `{{else}}` goes out only when the flag is off. Blocks can sit inside one another, each with its own `{{else}}`, which is how one paragraph covers three cases: `{{#if hasDeliveryDay}}Booked for {{deliveryWhen}}.{{else}}{{#if hasEstimatedDates}}Your date is an estimate.{{else}}Your date is a "by" date.{{/if}}{{/if}}`. Because the preview switches every flag on, it always shows the first half, never the `{{else}}` one.
- **Send test to myself** posts it to your own address and nobody else's, subject marked `[Test]`.
- **Put the original wording back** appears once you have edited something. It restores the wording only - your wrapper choice and on/off tick stay as you set them.

### Email wrapper designs

The design around your emails is a layout like any other. **Layouts → Email Wrapper** lists them, and the page builder edits them, with a block set made for email: Message (where the words land), Logo, Heading, Text, Button, Image, Two columns, Social links, Small print, Divider and Space. Site blocks are deliberately not offered - they lean on styling that email programs throw away, so they would look right in the builder and wrong in the inbox.

A fresh site starts with three to choose from - **Default Email** (logo, message, quiet footer), **Plain Email** and **Branded Email** - plus a blank one. Whichever published wrapper sits highest in the priority order is the site default, and every email uses it unless told otherwise.

**Colours come from your site's palette**, the same picker every other block uses: your colours from **Appearance → Styles** as swatches, a rainbow swatch for any colour of your own, and a box underneath for typing one in. Picking a swatch is the better habit - change your site's colours and your emails follow. Email programs cannot read the site's colour settings directly, so each swatch is turned into its plain colour code at the moment the email is sent. There is no dark mode colour under these, unlike the site's blocks: email programs are too inconsistent about dark mode for a second colour to mean anything. Wrappers saved before the swatches arrived keep exactly the colours they had, whether you typed a hex code or a colour name such as `primary`.

**Link colour, for dark designs.** The wrapper's own settings (click the page background, not a block) have a **Link colour** and a **Link underline**. Leave them alone and links appear however each email program likes to show them, which on a white card is perfectly fine. On a dark card it is not: most programs paint links their own standard blue, which against dark green or charcoal is close to invisible. Set a link colour and every link on the card takes it - the message's links and any in your own Text or Small print blocks - unless that link already chooses its own colour, so a button keeps its own text colour and an order's item links keep theirs. **Link underline** can switch underlines on or off for the same links, or leave each one as the message has it. The colour is written onto every link individually, which is the one way Gmail and Outlook reliably listen, with a backup rule for the few programs that prefer one. Pick a colour that stands out from both the text and the card: on a dark card, a pale gold or a light version of your brand colour reads well. With both settings left blank your emails are exactly as they were.

**Background patterns work here too**, with the caveats email always brings. The wrapper's own settings (click the page background, not a block) take a **Background pattern**, a **Pattern size** in pixels, a **Background pattern in dark mode** and a **Pattern size in dark mode** - the same tile often wants to be bigger to read against a dark background, and either dark setting on its own is enough to make the difference. The pattern tiles behind the message card, in the email itself rather than only in the builder. Three things worth knowing before you reach for one:

- The picture has to come from your media library, so it has an address the recipient's email program can actually fetch. A pattern is a background, and many email programs block images until the reader clicks "show images" - so treat it as decoration, never as something the message needs to make sense.
- **Pattern size is a request, not a promise.** Outlook on Windows tiles the picture at its own natural size and ignores the setting entirely. Pick a picture that already tiles at roughly the size you want and the setting becomes a nicety rather than a necessity.
- **The dark mode pattern only reaches some programs** - Apple Mail, Mail on iPhone and iPad, and Outlook for Mac. Gmail does its own thing with dark mode and shows the light pattern regardless. Setting one also tells those programs that you have handled dark mode yourself, so they stop applying their own automatic darkening to the rest of the email. That is usually what you want if you have gone to the trouble, but it is a change to the whole email, not just the pattern - leave the dark box empty and nothing about your emails changes.

There is no Conditions tab on an email wrapper. Which email uses which design is set per email on the Templates tab, not by a page rule. A couple of emails are not on that tab at all - the contact form's reply and its auto-reply are free text you write on the day rather than a template - and those always use the site default, which is one more reason to keep the top of the priority order pointed at the design you actually want.

---

## Media (General → Media)

Choose your media storage provider from the dropdown. Options are grouped by type:

- **Object storage** (Backblaze B2, Cloudflare R2, AWS S3, DigitalOcean Spaces, Wasabi, MinIO, Vercel Blob, Supabase Storage) - images are stored in a private bucket and delivered to visitors via a Cloudflare Worker.
- **Image CDN** (Cloudinary, ImageKit) - images are uploaded to and served directly from the provider's own delivery network. No Cloudflare Worker needed.

Choosing a provider shows a checklist of the credentials it needs. Enter them and save. A redeploy runs automatically to apply the new settings.

**Changing provider:** Switching to a new provider immediately sends new uploads there. Existing images stay on the old provider until you migrate them. Click **Migrate now** to move them across in batches. The per-provider breakdown on the tab shows how many images are on each provider before you commit.

For providers that use the Cloudflare Worker, you also need to configure the Worker separately. See [Self-hosting and operations](Self-hosting-and-operations) for the exact steps.

---

## Site Status tab

| Field | Description |
|-------|-------------|
| Status | `live`, `coming soon`, or `maintenance`. Non-live statuses block all public pages for visitors who aren't signed in as admin. |
| Coming soon page | The page shown to visitors when status is `coming soon`. Falls back to a built-in template. |
| Maintenance page | The page shown to visitors when status is `maintenance`. Falls back to a built-in template. |
| Hide from search engines | Adds a "don't index this" instruction to all pages and blocks search engine crawlers. Automatically on whenever status is not `live`. |

A **Preview as visitor** link opens the status page exactly as a real visitor would see it.

---

## GDPR & Legal (General → GDPR & Legal)

One page: legal pages, data retention and the cookie banner first, then **Members' data** (deletion requests, exports, consent records and the processing log) underneath. Someone given only the members' data permission sees just that part.

### Legal pages and data retention

| Field | Description | Default |
|-------|-------------|---------|
| Privacy policy page | The page linked in your public footer. Also shown at registration once set. | — |
| Terms of service page | The page linked in your public footer. Also shown at registration once set. | — |
| Purge expired sessions after (days) | Old sign-in sessions older than this are deleted automatically | `30` |
| Purge unused recovery requests after (days) | Unused password-recovery tokens older than this are deleted | `7` |

The **Third-party data processors** list is generated automatically from the email, media, and hosting providers you've actually configured, so it stays accurate without manual maintenance.

**The outgoing email log.** Your site keeps a record of every email it sends: who it went to, the subject, whether it went, and what went wrong if it did not. It keeps **no copy of the message itself**, deliberately, so the record stays small enough that nobody ever has to clear it out to keep the site working. It exists because your site's email is sent by Brevo or by your own mail server and never passes through your own Sent folder, so without it there was nowhere on the site to answer "did that order confirmation actually go?".

Rows are kept for **twelve months** and then swept nightly. There is no box to change that number yet, and no screen listing the log on its own: today it is read by things that show one person's history, such as [Unified Inbox](Unified-Inbox), where it is what puts automated emails on a customer's timeline.

### Privacy policy generator

The **Generate a privacy policy** button opens a six-step wizard that produces a draft privacy policy page in the page builder.

The wizard asks about:

1. **Your site** - name, URL, contact email, business address
2. **Data you collect** - tick the relevant categories. The data Cactus always collects (email addresses, IP addresses, device and browser info for sign-in) is pre-ticked and cannot be removed.
3. **Why you collect it** - purposes such as providing the service, analytics, or legal compliance. The purposes Cactus always has (running the service, managing accounts, security) are pre-ticked.
4. **Third-party services** - pre-filled from your cookie consent categories; you can add others with a name and description.
5. **Jurisdiction** - EU/UK (GDPR), US (CCPA/CPRA), both, or unsure.
6. **Extras** - a cookies clause, minimum age (for children's privacy), and optional data protection officer details.

The wizard pre-fills your site name and contact email from your General and Email settings.

**Output:** A single draft page with the full policy. The page is always saved as a draft - review it and publish it manually when ready.

**Important:** The generated policy is a starting point only and is not legal advice. A notice to this effect appears throughout the wizard and at the top of the generated document. Have a qualified legal professional review it before publishing.

Running the wizard again always creates a new draft - it never overwrites the existing page. If a privacy policy is already linked, the wizard asks whether to update the link to the new draft or keep the existing one.

### Cookie consent banner

| Field | Description | Default |
|-------|-------------|---------|
| Enable cookie consent banner | Master toggle. When off, no banner appears and no consent is logged. | Off |
| Banner style | `bottom-bar` - a strip at the foot of the page. `modal` - a centred overlay. | `bottom-bar` |
| Banner title | Heading shown to visitors | `Cookie preferences` |
| Banner body text | Explanatory text. Use `{privacyPolicy}` to insert a link to your privacy policy. | — |
| Accept all label | Button label for accepting all categories | `Accept all` |
| Reject all label | Button label for rejecting non-essential categories | `Reject all` |
| Manage label | Link/button label that opens the per-category toggle panel | `Manage preferences` |
| Hide "Reject all" until the visitor opens "Manage preferences" | The banner first shows only **Accept all** and **Manage preferences**; **Reject all** appears alongside the category switches once they are opened. Reopening the banner from a Cookie settings link goes straight to the switches, so it shows there. Changing this does not re-prompt anyone. UK and EU regulators expect rejecting to be as easy as accepting, so take your own advice before switching it on. | Off |
| Dismiss button label | Button label used when the banner is notice-only (no optional categories configured) | `Got it` |
| Cookie categories | The list of cookie categories visitors can accept or reject, in the order visitors see them. The **Necessary** category is always present, always on, pinned to the top, and cannot be removed. | Necessary, Preferences, Analytics, Marketing |
| Re-prompt after (days) | Visitors whose consent is older than this are shown the banner again | `365` |
| Keep consent records for (days) | How long consent records are kept. Leave blank to keep them indefinitely (recommended - proof of consent should outlive the processing it authorises). | Indefinite |
| Show a preferences panel on the privacy policy page | Puts the same category switches at the top of whichever page is set as your privacy policy, so a visitor can change their mind without waiting to be re-prompted. | On |

**Category keys:** Each category has a machine-readable **Key** as well as a visitor-facing **Label**. Keys must start with a lowercase letter and contain only lowercase letters, numbers, hyphens and underscores - `live-chat`, not `Live chat`. The editor folds what you type into that shape as you type it, and the one-click suggestions offered by active modules arrive already in it (the module's own wording becomes the label, and where the module supplies one, its description is filled in for you as well - hover a suggestion to read it before you accept it). The key is what module code checks, so renaming the label is safe; changing the key is not.

**Category order:** The arrows beside each row move a category up or down, and that order is exactly what visitors get - in the banner's **Manage preferences** panel and in the panel on the privacy policy page alike. **Necessary** stays at the top: its own arrows are greyed out, and nothing can be moved above it. Reordering is presentation only, so it never re-prompts anyone who has already decided.

**Category changes:** Adding or removing a category, or changing whether a category is required or on by default, automatically triggers re-consent for returning visitors. Purely cosmetic changes (renaming a label, editing copy, reordering the list) do not.

**Privacy page panel:** With **Show a preferences panel on the privacy policy page** on (the default), the page you have chosen as your privacy policy renders the category switches above its own content, with **Save preferences**, **Accept all** and **Reject all** buttons. It reads the visitor's current choice from their consent cookie, writes the new one straight away, and logs it exactly as the banner does. It appears only when the consent banner is enabled, only on the linked privacy policy page, and only when at least one optional category exists - a site whose categories are all required has nothing to offer, so nothing is drawn.

**Cookie settings link:** To give visitors a persistent way to change their preferences anywhere else, add a **Cookie settings link** block to your footer. It reopens the banner on the manage view, pre-filled with the visitor's existing choices. See [Appearance and design](Appearance-and-design).

---

## Schedules (General → Schedules)

Everything your site does on a timer, on one page, grouped by what it belongs to - your website's own housekeeping first, then each add-on you have installed. Each group starts folded shut, showing how many jobs it holds and whether any of them did not finish last time; click it to open it.

Each job has a dropdown: **every minute, 5, 10, 15, 20 or 30 minutes, every hour, every 3, 6 or 12 hours, or once a day**. The first choice is always **Normal**, which is whatever the job was set up to do - a weekly search-engine audit stays weekly, at the time it was meant to run, unless you deliberately move it. Picking a new frequency keeps the time of day the job prefers wherever that still makes sense: a job that likes 3.40am, set to every 6 hours, runs at 3.40, 9.40, 15.40 and 21.40.

Beside each job is when it last ran, and what went wrong if something did.

### Your site's wake-up time

The banner at the top says how often your site wakes up. That is set for you from whichever job runs most often, and it is the soonest anything on this page can possibly happen - a job set to every 5 minutes on a site that wakes hourly would arrive hourly, which is why the two move together.

Asking for something faster than your site currently wakes up **rebuilds the site**. That takes a minute or two, happens on its own, and needs your site connected to GitHub. If it is not connected, your choice is still saved and takes effect the next time you update.

### Before you set something to every minute

Frequent checking is not free. Your host charges for the time your site spends working, and a job that takes twenty seconds and runs every minute spends rather a lot of it. Something small and quick every minute is pennies; something heavy every minute is not. Hourly, or every 15 minutes, covers most of what most sites need - and anything you want *right now* usually has a "Check now" button of its own.

One thing this page cannot do: if your site is on a free hosting plan, your host only wakes it once a day no matter what you choose here.

---

## Integrations tab

Shows the connection status of:

- **GitHub** - needed to install and update modules and themes, and to apply Cactus core updates.
- **Vercel** - needed to save settings that require a redeploy and to check deployment status.
- **Neon** - only shown during initial setup. Used for automatic database provisioning.

Credentials are read from environment variables. Their values are never displayed here.

### Environment variables reference

This table lists every environment variable Cactus recognises. Variables marked **Required** block setup or core features if absent. Everything else is optional and only affects the feature it describes.

| Variable | Required | What it's for |
|----------|----------|----------------|
| `DATABASE_URL` | Yes | Connection string for your PostgreSQL database. Provisioned automatically if `NEON_API_KEY` is set. |
| `SESSION_SECRET` | Yes | A secret key (at least 32 random characters) used to secure sign-in sessions. |
| `SITE_URL` | Yes | Your site's full public address (e.g. `https://example.com`). Tied to passkey sign-in and cannot change after the first passkey is registered. On your own server it is also what the site trusts as its address: the host Caddy passes is accepted only if it is this address or its `www` / bare twin, so keep it set to the real address. |
| `IOS_WEBCREDENTIAL_APP_IDS` | No | iPhone apps allowed to use this site's passkeys, as `TEAMID.bundle.id`, comma or space separated (e.g. `ABCDE12345.uk.co.example.app`). Fills the `webcredentials` list in `/.well-known/apple-app-site-association`; with it unset that address answers 404. An app listed here can create and use passkeys for the site from its own passkey prompt (members adding a passkey from the app, see [Members](Members.md#the-member-account-from-an-app)). Takes effect on the next build. |
| `ANDROID_WEBCREDENTIAL_APPS` | No | Android apps allowed to use this site's passkeys, as `package.name:FINGERPRINT`, comma or space separated, where the fingerprint is the SHA-256 of the app's signing certificate as `keytool` or the Play Console prints it (32 colon-separated hex pairs). Serves `/.well-known/assetlinks.json` with the `get_login_creds` relation for each app (when unset, a module's own copy through `core.well-known-files` if there is one, otherwise 404), and lets member passkey registration accept the `android:apk-key-hash:` origin such an app reports. Anything that does not parse is ignored. Read on each request. |
| `VERCEL_API_TOKEN` | Yes, on Vercel | Vercel API token. Create one at Vercel → Account Settings → Tokens. |
| `VERCEL_PROJECT_ID` | Yes, on Vercel | Your Vercel project ID. Find it at Vercel → your project → Settings → General. |
| `NETLIFY_API_TOKEN` | Yes, on Netlify | Netlify personal access token. Create one at Netlify → User settings → Applications → Personal access tokens. Entered in the setup wizard. |
| `NETLIFY_SITE_ID` | Yes, on Netlify | Your Netlify site ID (Site configuration → General). Picked in the setup wizard. |
| `CACTUS_HOST_TOKEN` | Yes, on your own server | The token cactus-host issued for this site. Written by `cactus-host site add`; nothing to fill in. |
| `CACTUS_HOST_SITE_ID` | Yes, on your own server | The name cactus-host knows this site by. Written by `cactus-host site add`. |
| `CACTUS_HOST_URL` | No | Where cactus-host listens, if not `http://127.0.0.1:7171`. Written by `cactus-host site add` when it differs. |
| `CACTUS_HOST_DIRECT_HOSTS` | No | The site's direct addresses (Cloudflare proxy off), comma separated, which it accepts as its own alongside `SITE_URL` - for signed-in form posts and for admin passkey sign-in (a direct address under the passkey's domain, such as `books.` under the main domain). Written and kept up to date by `cactus-host domain add <site> <name> --direct`; never set it by hand. Takes effect on the next build. |
| `CACTUS_HOSTING_PROVIDER` | Set for you | `server` on your own server, written by cactus-host. On Vercel and Netlify it is filled in at build time. Never set it by hand. |
| `NEON_API_KEY` | No | Neon database API key. Enables one-click database setup during the setup wizard. Leave unset if you supply your own `DATABASE_URL`. |
| `BREVO_API_KEY` | No | Brevo email API key. Enables email sign-in, verification, and account recovery. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | No | SMTP email credentials. Alternative to Brevo. |
| `CLOUDFLARE_WORKER_URL` | No | Your Cloudflare Worker's URL - the base every proxied media provider (B2, R2, S3, Spaces, Wasabi, MinIO, Vercel Blob, Supabase) serves images from. Not needed for the S3-compatible ones when `MEDIA_SERVING_MODE=direct`. Set automatically by the admin **Deploy media Worker** flow: a `https://media.<your-domain>` Custom Domain when Cactus could attach one, otherwise the `https://<name>.<subdomain>.workers.dev` URL. |
| `MEDIA_SERVING_MODE` | No | How S3-compatible media (B2, R2, S3, Spaces, Wasabi, MinIO) is served. `worker` (the default when unset) serves through `CLOUDFLARE_WORKER_URL`. `direct` serves straight from the bucket: `Media.url` becomes `${SITE_URL}/api/media/<key>`, which redirects to a short-lived presigned GET, and `CLOUDFLARE_WORKER_URL` stops being required for those providers. Vercel Blob and Supabase Storage always use the Worker. Set from **Settings → Media → How pictures are served**; takes effect on the next redeploy. |
| `MEDIA_DIRECT_RESIZE` | No | Resizing in direct serving mode. `off` (the default) serves originals; `platform` swaps the custom image loader for Next's default one at build time so the hosting platform's image optimisation resizes pictures. Ignored in Worker mode. |
| `CLOUDFLARE_WORKER_HOSTNAME` | No | The Worker's bare hostname, used in the image security policy (CSP) and image host allowlist. Optional: when unset it is derived automatically from `CLOUDFLARE_WORKER_URL`, so you normally never set this by hand. |
| `CLOUDFLARE_ZONE_ID` | No | Your domain's zone id in Cloudflare. Only used with **Keep ready-made copies of your pages**: with it, editing a page clears its stored copy immediately. Without it, everything still works - an edited page just waits out its window. Find it on your domain's overview page in the Cloudflare dashboard. |
| `CLOUDFLARE_PURGE_API_TOKEN` | No | A Cloudflare API token with the **Zone → Cache Purge** permission, used with the above. If it's missing, Cactus falls back to `CLOUDFLARE_API_TOKEN`, which only works if that token happens to carry the purge permission as well - the one created for the media Worker does not. |
| `B2_APPLICATION_KEY_ID`, `B2_APPLICATION_KEY`, `B2_BUCKET_NAME`, `B2_ENDPOINT` | No | Backblaze B2 credentials. |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME` | No | Cloudflare R2 credentials. |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET_NAME`, `S3_REGION` | No | AWS S3 credentials. |
| `SPACES_ACCESS_KEY_ID`, `SPACES_SECRET_ACCESS_KEY`, `SPACES_BUCKET_NAME`, `SPACES_REGION` | No | DigitalOcean Spaces credentials. |
| `WASABI_ACCESS_KEY_ID`, `WASABI_SECRET_ACCESS_KEY`, `WASABI_BUCKET_NAME`, `WASABI_REGION` | No | Wasabi credentials. |
| `MINIO_ENDPOINT`, `MINIO_ACCESS_KEY_ID`, `MINIO_SECRET_ACCESS_KEY`, `MINIO_BUCKET_NAME`, `MINIO_USE_SSL` | No | MinIO credentials. |
| `BLOB_READ_WRITE_TOKEN` | No | Vercel Blob token. |
| `SUPABASE_STORAGE_PROJECT_URL`, `SUPABASE_STORAGE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET_NAME` | No | Supabase Storage credentials. Use the service role key, not the anon key. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | No | Cloudinary credentials. |
| `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT` | No | ImageKit credentials. |
| `GITHUB_API_TOKEN` | No | GitHub personal access token (`repo` scope). Used for module and theme installs when a GitHub App is not connected. |
| `MODULE_CLONE_TOKEN` | No | Only needed for private custom modules, and only when the GitHub App route is not wanted: a fine-grained personal access token with read-only **Contents** access on the module repositories, used solely at deploy time to fetch their code. Without it, deploys try the site's GitHub App connection, then `GITHUB_API_TOKEN`. See [Authoring a module](Authoring-a-module#writing-a-module-for-your-own-site). |
| `ENCRYPTION_KEY` | No | 64-character hex key for encrypting stored secrets (GitHub App credentials, authenticator secrets, stored phone numbers, module passwords) and signing the links the site emails out. Required to connect a GitHub App. Generate with `openssl rand -hex 32`. Setup generates one per site. **Never change it by hand** - that strands everything encrypted with the old one. Change it from **Settings → General → Encryption key**, which re-encrypts everything, keeps the old key on file so links already sent still open, and sets the new one for you (see [Architecture overview](Architecture-overview#encryption-key-and-rotation)). Settings refuses to overwrite a working key from the env editor for the same reason. It is not in your backup file, which is why a backup restored onto a *different* site clears those items rather than pretending they work - see [Self-hosting and operations](Self-hosting-and-operations#what-a-backup-cant-carry-across-to-a-different-site). |
| `ENCRYPTION_KEY_NEXT` | No | Written by the encryption key rotation only, and only between staging a new key and swapping it in. Never set it yourself unless the rotation screen tells you to (local mode, or no hosting credentials). Secret. |
| `EDGE_CONFIG`, `VERCEL_EDGE_CONFIG_ID` | No | Vercel Edge Config credentials. Used for faster admin-path and site-status lookups. |
| `VERCEL_WEBHOOK_SECRET` | No | Enables automatic deployment status updates. Requires a Vercel Pro or Enterprise plan. |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | No | Cloudflare Turnstile credentials. Adds bot protection to public-facing forms. |
| `CSP_EXTRA_ORIGINS` | No | Extra web addresses (https origins, separated by spaces or commas) the site's security policy should trust - needed when a module talks to a service on its own subdomain, such as the Live Chat module's chat server (see [Live Chat](Live-Chat)). Set automatically where the Live Chat wizard can; otherwise add e.g. `https://chat.your-site.co.uk` and redeploy. |
| `CACTUS_HSTS` | No | The site's `Strict-Transport-Security` header, the one that tells browsers to only ever use https. **Leave it unset unless you have a reason** - unset sends the long-standing `max-age=63072000; includeSubDomains; preload`. Set it when that header is too broad: `includeSubDomains` (and `preload`) bind **every** subdomain of your domain to https in a visitor's browser for two years, which breaks a subdomain you serve some other way (plain http on your own network, a tunnel). A value such as `max-age=31536000` covers only the site's own address. Accepted: `max-age=<seconds>`, optionally with `includeSubDomains` and `preload`, separated by `;`. `off` sends no header at all - **not recommended**: a visitor's very first visit, or one typed as `http://`, can then be quietly downgraded on a hostile network before the redirect to https happens. Anything else is ignored: the default is sent and the server log warns once. A browser that has already seen `includeSubDomains` keeps it until the next time it visits the site and gets the new header, so dropping it is not instant for past visitors. Takes effect on the next build/deploy. |
| `SENTRY_DSN` | No | Sentry error-reporting address. |
| `MEMBER_AREA_PATH` | No | The web address prefix for the member account area (login, registration, profile). Defaults to `account`. Set at deploy time only - changing it requires a redeploy. Lowercase letters, numbers and hyphens; unusable values quietly fall back to the default. |
| `CACTUS_CORE_REPO` | No | Override the upstream repository the Updates panel checks. Set this if you maintain a fork of Cactus Foundation. |
| `CRON_SECRET` | No | Password Vercel presents when it triggers a scheduled job, so a route can tell a real schedule from anyone who guessed its address. **You never have to find this one anywhere.** Cactus makes it up for you during setup, writes it to the hosting project itself, and every scheduled job then just works. A site created before that was true gets one the next time it updates, or the next time a module with a schedule is installed. Worth knowing what it does, because without it every scheduled job on the site (stock refreshes, low-stock alerts, search reindexing, quote expiry and the rest) refuses to run and says nothing about it. Visible as set/unset on Config → Environment. |
| `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` | No | Shop module - enables card payments via Stripe (see [Shop](Shop)). All three must be set before Stripe is offered at checkout, even if switched on in Settings → Shop. |
| `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_WEBHOOK_ID`, `PAYPAL_MODE` | No | Shop module - enables PayPal payments. `PAYPAL_MODE` is `sandbox` for testing or `live` for real payments. |
| `GOCARDLESS_ACCESS_TOKEN`, `GOCARDLESS_WEBHOOK_SECRET`, `GOCARDLESS_ENVIRONMENT` | No | GoCardless Instant Bank Pay module - enables pay-by-bank (open banking) payments (see [Shop](Shop)). `GOCARDLESS_ENVIRONMENT` is `sandbox` for testing or `live` for real payments; sandbox and live use different access tokens. Set them on Settings → Instant Bank Pay (or in `.env.local` locally), then switch the method on there. Both the token and webhook secret must be set before it is offered at checkout. |
| `SQUARE_ACCESS_TOKEN`, `SQUARE_APPLICATION_ID`, `SQUARE_LOCATION_ID`, `SQUARE_WEBHOOK_SIGNATURE_KEY`, `SQUARE_SANDBOX_ACCESS_TOKEN`, `SQUARE_SANDBOX_APPLICATION_ID`, `SQUARE_SANDBOX_LOCATION_ID`, `SQUARE_SANDBOX_WEBHOOK_SIGNATURE_KEY`, `SQUARE_ENVIRONMENT` | No | Square Payments module - enables card payments, taken either in Square's card fields on your own checkout or on Square's hosted page (see [Shop](Shop)). Which environment the shop takes payments in is **not** one of these variables: it is a setting on Shop → Payments → Square, so switching between sandbox and production takes effect immediately rather than at the next deployment. `SQUARE_ENVIRONMENT` (`sandbox` or `production`) is only the starting point for a site that has never chosen on that page, and for local development. The choice picks which of the two credential sets is used: the `SQUARE_SANDBOX_*` variables for sandbox, the unprefixed ones for production. Both sets can be held at once, so switching environment does not mean retyping anything. Set them on Shop → Payments → Square (or in `.env.local` locally), then switch the method on. Credentials themselves are stored with the hosting project, so a newly pasted token does need a deployment before it works. The access token and location ID for the chosen environment must be set before it is offered at checkout; the location ID can be looked up from the token with the button on that page. The signature key is optional - without it payments are still confirmed when the shopper returns from Square, but a shopper who pays and closes the tab needs confirming by hand. The Application ID is optional too, but only in the sense that the hosted page does not use it: with card entry set to "on your own checkout" it is what the card form is drawn from, so the method is not offered at all until it is set. It sits next to the access token in the Square developer dashboard and is publishable by design - it is handed to the browser. |
| `ATOA_ACCESS_SECRET`, `ATOA_WEBHOOK_SIGNING_SECRET`, `ATOA_SANDBOX_ACCESS_SECRET`, `ATOA_SANDBOX_WEBHOOK_SIGNING_SECRET` | No | Pay With Atoa module - enables a second flavour of pay-by-bank (open banking) payment (see [Pay With Atoa](Pay-With-Atoa)). Which environment the shop takes payments in is **not** one of these variables: it is a dropdown on Shop -> Payments -> Pay With Atoa, so switching between sandbox and production takes effect on the next payment rather than at the next deployment. That choice picks which pair is used: the `ATOA_SANDBOX_*` variables for sandbox, the unprefixed pair for production. Both pairs can be held at once, so switching environment means retyping nothing. Set them on Shop -> Payments -> Pay With Atoa (or in `.env.local` locally), then switch the method on there. **Both** variables in the chosen pair must be set before the method is offered at checkout - the signing secret is not optional here, because without it there is no way to tell a genuine payment confirmation from a forged one. The access secret is the bearer token itself; the access ID Atoa shows beside it plays no part in authentication and has no variable. The signing secret is Atoa's V2 webhook secret, in its `whsec_...` form, generated in the Atoa dashboard under Settings -> Webhooks. Credentials are stored with the hosting project, so a newly pasted secret needs a deployment before it works - a box can correctly read *(set)* while the panel still says Atoa is not connected. |
| `WORLDFIRST_CLIENT_ID`, `WORLDFIRST_PRIVATE_KEY`, `WORLDFIRST_PUBLIC_KEY`, `WORLDFIRST_SANDBOX_CLIENT_ID`, `WORLDFIRST_SANDBOX_PRIVATE_KEY`, `WORLDFIRST_SANDBOX_PUBLIC_KEY` | No | Pay via WorldFirst module - the partner Client ID, your RSA private key (signs requests) and WorldFirst's public key (verifies replies), one set per environment (see [Pay via WorldFirst](Pay-Via-WorldFirst)). Which environment the shop takes payments in, and the API address WorldFirst assigned for each, are **not** variables: they are settings on Shop -> Payments -> Pay via WorldFirst. |
| `SPACE_PLANNER_RENDER_URL`, `SPACE_PLANNER_RENDER_SECRET` | No | Space Planner module - points photoreal pictures at a render machine you run yourself (see [Space Planner](Space-planner)). The URL is where render jobs are sent; the secret is what proves the request came from your site. **Only for people who already run one.** Ordinarily you press the button on Space Planner → Pictures instead and the site builds its own, which needs no variables at all. Set these and the button is not offered, because your machine is yours to look after. |
| `IDEAL_POSTCODES_KEY` | No | Address Lookup module - fallback Ideal Postcodes API key for checkout address suggestions (see [Address Lookup](Address-Lookup)). The key saved on Shop → Settings → Address lookup takes precedence; this covers installs that already carry the key in their environment. |
| `GOOGLE_PLACES_API_KEY` | No | Address Lookup module - fallback Google API key, used when the module is set to look addresses up with Google rather than Ideal Postcodes (see [Address Lookup](Address-Lookup)). The key saved on Shop → Settings → Address lookup takes precedence. Needs the Places API switched on in the Google Cloud console. |
| `GOOGLE_AI_STUDIO_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `ELEVENLABS_API_KEY` | No | AI module - an alternative to pasting each key on Settings → AI → API keys. A key set here **wins** over a saved one, and the screen then says "Set by an environment variable". `OPENAI_API_KEY` and `ELEVENLABS_API_KEY` used to belong to the AI Call Answering and AI Agent for Live Chat modules and are now read by AI, so an existing value keeps working. Google's key is for pictures and writing, OpenAI's and Anthropic's for writing, OpenAI's also for the phone and live chat assistants, ElevenLabs' for the phone assistant's voice (spare ElevenLabs keys are only ever added on the screen). Secrets. See [AI](AI). |
| `GOOGLE_ADS_CLIENT_ID`, `GOOGLE_ADS_CLIENT_SECRET`, `GOOGLE_ADS_REFRESH_TOKEN`, `GOOGLE_ADS_CUSTOMER_ID` | No | Google Shopping module - the Google Ads connection, which is a **different account and a different sign-in** from the Merchant Center service-account key (see [Google Shopping](Google-Shopping#google-ads)). All four must be set before the site can read what your adverts cost or tell Google Ads which clicks turned into a sale; the two jobs are then switched on separately, and both start off. Set them on Shop → Settings → Google Shopping, under Google Ads (or in `.env.local` locally). The account number is the ten-digit one at the top right of Google Ads; dashes are stripped. Credentials are stored with the hosting project, so a newly pasted value needs a deployment before it works. |
| `GOOGLE_ADS_LOGIN_CUSTOMER_ID` | No | Google Shopping module - the **manager** account number, needed only when the Google Ads account above sits underneath one. Leave it unset otherwise: Google's own guidance is to omit the header rather than repeat the account number into it. |
| `GOOGLE_ADS_DEVELOPER_TOKEN` | No | Google Shopping module - **no longer needed.** Google retired developer tokens on 9 September 2026; the header is now ignored, and what a connection is allowed to do is decided by the Google Cloud project that owns the sign-in above. An install that already carries one keeps sending it and comes to no harm, and nothing is gated on it - a site with no token is not held back. |
| `LIVECHAT_SERVER_URL`, `LIVECHAT_ACCOUNT_ID`, `LIVECHAT_INBOX_ID`, `LIVECHAT_WEBSITE_TOKEN`, `LIVECHAT_HMAC_TOKEN`, `LIVECHAT_API_TOKEN`, `LIVECHAT_WEBHOOK_TOKEN` | No | Live Chat Powered By Chatwoot module (retired) - pre-provisioned connection to a chat server (see [Live Chat](Live-Chat)). Ordinarily you never set these: the wizard on Settings → Live Chat builds and connects the chat server itself and stores everything for you. Any of these that ARE set win over what the settings page holds, which is what lets a centrally managed install arrive ready-connected. |
| `LIVECHAT_FLY_APP`, `LIVECHAT_FLY_TOKEN` | No | Live Chat Powered By Chatwoot module (retired) - lets the settings page show the chat server's state and offer the wake and update buttons. Same rule: set by the wizard or centrally, not by hand. |
| `LIVECHAT_IMAGE` | No | Live Chat Powered By Chatwoot module (retired) - the Docker image the setup wizard puts on the chat server's machine. Defaults to the standard public de-branded Chatwoot build (`ghcr.io/cactus-foundation-modules/chatwoot:latest`); set this only if you publish your own build. The form has a matching optional field for a one-off choice. |
| `LIVECHAT_BACKUP_ENDPOINT`, `LIVECHAT_BACKUP_TOKEN`, `LIVECHAT_BACKUP_BUCKET_PATH`, `LIVECHAT_B2_ENDPOINT`, `LIVECHAT_B2_KEY_ID`, `LIVECHAT_B2_KEY` | No | Live Chat Powered By Chatwoot module (retired) - where nightly chat backups are taken from and stored, and the storage credentials used to list and download them on Settings → Backup. Without them the backup card simply says storage is not configured. |
| `MEDIA_WORKER_URL`, `MEDIA_WORKER_SECRET` | No | The background service that optimises video (see [Managing media](Managing-media)). The URL is the service's address; the secret is the shared key that authenticates both directions. Unset simply hides the **Optimise video** action. The older names `SEQUENCE_WORKER_URL` and `SEQUENCE_WORKER_SECRET` are still read, so a site set up before the rename keeps working untouched. |
| `MEDIA_WORKER_FLY_TOKEN` | No | Fallback Fly.io API key for video optimising. With a key (here or saved under Media → Video, which wins), each video runs on its own short-lived machine - as many at once as you start, and every machine is removed when its job finishes. Without one, videos queue on the single service. The older name `SEQUENCE_FLY_TOKEN` is still read. |
| `SEQUENCE_MAX_JOB_MACHINES` | No | A lid on how many scroll-sequence conversions may run at the same time. Left unset (the default) there is no lid at all. Set a number only if you want to cap what the conversion machines can cost you in one go: asking for one past the lid is politely refused rather than left queueing. |
| `SKIP_BUILD_STATIC_GENERATION` | No | Retired. Ordinary pages are no longer pre-built at deploy (each is built when somebody asks for it, which is what stopped sign-in buttons in the header breaking pages), so this does nothing. Safe to remove. |
| `CACTUS_TURBOPACK_BUILD_CACHE` | No | Set to `0` to make every deploy start from scratch instead of reusing the last one's working copy. Slower, and the first thing to try if a deploy stops producing anything at all. See [a deploy that never finishes](Self-hosting-and-operations#a-deploy-that-never-finishes). |
| `CACTUS_PRUNE_BUILD_CACHE` | No | Automatic on Vercel. Set to `0` to disable build-cache cleanup, or `1` to explicitly enable it locally. Cleanup keeps dependencies when they fit, compresses compilation work when needed, and only removes unneeded packages to meet the budget. Previously packed compilation work still restores when cleanup is switched off. |
| `CACTUS_BUILD_CACHE_BUDGET_MB` | No | Positive, finite size in MB for the build-cache cleanup's on-disk budget. Defaults to `1400`. This is a safety allowance, not a change to Vercel's own cache limit; raising it may cause Vercel to discard the whole cache. |
| `CACTUS_BUILD_WATCHDOG` | No | Set to `0` to switch off the safety net that gives up on a stuck deploy and retries it, or `1` to switch it on when working locally. On by default wherever the site is actually deployed. |
| `CACTUS_BUILD_SILENT_LIMIT_MINUTES` | No | How many minutes a deploy may go without saying anything before it is treated as stuck rather than slow, and retried. Defaults to `10`. |
| `CACTUS_BUILD_TOTAL_LIMIT_MINUTES` | No | How many minutes any single deploy attempt gets in total before it is treated as stuck and retried. Defaults to `25`. |
| `CACTUS_BUILD_CPUS` | No | How many helper processes a deploy starts while it prepares your pages. Each one needs a fair slice of memory, so fewer is gentler on a small machine and a little slower. Left unset, it is one fewer than the machine's processor count. A server set up with Cactus's own hosting sets it for you from the build's processor allowance, and a deploy that runs out of memory retries with two. |
| `CACTUS_IGNORE_LOCAL_MODULES` | No | Developers only. `1` makes the module generators ignore a local `modules.local.json` and wire exactly what `modules.json` lists. Set for you during every build; nothing to set on a live site. See [Running locally](Running-locally#developing-a-module-that-is-not-in-modulesjson). |

---

## Users tab

Only shown once you (or someone) holds at least one of the permissions below - see [Managing users](Managing-users). This is **Settings → Users** (`?tab=users`); the cog at the right of the Users page heading opens it. Its sub-tabs are Registration, Avatars, Usernames, Account sections and Access control, all saved with the one **Save** button under them. Roles are not here - they are a tab on the Users page - see [Members](Members) for a plain-English walkthrough. Email wording moved off this tab: it is on the **Email** tab now, covering every email the site sends rather than only the member ones.

### Registration

| Field | Description | Default |
|-------|-------------|---------|
| Members system enabled | Master switch. Off hides every member-facing page and admin section. | Off |
| Registration mode | `Open`, `Invite only`, or `Approval required` | `Open` |
| Require email verification | New accounts must click a verification link before they're active | On |
| Ask new members to choose a username | Off hides the box and makes one up from their email address, with a few random digits after it | On |
| Ask new members for a display name | Off hides the optional display-name box on sign-up, the member's profile and every staff **My account** page. A saved name is kept | On |
| Ask new members to set a password | Off hides the password box at sign-up; members add one later from their account security page. Only shown while Password (below) is Optional | On |
| Allowed email domains | If set, only these domains can register | — |
| Blocked email domains | Domains that are never allowed to register | — |
| Post-registration redirect | Page to send members to right after registering | — |
| Notify admins on pending approval | Sends an admin notification whenever a new registration is waiting for approval | On |

### Access control

| Field | Description | Default |
|-------|-------------|---------|
| Passkey | Off, Optional or Required. Required members are asked to add one the first time they sign in, before they can go anywhere else in their account | Optional |
| Email sign-in link | Off or Optional. No Required option: there is nothing for a member to set up, the mailbox they have already verified is the credential | Optional |
| Password | Off, Optional or Required. Required members choose one on the sign-up form, and set up their second step the first time they sign in. Optional members are offered one at sign-up too, unless you've turned that box off under Registration. A short code is always compulsory alongside a password | Off |
| Trust this browser (days) | How long a member's "trust this browser" cookie lasts before a two-factor code is required again | `30` |
| Session length (days) | How long a member stays signed in (sliding expiry) | `30` |
| Site-wide members-only mode | Locks the entire public site behind member sign-in | Off |
| Site-wide members-only exceptions | Pages that stay visible to everyone even when the above is on | — |
| Guest preview | Shows a locked-down preview to signed-out visitors instead of blocking them outright, when site-wide members-only is on | Off |

### Profile & directory

| Field | Description | Default |
|-------|-------------|---------|
| Profile visibility | `Public`, `Members only`, or `Hidden` | `Public` |
| Member directory enabled | Whether a page listing all members is available | Off |
| Avatar uploads enabled | Whether members can upload their own avatar photo | On |
| Gravatar enabled | Whether members can show the picture attached to their email address at gravatar.com. On, it is also what new members start on, falling through to their initials if they haven't got one | On |
| Username changes enabled | Whether members can change their own username | Off |
| Username change cooldown (days) | Minimum gap between username changes, once enabled | `90` |
| Old username redirect (days) | How long a changed-from username keeps redirecting to the profile | `30` |
| Account sections enabled | Which of Profile, Security, Notifications, Activity, Danger Zone appear in the member account area | All on |

### Data & deletion

| Field | Description | Default |
|-------|-------------|---------|
| Account deletion grace period (days) | How long a member has to change their mind after requesting deletion, before it's permanent | `14` |
| Notify admins on deletion request | Sends an admin notification whenever a member requests account deletion | Off |
| Let members close their own account | Under Danger zone on **Account sections**. Off removes the member's delete button and makes the site refuse the request (`allowMemberSelfDeletion: false`, `POST /api/members/delete-account` answers 403), so only an admin can delete a member. Data export and cancelling an earlier request are unaffected | On |

### Roles

Manage roles and permissions - see [Managing users](Managing-users).


---

**Wiki:** [Home](Home) · [Getting started](Getting-started) · [Managing pages](Managing-pages) · [Appearance and design](Appearance-and-design) · [Managing users](Managing-users) · [Members](Members) · [Managing media](Managing-media) · [Modules](Modules) · [Shop](Shop) · [Reply Catcher](Reply-catcher) · [Configuration reference](Configuration-reference) · [Architecture overview](Architecture-overview) · [Authoring a module](Authoring-a-module) · [Self-hosting and operations](Self-hosting-and-operations)


### Settings > General > Notifications

Personal to whoever is signed in (stored on their own user, `User.notificationPrefs`), for anyone who can manage settings. A table of notification kinds - **Messages and orders**, **Warnings**, **Video optimising**, **Cactus updates**, **Module updates** - each with two ticks: **Show me** (in the bell, its unread badge and the Notifications page) and **Browser alert** (a desktop/phone alert, see "Alerts on admins' devices" in the Architecture overview). Each tick saves as it is pressed. Defaults match the old behaviour: everything shown; browser alerts for messages, warnings and video only. "Changes awaiting deployment" is always shown and never pushed, as it is the only route to the Redeploy button. Browser permission is still per browser, so the bell button on this tab (and on the Notifications page) switches alerts on for the browser in front of you. The Notifications page header has a cog that links here.
