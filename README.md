<p align="center">
  <img src="cactus.svg" width="160" alt="Cactus Foundation" />
</p>

<h1 align="center">Cactus Foundation</h1>

> **Tough on the outside. Thrives on neglect. Refuses to die.**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Latest release](https://img.shields.io/github/v/release/usersaynoso/cactus-foundation?include_prereleases&label=latest%20release)](https://github.com/usersaynoso/cactus-foundation/releases/latest)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/usersaynoso/cactus-foundation)

The button deploys straight off `main`, which is where every release is cut from. If you would rather start from a particular release, pick its tag on the [releases page](https://github.com/usersaynoso/cactus-foundation/releases) and import that instead. Either way, once you are running, new releases arrive through the admin with one click.

---

## What is it?

Cactus starts life as a website platform: pages, menus, media, a drag-and-drop editor, the usual. Then you switch on modules, and it quietly becomes the place the whole business runs from: the shop, the checkout, the phones, the inbox, the purchase orders, the books and the VAT return, all in one admin, all on your own database.

Most small businesses run on a website, a shop platform, a helpdesk, a phone system, an accounts package and a spreadsheet holding the lot together with hope. Each one charges monthly, keeps its own copy of your customers and disagrees with the others about what happened. Cactus does all of those jobs itself, and because every module shares one set of records, they know about each other. A customer's emails, chats, phone calls, orders and quotes sit in one thread. A purchase order, the delivery it became, the supplier's bill and the VAT box it ends up in are the same record seen from four angles.

It is still deliberately small at the core. Nothing above is switched on until you want it, and a site that only needs five pages and a contact form gets five pages and a contact form. Want a custom design? Use the built-in Appearance editor. Want to debate tabs versus spaces? You've picked the wrong platform for that, but the internet has no shortage of people absolutely gagging to have that conversation.

**The core idea:** ship a solid foundation, extend it with optional bits, and never make sensible defaults somebody else's emergency.

---

## More than a website: one Tuesday on a Cactus site

Take a small bike shop with a Cactus site and most of the modules switched on.

- **06:10** - Somebody asks ChatGPT for a gravel bike in a medium frame under £900. The shop's product feed has already told it exactly which sizes and colours are in stock, at what price.
- **06:14** - They land on the product page, turn the bike round in 3D, pick their frame size and colour, add a rack and mudguards that size themselves to the frame they chose, see a real delivery date rather than "3-5 working days", and pay by bank from their phone. No card fees.
- **06:15** - The order lands in the admin and a notification lands on the owner's phone. The customer gets an invoice PDF laid out in the shop's own design.
- **11:40** - Someone rings about an order while the owner is out on a test ride. The AI phone assistant checks who they are, tells them where it has got to, and writes the call up in the inbox, right beside that customer's last two emails and a live chat from Sunday.
- **14:00** - Stock of a bestseller drops below its reorder level. A draft purchase order to the supplier is waiting. One approval and it is sent.
- **Thursday** - The delivery turns up. It is checked in against the order, the supplier's invoice is matched against what was ordered and what actually arrived, and the bill goes through to the books.
- **Quarter end** - All nine VAT boxes are worked out from those same records and filed with HMRC from the same admin. Nobody typed a figure.

At no point did anybody copy anything from one system into another, because there was only one system.

---

## What it can run

| The job | What does it |
|---|---|
| **The website** | Core: pages, the drag-and-drop builder, design tokens, themes, members, menus and media. Add Gazette for a blog, Boards for a forum, Directory for listings and Search to find the lot. |
| **The shop** | The Shop module: catalogue, basket, checkout, orders, refunds, invoices, proformas, credit notes, customer accounts, discounts, tax, shipping and back-in-stock alerts. Around twenty add-ons build on it. |
| **Selling the bigger stuff** | Quotes, a Space Planner where customers draw their own space to scale, a Modular Configurator, Product Add-ons and a guided Product Discovery flow. |
| **Taking payment** | Stripe and PayPal built into the Shop, Square (with Apple Pay and Google Pay), and pay by bank through GoCardless, Atoa or WorldFirst. |
| **Talking to customers** | Unified Inbox (email, live chat, contact form, calls, texts and WhatsApp in one thread per person), Live Chat, Contact Form and Twilio phone numbers. |
| **Covering when you're not in** | AI Call Answering and the AI Agent for Live Chat: product questions answered, orders checked once the customer has proved who they are, and a name and email taken for anything else. |
| **Buying and stock** | Purchase Orders (approvals, goods in, returns, invoice matching, reorder levels) and Stock Imports from a supplier's stock file. |
| **The books and the tax** | UK Bookkeeping: double-entry accounts, Making Tax Digital VAT returns, profit and loss, balance sheet, fixed assets and a corporation tax computation. |
| **Getting found** | Ultimate SEO (traditional and AI search), Google Shopping, ChatGPT Product Feed, Google Reviews, Reviews for Shop and Social Hub. |
| **Knowing what worked** | Analytics (from first visit to placed order), Google Tag (which adverts earned their keep) and Abandoned Carts. Every one of them waits for a yes on your cookie banner. |
| **AI, where it helps** | The AI module keeps every AI key in one place and adds AI product photographs, suggested replies and a spelling and grammar check on outgoing email. |

---

## Things it does (and why you'd care)

### 🔑 Login with your face (or finger, or a little USB key)

Cactus uses **passkeys** - the modern login method that lets you authenticate with Face ID, a fingerprint scanner, or a hardware security key. No password to forget. No "must contain one uppercase letter, one number, one hieroglyph, and a strong emotional connection to your childhood pet." You register your passkey during setup and that's it - your face is your password.

If a passkey isn't an option on your device, an authenticator app works just as well, and there's a traditional email-and-password fallback if you're sentimental about that sort of thing.

### 🤫 A secret admin door

Your admin panel doesn't live at `/admin` like every other site in the world, which is the first place anyone trying to get in would look. Instead, it lives at a secret path you choose during setup - something like `/lemon-4f8a2c`. Visitors who don't know it get a perfectly ordinary 404, not even a hint that there's anything behind it. No brute-forcing. No automated attacks. Just a door that, from the outside, doesn't appear to exist.

Very British. Very effective.

### 🧱 A proper page builder, drag-and-drop and everything

Every page is built using a visual drag-and-drop editor. You pick from a library of ready-made blocks - headings, text, images, videos, buttons, call-to-action banners, hero sections, cards, accordions, stats, logo strips, and more - and arrange them however you like. Modules add their own blocks too, so a product grid, a review carousel or a contact form goes on a page the same way a heading does. No code. No fighting with a theme. No accidentally demolishing the header because you moved a semicolon.

Blocks snap together on a canvas. What you see is (more or less) what you get.

### 🎨 A fully visual Appearance system

Every visual aspect of the site is configurable through **Appearance**, without touching a single line of code:

- **Header** - design your site navigation exactly how you want it, with your logo, menus, and login button where you put them, using the same drag-and-drop editor.
- **Footer** - copyright notice, links, social icons, whatever tickles your fancy.
- **Design Tokens** - pick your brand colours, fonts, and spacing once; they apply everywhere automatically.
- **Layouts** - define reusable page body structures (full width, boxed, with sidebar) that pages can inherit or override.

No hardcoded design. Every pixel is yours to move about.

### 🧾 Paperwork that looks like yours

Invoices, credit notes, proformas, quotes and purchase orders come out as PDFs in your own colours and typefaces, with a footer you design once and see on every page of every document. Nobody receives an invoice that looks like it was printed by a machine that has never met you.

### 👥 Members (visitor accounts, kept well away from the controls)

Flip one switch and your site gains a proper **members system**: registration, sign-in, public profiles, avatars, and optional members-only areas of the site. Members are completely separate from the admin Users who run the site - a member can never wander into your admin panel, and your admins never appear in the members directory. You choose the registration policy, whether usernames are a thing, and which parts of the site require signing in. With the Twilio module installed, members can even get their sign-in codes by text message.

### 🎚️ Roles and permissions

Not everybody who helps run the site needs the keys to all of it. Make an Editor who can change pages but not settings, a Moderator for the forum, or somebody who looks after the books and nothing else. The Admin role always has full access, and the last admin standing can't be removed, because somebody has to be in charge.

### 🔔 Alerts on your phone

New orders, customer questions and warnings can be pushed straight to your phone or laptop, with no admin tab open. You choose which kinds are worth interrupting you for.

### 💾 Backups you can actually restore

One button downloads a complete copy of your site's database, taken at a single instant so a busy shop's orders and counters all agree with each other. On your own server, backups can also run on a schedule into your own storage. And if a backup can't guarantee it will restore, it refuses to be written at all: a loud failure today beats a quiet one in the middle of an emergency.

### 🔄 One-click updates

Cactus checks for new releases and shows them in **Settings → Updates**, release notes included - written for humans, not robots. One click and your site updates itself; the little bell in the admin sidebar keeps you posted on how it's getting on. No terminal, no `git pull`, no crossing of fingers.

### 🏠 Host it where you like

Cactus runs on **Vercel**, on **Netlify**, or on **a Linux server of your own**. On your own server, every update is built alongside the running site, checked that it starts, and only then handed the visitors, with the last few versions kept for rollback. One server can run several sites, each with its own database. It can also keep ready-made copies of your pages, so a sudden crowd gets served without anything breaking a sweat.

### 🎭 Themes

Beyond the Appearance editor, whole **themes** can be installed through the admin and activated without a redeploy. Developers can build and publish their own - there's a [full authoring guide](wiki/Authoring-a-theme.md) in the wiki.

### 📸 Image storage that won't bankrupt you

Photos and images go into cloud storage of your choice - Backblaze, Amazon S3, Cloudflare R2, Cloudinary, and several others. You can serve them through a **Cloudflare Worker** (a fast, cheap middleman that handles resizing and caching, outside the expensive bits of your hosting) or straight from your own bucket with no Worker at all. Your bank account remains in better shape than anticipated.

Ten media providers are supported. Pick whichever you already have, or whichever looks least threatening.

The media library itself has grown up nicely too: built-in image optimisation (single images or the whole lot in one go), a lightbox with previous/next browsing, shift-click range selection, and infinite scroll - so a few thousand photos won't reduce it to tears.

### 🔐 Security taken seriously

- Login rate limiting, so a bot can't sit there guessing passwords all afternoon
- Passwords checked against a database of known breaches (via Pwned Passwords) at registration - "password123" is politely but firmly refused
- Sessions stored in the database, so suspending a user kicks them out immediately - not "eventually, once their cookie expires"
- Content Security Policy headers on every page
- CSRF protection baked in
- HTTP Strict Transport Security, with preload

It's not flashy. Security rarely is. But it's real, and it works, which is rather the point.

### 📋 GDPR done properly (well, decently)

A cookie banner that means it: nothing that measures visitors - analytics, advertising tags, abandoned basket tracking - runs until the visitor has said yes, and anyone who changes their mind is honoured on the spot. Users can export all their data in one click, delete their account with a sensible confirmation step, and the footer links to your privacy policy and terms of service once you've set those up. The last admin standing cannot delete their own account - the software physically prevents it.

### 🧭 A setup wizard you'll actually finish

Three steps. No YAML files. No config arrays with twenty-seven nested keys. Connect your hosting, connect a database, then create your account and pick your secret admin path. The dashboard then shows you a friendly checklist of optional features you haven't configured yet, with explanations that don't assume you know what an API key is.

---

## Modules

Everything beyond the core is a **module** you add only when you actually want it. Modules install from a GitHub address, set up their own database tables during the next build, and appear in the admin as though they were always there. They're properly isolated so one module can't accidentally break another, and modules that know about each other light up extra features when both are installed (the Unified Inbox shows a customer's orders, for instance, but only if the Shop is there). The core has no idea any of them exist and isn't bothered.

Each module's name links to its code; **guide** links to its page in the wiki.

### The shop

- **[Shop](https://github.com/cactus-foundation-modules/shop)** ([guide](wiki/Shop.md)) - a full e-commerce foundation run from your own admin: products, categories, collections, basket, checkout, Stripe and PayPal, orders, refunds, invoices, proformas, credit notes, customer accounts, discounts, tax, shipping and back-in-stock alerts. No third-party shop platform required.
- **[Shop Variations](https://github.com/cactus-foundation-modules/shop-variations)** ([guide](wiki/Shop-variations.md)) - size and colour options, each with its own price, stock, SKU and photo, plus personalisation such as engraving text, gift messages, dates and artwork uploads.
- **[Product Attributes for Shop](https://github.com/cactus-foundation-modules/product-attributes-for-shop)** ([guide](wiki/Product-attributes.md)) - lets shoppers narrow the catalogue by the things they care about (material, colour, finish) and builds the Specification tab on each product page.
- **[Filters for Shop](https://github.com/cactus-foundation-modules/filters-for-shop)** ([guide](wiki/Shop-filters.md)) - one filter like Blue stands for every blue-ish option you sell, product cards show the matching variation's own photo, and any filtered view can become a page of its own with its own address and title. Requires Shop Variations.
- **[Product Discovery Tool](https://github.com/cactus-foundation-modules/product-discovery-tool)** ([guide](wiki/Product-Discovery.md)) - a guided buying flow for shoppers who don't know the jargon: they pick what they're after, then what matters to them, and every option explains itself and compares itself with its neighbours. Requires Filters for Shop.
- **[Product 3D Views for Shop](https://github.com/cactus-foundation-modules/product-3d-views-for-shop)** ([guide](wiki/Product-3D-views.md)) - a slowly turning 3D model in the product gallery that shoppers can turn, pan and zoom, attached to a product or to each variation.
- **[Product Downloads for Shop](https://github.com/cactus-foundation-modules/product-downloads-for-shop)** ([guide](wiki/Product-downloads.md)) - manuals, spec sheets and care cards under a Downloads tab on the product page.
- **[Product Add-ons for Shop](https://github.com/cactus-foundation-modules/product-addons-for-shop)** ([guide](wiki/Product-Add-ons.md)) - offer other products as add-ons on a product's page, sized and coloured to match what the shopper chose, landing in the basket as one tidy group. Requires Shop Variations.
- **[Reviews for Shop](https://github.com/cactus-foundation-modules/reviews-for-shop)** ([guide](wiki/Reviews.md)) - star ratings and reviews on product pages, moderated by you, with replies, verified-buyer badges and optional emails inviting past customers to leave one.
- **[Advanced Shipping for Shop](https://github.com/cactus-foundation-modules/advanced-shipping-for-shop)** ([guide](wiki/Advanced-Shipping.md)) - a real delivery date on every product and basket line, worked out from the supplier, a daily cut-off and working days only, plus paid delivery services picked per item. Requires Product Attributes.
- **[Address Lookup for Shop](https://github.com/cactus-foundation-modules/address-lookup-for-shop)** ([guide](wiki/Address-Lookup.md)) - shoppers type the first line of their address and pick it from a list, via Ideal Postcodes or Google.
- **[Abandoned Carts for Shop](https://github.com/cactus-foundation-modules/abandoned-carts-for-shop)** ([guide](wiki/Abandoned-Carts.md)) - the baskets nobody finished, with whatever the shopper had typed before they left, and optional reminder emails. Records nothing without cookie consent.

### Selling the bigger stuff

- **[Quote for Shop](https://github.com/cactus-foundation-modules/quote-for-shop)** ([guide](wiki/Quotes.md)) - turn the whole shop into "Add to quote", or let shoppers park a basket as a quote, fetch it back with a short code and download it as a PDF you designed. You price, send and convert accepted quotes into orders.
- **[Space Planner for Shop](https://github.com/cactus-foundation-modules/space-planner-for-shop)** ([guide](wiki/Space-planner.md)) - customers draw their own space to scale, place your products in it in 2D and 3D, and leave with a floor plan, a priced list, a basket or a quote request. Requires Shop Variations, Product 3D Views and Quote.
- **[Modular Configurator for Shop](https://github.com/cactus-foundation-modules/modular-configurator-for-shop)** ([guide](wiki/Modular-Configurator.md)) - for anything built from units that join end to end and turn corners: shoppers assemble a layout in 3D, units only join the way they physically can, and the whole arrangement is bought in one go. Requires Shop Variations and Product 3D Views.

### Taking payment

- **[Square Payments for Shop](https://github.com/cactus-foundation-modules/square-payment-for-shop)** - card payments in Square's own fields on your checkout, with Apple Pay and Google Pay, or on Square's hosted page. Card details never touch your site.
- **[GoCardless Instant Bank Pay for Shop](https://github.com/cactus-foundation-modules/gocardless-instant-bank-pay-for-shop)** - pay by bank: the shopper approves a one-off payment in their banking app, with refunds and automatic confirmation.
- **[Pay With Atoa for Shop](https://github.com/cactus-foundation-modules/pay-with-atoa-for-shop)** ([guide](wiki/Pay-With-Atoa.md)) - pay by bank through Atoa, no card and no card fees, confirmed automatically.
- **[Pay via WorldFirst for Shop](https://github.com/cactus-foundation-modules/pay-via-worldfirst-for-shop)** ([guide](wiki/Pay-Via-WorldFirst.md)) - shoppers pay on WorldFirst's own page and the order confirms itself when the money is in.

### Getting the catalogue out there

- **[Google Shopping for Shop](https://github.com/cactus-foundation-modules/google-shopping-for-shop)** ([guide](wiki/Google-Shopping.md)) - a Merchant Center feed in which every variation is its own listing, plus a review feed so your star ratings show on Google, and Google's own seller survey after checkout. Requires Shop Variations.
- **[ChatGPT Product Feed for Shop](https://github.com/cactus-foundation-modules/ChatGPT-Product-Feed-for-Shop)** ([guide](wiki/ChatGPT-Product-Feed.md)) - puts your catalogue in front of ChatGPT, every variation its own product, built fresh each time it is collected. Requires Shop Variations.
- **[Google Sheet Products for Shop](https://github.com/cactus-foundation-modules/google-sheet-products-for-shop)** ([guide](wiki/Google-Sheet-Products.md)) - mirror the catalogue into a Google Sheet, bulk-edit it, and pull the changes back after a preview shows exactly what will happen. Requires Shop Variations.
- **[Stock Imports for Shop](https://github.com/cactus-foundation-modules/stock-import-for-shop)** ([guide](wiki/Stock-Imports.md)) - point it at a supplier's stock file and your stock counts keep themselves up to date on a schedule you set.

### Talking to customers

- **[Unified Inbox](https://github.com/cactus-foundation-modules/unified-inbox)** ([guide](wiki/Unified-Inbox.md)) - every conversation with every customer and supplier in one place: email, live chat, contact form, calls, texts and WhatsApp, with their orders, quotes, purchase orders and bills beside them. A proper email client on its own. Not a CRM, and staying that way.
- **[Live Chat](https://github.com/cactus-foundation-modules/live-chat)** ([guide](wiki/Chat.md)) - a quick chat bubble that needs no chat company: conversations in your own database, files both ways, browser notifications for visitors and an emailed transcript when they're done.
- **[Contact Form](https://github.com/cactus-foundation-modules/contact-form)** ([guide](wiki/Contact-form.md)) - a contact form for any page, with an admin inbox and reply composer.
- **[Contact Form Reply Catcher](https://github.com/cactus-foundation-modules/reply-catcher)** ([guide](wiki/Reply-catcher.md)) - threads real mailbox replies back into the Contact Form inbox. Requires Contact Form.
- **[Twilio](https://github.com/cactus-foundation-modules/twilio)** ([guide](wiki/Twilio.md)) - call forwarding with voicemail and opening hours, call and message logs, recordings, click-to-dial, WhatsApp messaging, and sign-in codes by text.
- **[Social Hub](https://github.com/cactus-foundation-modules/social-hub)** ([guide](wiki/Social-Hub.md)) - your Facebook and LinkedIn pages in one place: what you've posted, and new posts written, scheduled and published from the admin.

### Covering when you're not in

- **[AI Call Answering](https://github.com/cactus-foundation-modules/AI-Call-Answering)** ([guide](wiki/AI-Call-Answering.md)) - a voice assistant for your Twilio numbers, speaking with ElevenLabs or OpenAI voices: it answers product questions, suggests products, checks orders once the caller has proved who they are, and writes every call up in the inbox. Requires AI, Twilio, Shop and Unified Inbox.
- **[AI Agent for Live Chat](https://github.com/cactus-foundation-modules/AI-Agent-for-Live-Chat)** ([guide](wiki/AI-Agent-for-Live-Chat.md)) - a digital assistant on your Live Chat, first or only when nobody's in: it shows products with Add to basket buttons, reads the photos visitors send, checks orders, raises returns, and hands over to a colleague when it should. Requires AI, Live Chat, Shop and Unified Inbox.

### Buying, money and tax

- **[Purchase Orders](https://github.com/cactus-foundation-modules/purchase-orders)** ([guide](wiki/Purchase-Orders.md)) - suppliers and their terms, purchase orders with approvals, goods checked in, returns, and supplier invoices matched against what was ordered and what arrived before anybody pays. Reorder levels raise drafts for you. Better still with the Shop and UK Bookkeeping.
- **[UK Bookkeeping](https://github.com/cactus-foundation-modules/uk-bookkeeping)** ([guide](wiki/UK-Bookkeeping.md)) - one proper set of double-entry books on your own site: income and expenses with receipts attached, Making Tax Digital VAT returns filed straight to HMRC, bank statements reconciled, fixed assets and their allowances, profit and loss, balance sheet, year end and a corporation tax computation with every box number.

### Getting found and knowing what worked

- **[Ultimate SEO](https://github.com/cactus-foundation-modules/ultimate-seo)** ([guide](wiki/Ultimate-SEO.md)) - site-wide scoring, page analysis with one-click fixes, crawl audits, sitemap and robots controls, structured data, and the AI half: llms.txt, a plain-text twin of every page, AI crawler controls and a read-only catalogue search for AI agents.
- **[Search](https://github.com/cactus-foundation-modules/search)** ([guide](wiki/Search.md)) - one search box for pages, products, articles, directory entries, forum threads and members, with live results and a record of what people searched for and didn't find.
- **[Analytics](https://github.com/cactus-foundation-modules/Analytics)** ([guide](wiki/Analytics.md)) - who visits and where they came from, every utm tag included, and with the Shop, which visits became orders. Counted on your own site, behind your cookie banner.
- **[Google Tag](https://github.com/cactus-foundation-modules/google-tag)** ([guide](wiki/Google-Tag.md)) - tells Google Analytics and Google Ads what visitors did and what each order was worth, so you can see which adverts pay for themselves. Only for visitors who said yes.
- **[Google Reviews](https://github.com/cactus-foundation-modules/Google-Reviews)** ([guide](wiki/Google-Reviews.md)) - your Google reviews on your own site, refreshed daily, shown as a carousel, grid, ticker, wall of quotes or rating badge.

### Publishing and community

- **[Gazette](https://github.com/cactus-foundation-modules/gazette)** ([guide](wiki/Gazette.md)) - a writing-first blog with tags, series, comments, reactions, RSS and an importer for WordPress, Medium and Substack.
- **[Boards](https://github.com/cactus-foundation-modules/boards)** ([guide](wiki/Boards.md)) - a discussion forum with polls, moderation, email digests and a phpBB/Discourse importer.
- **[Directory](https://github.com/cactus-foundation-modules/directory)** ([guide](wiki/Directory.md)) - map-based listings with categories, featured entries and a public directory page.

### AI

- **[AI](https://github.com/cactus-foundation-modules/AI)** ([guide](wiki/AI.md)) - the one home for every AI key your site uses (Google, OpenAI, Anthropic and ElevenLabs), which every other module borrows. Adds AI product photographs made from the ones you already have, a Suggest reply button on every reply box, and a spelling and grammar check before an email is sent. Nothing reaches your media library, a product or a customer until you choose it.

Anyone can write a module, and any module can be installed by pasting its GitHub address, whether or not it lives in the directory above. See [Authoring a module](wiki/Authoring-a-module.md).

---

## Getting started

### What you'll need

- Somewhere to host it: a [Vercel](https://vercel.com) account (the Hobby plan is fine), a [Netlify](https://www.netlify.com) account, or a Linux server of your own
- Node.js 22 or later on your computer (for local development)
- A database - either a free [Neon](https://neon.tech) account (Cactus can create one for you during setup) or a PostgreSQL connection string you already have
- `npm` - not yarn, not pnpm. Just npm. The repo is quite firm about this.

### Step 1: Get the code onto your host

```bash
git clone https://github.com/usersaynoso/cactus-foundation.git my-site
cd my-site
```

**On Vercel**, import the project into your dashboard and, before deploying, add these environment variables in the project settings:

| Variable | How to get it |
|----------|---------------|
| `SESSION_SECRET` | Run `openssl rand -base64 32` in your terminal - it produces a long random string |
| `SITE_URL` | Your domain, e.g. `https://example.com` |
| `NEXT_PUBLIC_SITE_URL` | Same as above |
| `VERCEL_API_TOKEN` | Vercel dashboard → Account Settings → Tokens |
| `VERCEL_PROJECT_ID` | Vercel dashboard → your project → Settings → General |

**Highly recommended - lets Cactus create your database for you:**

| Variable | What it does |
|----------|--------------|
| `NEON_API_KEY` | Cactus provisions a free PostgreSQL database automatically. Get one at [console.neon.tech](https://console.neon.tech) → Account Settings → API keys. |

**On Netlify**, import the repository as a new site and deploy. The setup wizard asks for a Netlify access token and writes every setting for you.

**On your own server**, follow [First deploy to your own server](wiki/Getting-started.md#first-deploy-to-your-own-server) in the wiki, which goes from a fresh Ubuntu box to a running site.

### Step 2: Deploy and run the setup wizard

Deploy, visit your site's address, and you'll be sent to the setup wizard:

1. **Connect your hosting** - checks everything's wired up and lets you choose your domain. If there's no database yet, you can have one created automatically or paste in a connection string you already have.
2. **Database** - connects your database and sets it up.
3. **Account and configure** - your username and email, then a passkey (or an authenticator app if you prefer), your secret admin path, your site's name and its timezone. The wizard suggests an admin path like `lemon-4f8a2c`. Keep it. Don't share it.

You're in.

### Step 3: Go live when you're ready

The site starts in coming-soon mode. Add content, set up optional features at your leisure, and when you're happy, flip the status to **Live** in Settings → Site Status.

---

## Optional features (disabled until you configure them)

The admin dashboard shows a checklist of unconfigured features with friendly explanations. Nothing is mandatory beyond the basics. Add things when you need them.

### Email (enables password login, account recovery, email verification)
Provide either:
- **Brevo**: add `BREVO_API_KEY`
- **SMTP**: add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`

### Image uploads (enables the media library)
Choose a provider in Settings → General → Media and add the corresponding credentials. Supported options include Backblaze B2, Cloudflare R2, AWS S3, DigitalOcean Spaces, Wasabi, MinIO, Vercel Blob, Supabase Storage, Cloudinary, and ImageKit. Most of them can either be served straight from the bucket or through a Cloudflare Worker from `workers/media-worker/` - full instructions are in the [Configuration reference](wiki/Configuration-reference.md).

### Module installs (enables installing extensions)
Create a GitHub personal access token with `repo` scope, then add `GITHUB_API_TOKEN` and `GITHUB_REPO` (format: `owner/repo`, pointing at your Cactus fork).

### Bot protection on public forms
Create a [Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/) site, then add `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.

---

## Local development

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run db:migrate            # set up the database schema
npm run dev                   # start the dev server
```

The app runs at `http://localhost:3000`. Passkeys work on localhost - Cactus handles the technical side of that automatically, so you don't have to. See [Running locally](wiki/Running-locally.md) for what behaves differently on your own machine.

---

## How it's put together (the 30-second version)

```
/
├── app/                    The pages and behind-the-scenes endpoints
│   ├── cactus-admin/       Admin panel (only reachable via your secret path)
│   ├── setup/              Setup wizard (disappears once you've finished it)
│   ├── cactus-status/      Coming-soon and maintenance pages
│   └── (public)/           Your actual website, as the world sees it
│
├── lib/                    The engine room - auth, media, config, permissions, page builder
├── modules/                Installed modules, fetched at build time
├── workers/media-worker/   Cloudflare Worker - serves your images cheaply
├── scripts/                Build-time utilities (migrations runner, etc.)
├── prisma/                 Database schema - the canonical source of truth
└── wiki/                   Full documentation, in plain English
```

---

## Documentation

Everything in more depth is in the `/wiki` folder:

**Getting going**
- **[Home](wiki/Home.md)** - overview and philosophy
- **[Getting started](wiki/Getting-started.md)** - the full setup process on Vercel, Netlify or your own server
- **[Running locally](wiki/Running-locally.md)** - developing on your own machine

**Day-to-day**
- **[Managing pages](wiki/Managing-pages.md)** - the page builder and everything on it
- **[Managing media](wiki/Managing-media.md)** - the media library, providers, and optimisation
- **[Managing users](wiki/Managing-users.md)** - admin users, roles, and permissions
- **[Members](wiki/Members.md)** - visitor accounts, profiles, and members-only areas
- **[Appearance and design](wiki/Appearance-and-design.md)** - header, footer, design tokens, layouts, document footers
- **[Modules](wiki/Modules.md)** - installing, updating, and removing modules

**Module guides** - each module in the [Modules](#modules) list above links to its own guide.

**For the curious and the technical**
- **[Architecture overview](wiki/Architecture-overview.md)** - how everything fits together
- **[Configuration reference](wiki/Configuration-reference.md)** - every setting and what it does
- **[Authoring a module](wiki/Authoring-a-module.md)** - build and publish your own extension
- **[Authoring a theme](wiki/Authoring-a-theme.md)** - build and ship a theme
- **[Self-hosting and operations](wiki/Self-hosting-and-operations.md)** - backups, recovery, and "oh no" procedures

---

## One important rule about databases

Cactus has exactly one rule it will not bend on: **database schema changes run only while the site is being built, never from the running app.**

Whichever host you use, the build applies any pending changes before the new version of the site exists, and the build either succeeds or fails cleanly. No "apply schema on startup." No "run a migration via an API endpoint." This isn't laziness - it's the design. A migration that fires from a live server and goes wrong is the sort of thing that ruins evenings, weekends, and your faith in computers generally. Running it only at build time means you always know where you stand.

If you're building a module: write `.sql` files, put them in `migrations/`, and the build runner handles the rest. The wiki explains the convention.

---

## Frequently asked questions (nobody has asked these yet but they will)

**Q: Can I run this without Vercel?**
A: Yes. Netlify works, and so does a Linux server of your own, which can run several Cactus sites side by side and roll any of them back if an update misbehaves. The [Getting started](wiki/Getting-started.md) guide covers all three, including what differs on each.

**Q: Is it really a replacement for my shop platform, helpdesk and accounts package?**
A: For a lot of small businesses, yes - that's rather the point of the modules. It is not trying to be everything to everyone: there's no CRM and no payroll, and UK Bookkeeping is, as the name suggests, for UK businesses. Switch on the parts that fit, and keep using whatever you're happy with for the rest.

**Q: Why can't I use pnpm?**
A: Because the repo uses `package-lock.json` and enforces npm. Using a different package manager in the same project is how you end up with subtle version drift and an afternoon debugging something that should have been perfectly obvious. It's not personal. It's just tidy.

**Q: What if I lose my passkey AND can't get into my email?**
A: There's a procedure in [Self-hosting and operations](wiki/Self-hosting-and-operations.md) under "Completely locked out." It involves a database connection and isn't fun, but it exists. This is a persuasive argument for registering a second passkey, or an authenticator app, while you still can.

**Q: Is this production-ready?**
A: It already runs a real shop taking real orders. The security model is real, the architecture is solid, and it's been built with care. It is, however, made by humans who drink too much tea and occasionally miss edge cases. Keep backups. Read the operations guide. Let us know when something's not right.

**Q: Why "Cactus"?**
A: Low-maintenance. Sharp edges where they matter. Surprisingly resilient. And it thrives in hostile environments, which describes most of the internet. The metaphor does most of the work.

---

## Contributing

Contributions welcome. The sensible starting points:

1. Open an issue before writing a large feature - not gatekeeping, just avoiding duplicate effort.
2. Modules are the encouraged extension points. New core features need a good reason.
3. Follow the same code discipline as the rest of the project: type-check, verify your changes actually work, commit clearly.

---

## Licence

MIT. Take it, use it, build things with it, charge money for those things if you like. A mention is appreciated but not required.

---

*Built in Britain, with stubbornness, strong opinions about TypeScript strict mode, and the quiet conviction that software should do what it says on the tin.*
