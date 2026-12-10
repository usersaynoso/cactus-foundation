# Shop Filters

The **Filters for Shop** module (`filters-for-shop`) puts a proper filter panel on your
shop's category, collection, tag and supplier pages, designed for catalogues where the
interesting differences - colour, finish, width - live on a product's *options* rather
than on the product itself.

> **Where it lives now.** Filters used to have a sidebar link of its own. It is now a **Filters** tab on **Shop → Catalogue**. Old links still work.

Requires the [Shop](Shop) and [Shop Variations](Shop-variations) modules. If
[Product Attributes](Product-attributes) is installed too, filters can also match
spec values - and price-band groups need neither.

> **For shoppers who do not know what to tick.** A filter panel assumes somebody already
> knows what they want. [Product Discovery](Product-Discovery) is a guided flow over this
> same vocabulary - the same groups, the same filters, the same matching - that walks
> them through it instead, explaining every option on the way. Nothing is set up twice.

## The idea

Your products don't share one tidy "Blue". One chair's upholstery is *Stevia Blue*,
another's is *Sky Blue*, a stool just says *Blue*. Shoppers don't care - they want the
blue ones.

So this module separates the two:

- A **filter group** is a heading on the panel: Colour, Finish, Width.
- A **filter** is one tick under it: Blue, Oak, 160cm.
- Each filter **stands for any number of real option values**, picked from a searchable
  catalogue of every option value in your shop. Tick Blue, Stevia Blue, Sky Blue and
  Powder Blue once, and "Blue" covers them on every product - including products you
  import next month, with no further wiring.
- The same picker also offers **spec values** (shown as "Spec: ..." sections) when the
  Product Attributes module is installed - so a filter like "24-hour use" or "Wave"
  can match a product's specifications, read from the product or any of its variations.
- A group can instead be a set of **price bands** (Under £100, £100 - £250, ...). Each
  band has a from and an up-to figure (either end can be left open) and matches against
  the price the product card actually shows - the "From £..." figure where there is one.
  Price bands work for products with no variations at all.
- A price group can show as a **range slider** instead of a tick per band: set its
  "How shoppers pick" to *Range slider*. Shoppers get two handles on one track with
  a Min and a Max box underneath for typing a figure. The slider's ends come from the
  cheapest and dearest products on that page (rounded to a sensible step), both ends
  are inclusive, and it compares against the same printed price as the bands. The
  chosen range rides on the address as `?price=100-500` (`100-` and `-500` for an open
  end) and shows as a removable chip. The group's bands stay useful: a filter
  collection page built on "Under £200" opens the slider on that band.
- With a delivery-timing module installed (Advanced Shipping), the picker also offers
  two **delivery** sections:
  - **Delivery service** - every service label the shop offers ("Flat-Pack",
    "Made To Order Flat-Pack", "Pre-Assembled", "Installation", ...). One filter can
    stand for several, so "Flat-pack" can tick both flat-pack services and leave the
    express ones out entirely.
  - **Delivery lead time** - the working-day counts the services actually take
    (dispatch lead plus the service's courier days, after any minimum lead). A
    lead-time filter means "can arrive *within* this many working days": ticking
    "6 working days" keeps the desk that can come in three.

    On the storefront a lead-time filter shows as a **date** rather than a count,
    and says only as much as it needs to: "By Friday" within the next six days,
    "By Friday the 27th" later the same month, and "By Tuesday the 7th of Dec"
    for another month (short month names; the year is added when that changes too). The date is
    counted the way the delivery estimate counts it - an order before the cut-off on
    a working day clears that day, otherwise the next one - skipping weekends (or
    whatever days the shop does not ship), bank holidays and the shop's own closures
    from the Holidays tab. It is worked out in the shopper's browser off a calendar
    the page carries, so a page served from a cache still shows today's date, and an
    open page moves on by itself once the cut-off passes. The admin keeps the
    "Within N working days" name, and the storefront falls back to it wherever no
    calendar is available.

  Delivery filters are checked per variation, like colour and fabric. On its own a
  delivery tick asks whether any variation of the listing can do it; beside another
  tick it has to be the SAME variation - pick Yellow and the lead-time counts only
  count the yellow chairs, so a chair that comes in three days in black but sixteen
  in yellow no longer turns up under "Yellow" and "Within 3 working days".
  The answers are read for the whole catalogue at once and held for ten minutes, so a
  change to the delivery settings takes up to ten minutes to reach the filters.
- The panel also offers a **Category** section automatically, and it leads the panel.
  On a category page its ticks are that page's own sub-categories, so a shopper can
  narrow a parent category's rolled-up grid to one branch without leaving the page. On
  a page that is not a category - a tag page, a collection, a supplier, or a filter page
  built over the whole catalogue - the ticks are your top-level categories instead
  (Office Desks, Office Tables, Office Seating), which is the widest cut a shopper can
  make on a shelf that spans the lot. No setup involved either way - it reads the
  category tree, counts like any other group, and only offers categories that actually
  have products in the grid. It can be switched off per page with the block's
  "Category filter" setting.

## What shoppers get

- A filter panel (down the left or across the top) with colour swatches, picture
  swatches, tick lists or dropdowns per group - your choice.
- **Live counts** next to each filter, recalculated as they tick (a tick never counts
  against its own siblings, so options don't vanish while you're choosing between them).
- **Dead-end groups step aside.** A group where every option would come to nought
  under what is already ticked - Shape and Leg type once a shopper has picked Office
  Chairs - disappears from the panel, and comes back the moment another tick gives
  any of its options a product again. A group with something ticked in it always
  stays, so a tick can always be taken off.
- Ticks within a group widen the results (Blue *or* Green); ticks across groups narrow
  them (Blue *and* Oak), and where both ticks describe a variation, **the same
  variation has to answer both**. Red and Leather asks for a red leather chair, not a
  chair sold in red fabric and, separately, in black leather.
- A **Selected** summary at the very top of the filter panel, above every group: one
  removable chip per tick, each naming the group it came from ("Seat colour Black"),
  so a shopper can see and undo what they have chosen without scrolling or opening a
  single group. On phones and tablets it heads the filter sheet, and the chips above
  the grid take over while the sheet is shut.
- Active-filter chips, one-click clear, a "Showing 12 of 48" line, a tidy empty state,
  and a count badge on each group heading showing how many of its filters are ticked.
- A **Sort by** dropdown above the grid, on the same row as the "Showing" line:
  Recommended (your own order, the one the page arrived in), Best selling, Price low to
  high, Price high to low, Name A to Z, Name Z to A, Newest first and Oldest first.
  Best selling uses the shop's own popularity figure - see
  [Best selling](Shop#best-selling) - and puts products nothing has ranked at the end
  rather than pretending they sold badly. It sorts on the
  very figure printed on the card - the "From £..." price where there is one - so the
  order can never disagree with the numbers a shopper is reading, and products with no
  price at all go to the end whichever way round it is. Names sort the way people read
  them, so "800mm Bench" comes before "1200mm Bench" rather than after it. Sorting and
  filtering work together, in any order, and the chosen sort joins the ticks in the page
  address so a sorted, filtered view can be shared. Switch it off per page with the
  block's "Sort by dropdown" setting.
- Grids **open on Best selling** unless you say otherwise: the block's "Products start
  sorted by" setting picks any of the orders above, and the page arrives already in it
  rather than shuffling itself once it has loaded. Pick "Recommended" there to go back
  to your own order. Pages built before this setting existed open on Best selling too,
  which is what most shops wanted from their category pages in the first place.
- A group that would offer fewer than two choices on a page doesn't appear at all -
  a heading with a single tick under it ("Height adjustable: Yes" on a page of
  sit-stand desks) is not a choice. The automatic Category section follows the same
  rule.
- A long tick list folds after its first eight entries behind a "Show all" link
  (anything ticked stays visible above the fold).
- On desktop the panel is **sticky**: it rides along as the shopper scrolls the grid,
  scrolling within itself if it is taller than the window. Themes can adjust the top
  offset with the `--flt-sticky-top` CSS variable (default 7rem).
- On phones and tablets the panel becomes a proper **filter sheet**: a floating
  "Filter" button (with a badge counting active filters) stays reachable however far
  the grid is scrolled, and opens a sheet that slides up from the bottom on phones or
  in from the right on tablets. The sheet keeps the page from scrolling behind it,
  closes on the dimmed backdrop, the × or the Escape key, and finishes with a
  **"Show N products"** button - the count updates live as filters are ticked - which
  drops the shopper back at the top of the results. Reduced-motion settings are
  respected.
- **Sharing the bottom of a phone screen.** A live chat bubble parks itself in a
  bottom corner and sits above more or less everything, which used to include the
  filter controls: it covered most of the "Show N products" button, and all but a
  sliver of the "Filter" button behind it. The open sheet now sits above the chat
  bubble, as a panel demanding an answer should, and on phones the closed "Filter"
  button has moved from the middle of the bottom edge to the left of it, well clear
  of the corner - and nicely under a thumb while it is there. On tablets there is
  room for both, so it stays in the middle. If you also use Quotes, a quote opened
  from behind the sheet still comes up on top: the pecking order is quote, then
  filter sheet, then chat.
- The selection is mirrored into the page address, so a filtered view can be shared,
  bookmarked, or returned to with the back button.
- **The cards dress for the occasion.** With Blue ticked, a product that comes in blue
  shows the blue variation's own picture - and clicking through opens the product with
  blue already chosen, ready for the shopper to pick the rest. Only what was actually
  ticked is answered for them: tick a finish and the finish is chosen, while the colour,
  the arms and everything else are still theirs to decide. (Both behaviours can be
  switched off in settings.)
- On cards with the little photo arrows, the filter and the arrows cooperate: tick two
  colours and the arrows flick between exactly those two colours' pictures, and hovering
  the card no longer snaps back to an unfiltered photo - the chosen colour stays put.

## Setting it up

1. **Admin > Shop > Catalogue > Filters.** Each group has a **Show counts** tick beside
   its "how shoppers pick" choice. Untick it to drop the product counts from that one
   group (handy for delivery groups, where "Within 6 working days (183)" reads oddly);
   the grid block's own "Show counts" setting still switches them off everywhere.
   Add a group (Colour), choose whether it filters by
   product values or price bands, pick how shoppers choose from it (colour swatches,
   say), then add a filter (Blue). Filters in a price-band group get from/up-to boxes
   instead of a value picker; the up-to figure is exclusive, so neighbouring bands
   never both claim a product sat exactly on the boundary.
2. The value picker opens with the filter's name as a ready-made search - "blue" surfaces
   Stevia Blue, Sky Blue, Powder Blue and friends across every option, each with a count
   of the products carrying it. Tick the ones Blue should stand for and save.
3. A colour filter with no swatch borrows one from its ticked values automatically; you
   can set your own hex colour (or a picture, for picture-swatch groups) on the filter row.
4. **Page builder:** open a category or collection page's layout and drop on the
   **Shop: Filters & Product Grid** block. Pick columns, filter position, whether counts
   show, whether the Sort by dropdown appears and which order the grid starts in. On a Category, Collection or Tag
   layout you can leave the slug boxes empty - the page fills in whichever category,
   collection or tag the shopper is looking at, so one layout serves the lot. Set a slug
   by hand only when you are dropping the block somewhere else, such as a landing page
   that should always show one particular range.

## Smaller copies of picture swatches

A filter that shows a picture rather than a flat colour usually borrows that picture
from a product, where it is kept big on purpose - the [3D views](Product-3D-views) paint
the actual file onto a model, and a shrunken one would look like porridge. In the filter
panel the same picture is drawn as a dot about the size of a full stop. On a real
catalogue that worked out at four megabytes of fabric photography to paint ten circles,
which is not a good trade for anybody.

The filters screen has a **Make copies** button under "Smaller copies for the shop".
Press it once and every picture filter gets small copies made for the filter bar to use
instead; press it again whenever you like, since anything already sorted is passed over.
Pictures you pick from now on get their copies straight away, so this is only ever
catching up with the past.

Nothing changes about how you choose a picture, and nothing changes about how the filter
looks - it is the same photograph, just not the enormous version of it. A filter whose
picture cannot be shrunk (one hosted outside your media library, say) keeps drawing what
it always drew.

## Filter collections - a page of its own for a filtered view

Shoppers search for "green office chairs", not for "office chairs, then colour, then
green". A **filter collection** turns any filtered view into a page in its own right:
the same products, the same panel, the filters you pick already ticked, at its own
address with its own page title, description and intro.

`/green-office-chairs` shows what `/shop/categories/office-chairs?colour=green` shows,
but it is a page - so it can be linked to, shared, put in a menu, and found.

**Admin > Shop > Catalogue > Filter Collections.**

1. **Add a page.** Give it a name ("Green Office Chairs") and say what it starts from -
   a category, a collection, a tag, or the whole shop. The address is made from the
   name; you can change it, and an address already spoken for by a page or a product
   quietly gets a number on the end rather than saving a page nobody can reach.
2. **Tick what arrives ticked.** Every filter you have set up is offered, grouped as it
   is on the panel. Tick Colour: Green and that is the page.
3. **Write it up.** A short description sits under the heading. **Design the intro**
   opens the full-screen page builder for the longer piece - the same builder your
   product and category descriptions use.
4. **Fill in the search bits.** Page title and description for search results, a
   sharing picture, and a tick to keep the page out of search engines entirely if it is
   only there to be linked to from a campaign.
5. **Publish.** Until you do, only staff can see it, and it says so across the top.

Published pages are added to your sitemap automatically, at their own address, unless
they are marked as hidden from search.

**Listing them all in one place.** Shop's **Collection Browser** block - the one behind
an "all our collections" page - grows an **Include Filter collections** switch once this
add-on is installed. Turn it on and your published filter collections appear on that
page beside the shop's own collections, using the same tiles: name, short description
and sharing picture, each linking to its own address. Drafts are left off, since a
shopper following that link would only find a page they are not allowed to see. The
tiles carry no product count, because working one out means running the whole filtered
query for every page on the list, and that is a slow page for the sake of a number.

**Nothing is locked.** The panel is the ordinary panel: a shopper who lands on Green
Office Chairs and unticks green sees every office chair, exactly as they would have on
the category page. That is deliberate - a filter page is a good starting point, not a
cul-de-sac.

**The filters stay one set.** A collection only names a starting selection. Add a new
colour to the Colour group next month and every page built on Colour picks it up with
no revisiting.

**The category page points at it.** A shopper on Office Chairs who ticks Black is looking
at exactly what Black Office Chairs shows. Search engines are told so: that filtered
category page names the collection as its main page, so the two are not treated as
rival copies of one list. It has to be an exact match - Black plus a price band, or Grey
when the collection is Grey Fabric, is a different list and the category page carries on
as before. Only published collections built on that category count; drafts and pages
you have hidden from search engines never do. The page number, sort order and tracking
tags in an address make no difference to the match. A collection page keeps naming
itself whatever is ticked on it.

### How the pages look

All filter collection pages share one design, so you build forty of them without
designing forty layouts.

Out of the box they arrive plain but working: breadcrumb, heading, your intro, the
filter panel and grid. To dress them up, go to **Design > Layouts**, add a layout of
type **Filters > Filter collection page**, and build the arrangement you want from
three blocks:

- **Filter Page: Heading** - the page's name, its short description and the trail back
  to where its products come from.
- **Filter Page: Intro** - whatever that page's own designed intro says. Pages with
  nothing written yet simply leave no gap.
- **Shop: Filters & Product Grid** - the usual grid. It needs no settings here: the
  page tells it which products to start from and which filters to tick.
- **Filter Page: FAQs** - the questions that page answers. Drop it under the grid.

Publish it and every filter collection wears it, present and future.

### Questions on a filter page

Each filter collection can answer questions of its own, written in the box at the foot
of its panel on the **Filter collections** screen. They appear on that page through the
**Filter Page: FAQs** piece above - no piece in your layout, nothing shown.

It works exactly as the rest of the shop's FAQs do, because it is the same machinery:
the same accordion, the same wording, and the same hidden details search engines and AI
assistants read. See [Frequently asked questions](Shop#frequently-asked-questions) in
the Shop guide for the whole arrangement.

Two choices on the piece. **Questions to show** is either this page's own questions (the
default) or those followed by your shop-wide ones - the default keeps the shop's standard
delivery and returns answers off a page whose products already carry them. And there is a
tick on the page itself, *also show the shop's own questions*, for a page where the
standard answers would be wrong. **Columns on desktop** lists them in two columns or one;
either way it drops to one column on a tablet or a phone.

These questions belong to the PAGE. The products listed on it never inherit them - a
product can appear on any number of filter pages, and inheriting from all of them would
have it answering one question several different ways with no rule for which wins.

## Settings

Under **Settings > Shop > Filters**:

- **Hide filters that match nothing on the page** (on by default) - a category page never
  offers a tick that would bring back nothing.
- **Show the matching variation's photo on product cards** (on by default).
- **Open products with the filtered options already chosen** (on by default).
- **Send shoppers to the matching collection page** (off by default). With it on, a
  category filtered to exactly what a published collection shows takes the shopper
  there, keeping their page and sort order. Off, they stay put and only search engines
  are told which page is the main one.

## How the matching works (for the curious)

A rule is an *(option name, value label)* pair - "Upholstery Colour: Stevia Blue". A
product matches a filter when any of its **enabled** variations carries a ticked value.
The first matching variation (in your variant order) lends the card its photo.

The card's *link* carries the ticks themselves: blue *and* oak, named on the address, so
the product page opens with those two chosen and nothing else assumed. Where two ticks
sit in the same group (blue *or* green) only one of them can be true at a time, so the
first is used. Ticks with no option behind them - a price band, a spec - dress the card
but choose nothing, because there is nothing on the product page for them to choose.

Spec rules work the same way but read Product Attributes values instead, from the
product itself or any of its variations. Spec and price matches don't swap the card
photo - there is no single variation to borrow one from.

Ticks in two different groups are checked against a single variation wherever they
can be. A listing sold in red fabric and in black leather satisfies Red on one chair
and Leather on another, so it is not a red leather chair and no longer answers both
ticks at once. Filters that belong to the whole listing rather than to any one
variation stay listing-wide: a price band, a sub-category, and a spec stamped on the
parent product rather than on its variations. Those never rule a listing out on the
grounds that some other variation carries them.

Delivery rules (source DELIVERY) are answered in code rather than SQL, from the
`shop.product-delivery-timing` extension point: a service rule matches a service label
exactly (case aside), a lead-time rule takes the leading number of its value
("6 working days" -> 6) and matches a listing whose quickest service is at most that.
A grid only asks for delivery facts when some filter carries a delivery rule.

Because rules match by name and label, they survive re-imports that recreate option rows.
The flip side: rename an option value everywhere and the filter stops covering it until
you re-tick the new name in the picker.

## Paging a long list

When a page carries more products than anybody wants to scroll past in one go, the
block's **When there are more products than fit** setting decides what happens: nothing
(the first page and no more), a **Show more** button, **numbered pages**, or **load more
as the shopper scrolls**. **Products per page** sets how many are on screen at a time; a
new grid starts at twelve, which is four rows of three, on the reasoning that the opening
screenful is the thing every shopper waits for. Leave it blank and it follows **Number of
products** instead.

When the next page of products arrives the page stays where the shopper left it, so they
see the new products rather than the footer the browser used to insist on keeping in view.

Underneath that sits **Where the later pages come from**, and on a big collection it is
the setting that matters most:

| Choice | What it does | When to pick it |
| --- | --- | --- |
| **Fetched as the shopper reaches them** | Only the first page is built in. The rest are fetched as the shopper scrolls or pages through them. | Almost always, and it is what a newly added grid now starts on. This is the one that turns a page nobody could load on a phone into an ordinary one. |
| **Sent with the page** | Every matching product is built into the page when it loads. Pressing "Show more" reveals things that were already there, so it is instant. | A short list where you would rather the shopper never waited even a moment between pages. |

**Grids you already have keep what they were set to.** These are starting points for a grid you add from now on - nothing on a page you have already built changes on its own, so if a collection is still sending the whole catalogue, open its grid and switch it over yourself.

To put a number on it: one live collection of 432 products was sending **14.6 MB** to
every visitor and taking the best part of twenty seconds to arrive, almost all of it
cards for products nobody scrolled to. Switched to fetched-as-needed, the visitor gets
the first two dozen and nothing else until they ask.

Two things are worth knowing before you switch it on:

- **Filtering and sorting stay instant.** They never depended on the cards being on the
  page, only on the small index behind them, which is still sent in full. Ticking a
  colour still cuts the list the moment you tick it; if the page it lands on has not
  been fetched yet, those cards arrive a moment later.
- **Search engines see the first page.** A crawler reads the page as a shopper does at
  the moment it arrives, so only the first lot of products are linked from it. Your
  sitemap still lists every product, so nothing goes missing - but if you rely on a big
  collection page to pass link weight around your catalogue, that is the trade you are
  making. On a page of forty products it makes no odds. On a page of four hundred, the
  page nobody can load was not passing much either.

If something goes wrong fetching a page - a wobbly connection, usually - the grid says
so and offers a **Try again** rather than quietly stopping.

### Search engines still see every product

Fetching products as the shopper scrolls used to cost you internal links: a search engine
reads a page exactly as a shopper does the moment it arrives, so it saw the first dozen
products and nothing else. That is fixed, and it is worth knowing how, because the trick
is invisible.

**Show more** is a real link to the next page. Your shoppers never see it behave like one -
their click is caught and the next products slide in where they always did. A search
engine has no such trickery available to it, so it follows the link to page two, then page
three, until the collection runs out. One control, one set of markup, two entirely
different journeys through it.

Alongside that: a **Previous** link appears past the first page so nobody can walk forward
and find no way back; a shared link to page three lands on page three rather than starting
again at the top; and each page carries its own name in the tab and tells search engines it
is a page in its own right rather than a copy of the first. Right-click, middle-click and
"open in new tab" all work properly on **Show more**, because it genuinely is an address.

You do not have to do anything to switch this on.

## On the search results page

With the search module installed, the same panel turns up on `/search` over the product results - built from whatever the search found rather than from a category. Everything behaves as it does on a category page: the ticks, the swatches, the counts, the card photo swapping, the filter sheet on phones. The differences are that it is built over every product the search matched (the 120 most relevant, at most) rather than a page of them, that products page themselves with a "show more" button, and that there is no sort dropdown - the search page has its own relevance/newest control and two of them fighting over the same address would be worse than one.

The panel only appears where it has something to offer: filters nothing in the results matches are dropped, groups left with one tick are dropped, and a set of results with nothing to distinguish it gets no panel at all. There is nothing to set up here - the switch lives on the search block, as **Product filters panel**.

## Practical notes

- Sent with the page, the block renders every product it lists (capped at 100 unpaged,
  500 paged) and filters instantly. Fetched as needed, it renders the first page and
  asks for the rest - see above - and filters over the whole category, collection or
  shop, up to 5,000 products. Past that, the ones beyond the 5,000th cannot be filtered
  or paged to, and the site's logs say so; a shop that size wants its filtering done
  somewhere other than the shopper's browser.
- Sorting works on the same set, for the same reason: it re-orders the products the page
  is already showing, not the whole catalogue behind it. On a page carrying the full
  category that is the same thing; on a page with a lower product limit, the cheapest
  product on the page is not necessarily the cheapest in the category.
- If your shop hides products that have sold out (**Settings → Shop → General → Out of
  stock products**), they are gone before the filters ever see them, so a filter can never
  offer you a colour whose only product the category page next door refuses to list.
- Products with no variations can't match variation filters, so they hide once any filter
  is ticked. Rather the point, but worth knowing. Price bands and spec rules read the
  product itself too, so those still work for variation-less products.
- On a filter collection page, unticking a preselected filter sticks: come back to the
  page, refresh it, share the link, and it stays unticked. Arriving at the plain address
  again is what puts the page's own starting selection back.
- Filtering and pre-selection read Shop and Shop Variations' existing data and deep
  links. The photo behaviour uses a small contract the Shop module's card carousel
  offers for exactly this: the filter names which variations' pictures are allowed and
  the carousel does the showing, so the two never fight over the same image.

**Wiki:** [Home](Home) · [Shop](Shop) · [Shop Variations](Shop-variations) · [Product Attributes](Product-attributes) · [Modules](Modules)
