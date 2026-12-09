# AI Agent for Live Chat

AI Agent for Live Chat puts a digital assistant on your [Live Chat](Chat). It answers visitors under a name you choose (say, Charlie), first or only when nobody is in, as you prefer, and steps aside the moment one of you replies. It only ever calls itself a digital assistant, never a person, and each of its messages carries a small **Digital assistant** badge.

- Settings: **Settings > AI Agent for Live Chat**, with sub-tabs **Assistant**, **Unanswered** and **Callbacks**.
- Needs the **Live Chat**, **Shop** and **Unified Inbox** modules, and an OpenAI API key.
- Module repository: [AI-Agent-for-Live-Chat](https://github.com/cactus-foundation-modules/AI-Agent-for-Live-Chat).

## Who answers a chat

Three modes, on the Assistant tab:

- **Off** - Live Chat exactly as it was.
- **Staff only** - it answers only a signed-in colleague's own test chats. On the site, press the eye in the Live Chat bubble to see the chat as a visitor does, and write in. Visitors see no change.
- **On** - it answers visitors by the rules below.

With the mode on:

| Situation | Who answers |
| --- | --- |
| Online switch off | The assistant answers every chat |
| Online, **"<name> first" on** | The assistant answers first and fetches a colleague when it should |
| Online, "<name> first" off | You do. Each chat has a **Hand to <name>** button |
| A colleague goes offline mid-chat | The assistant picks the chat up on the visitor's next message, having read it all |
| A colleague replies in a chat the assistant has | The chat is theirs at once. **Hand back to <name>** returns it |

The **"<name> first"** switch sits beside Live Chat's Online switch, in the admin chat window and the bubble on the site. It is one switch for the whole site, and anybody who answers chats can flip it.

## Fetching a colleague

A visitor who asks to speak to someone about something the assistant can help with ("I'd like to speak to someone about a potential order") gets help first: "Sure, I can help with that. What did you need to know?". The phone assistant does the same before taking a callback.

When a visitor still wants a person after that, says they want a real person, or needs something the assistant cannot do, it says it is fetching a colleague. The chat rises in the list, the bell lights and desktop alerts go off, and the visitor's messages go to you. If nobody replies within the **hand-over wait** (three minutes unless you change it) the assistant comes back, apologises and takes a name and email for a callback. The same happens straight away if everybody goes offline. The chat's header shows how long it has been waiting.

Emails greet the visitor by name only when they have given one; a name is never guessed from an email address. Somebody saying "tell me more" a few times is not a time-waster (only the same message three times in a row within a minute counts), and when the chat already has their email it is never asked for again.

It does not fetch a colleague because a visitor is cross about an answer it gave: it checks again and puts the answer right. When nobody is in, it offers once to have someone get back to the visitor by email, and saves a callback only when the visitor asked for one or said yes in their own words. Turn it down and it is not offered again in that chat.

## Time-wasters

Plain abuse, keyboard-mashing, a pile of links, the same message three times in a row within a minute, messages faster than anybody could type, or attempts to talk it out of its instructions: the first time, the assistant says it is here to help with the shop's products, orders and deliveries and carries on, so somebody who was only letting off steam still gets helped. A second time in the same chat, it says it will leave it there and goes quiet. It never saves a callback or fetches a colleague for this, and swearing, banter or a visitor saying they are testing it is not enough to count.

## What it can do

- **Products** - sizes, options, price, stock, specifications, delivery dates option by option, accessories and your FAQs. Products it recommends appear as cards with **Add to basket**, **Add all** and **Choose options**. Nothing goes in the basket without the visitor's click.
- **Finding the right product** - a colour finds every product sold in it (the search reads each product's colours and sizes, as your own colour filter does) and shows the matching colour's own card. "The cheapest" means the cheapest that fits and can be ordered today: anything out of stock is left out unless the visitor asks about it by name. A visitor can paste a link to one of your category pages, filters and all, or to a product page, and it uses it. Options are matched the way people write them ("no mod panel" for "Without Modesty Panel"), and the choices made earlier in a chat are kept. Colours are understood the way your own colour filter files them, so "blue" finds Dark Teal, Cobalt Blue and the rest, and also by how each shade actually looks: it reads the colour of every swatch picture, so a fabric called "Bisque" counts as pink (and orange) even if your filter only says orange. Asked for a colour, or a shade such as "the lighter purple", it checks every colour the product comes in before saying no, and says honestly when a shade sits between two. It does not apologise when a visitor simply asks about another colour or changes their mind. Ask for something premium and it starts at the top of the range. Options chosen earlier in a chat (a planter top, a height) are kept when the visitor asks for something else, unless they change them. It never chooses options for the visitor: ask for "a yellow chair" and the card, the email and the text open the chair with yellow picked and everything else left to choose.
- **Bulk prices, the shop's own first** - where your shop gives a product an order-size price (the "Get it for just ... when you spend ..." line on its page, from Shop's order-size deduction), the assistant knows it. Asked for a discount or a bulk price, it says yes with that figure - the price per item, today's price, the spend that unlocks it, and whether the visitor's quantity already gets it - and only offers a callback about anything further if the visitor wants more off than that.
- **Orders** - a signed-in customer can ask about the orders on their own account with nothing more to prove. Anybody else gives the delivery postcode plus the order number, the email on the order or the company name. Three wrong tries in a chat (or six an hour from one visitor) and it stops. It only talks about the order asked about, and never shows an email address, phone number or street address.
- **Delivery choices travel with the product** - when a visitor picks a delivery service (pre-assembled, installed, express), the product's card in the chat shows it with the shop's price, Add to basket adds it with that service chosen, and an emailed note, a text or a saved quote carries it too. Only services the shop offers for that product are accepted.
- **Cancellations, returns and damage reports** on a checked order, through the shop's own rules, once it has written back what it will raise and the visitor has said yes. Photos sent in the chat go straight into a damage report.
- **Pictures and PDFs** the visitor sends are read: a photo of the damage, a screenshot, a floor plan.
- **Paying and paperwork**, read live from the shop's Payments and Invoices tabs, your bank transfer wording included.
- **Emails, when asked** - the order's link (only ever to the address on the order) or a note of the chat, from the address you choose on the Assistant tab. Editable under **Settings > Emails > Chat assistant**. A quote too, where the Quotes module is installed. The note always lists the products talked about, with pictures and links, even if the assistant forgets to name them, and greets the visitor by their name with a capital letter however they typed it. A note of the chat lists the products the visitor was shown and chose, each opening with the options they picked, and leaves out ones they turned down.
- **Texts, when asked** - the order's link or a note of the chat with links, where the site has text messages set up (the Twilio module). Only to a UK mobile the visitor typed in the chat or gave in the chat's contact box, or the one on an order they proved (an order link only ever to that order's own mobile). It never writes the number back, needs their yes, and sends at most three a chat. Each link goes with the product's name above it, and the text signs off with your web address ("Example.co.uk").
- **Reviews of the shop as a whole** - "do you have good reviews?" is answered from your Google rating (the Google Reviews module) and your product reviews taken together (the Reviews module), where those are installed.
- **Pages, articles and reviews**, and "can you get it to me by Friday?" from the checkout's own delivery zones.
- **Earlier contact** - once a visitor has proved an order or is signed in, it can see their earlier chats, calls and emails.
- **Callbacks** are listed on the Callbacks tab, with a notification each time. **Questions it could not answer** are listed on the Unanswered tab, with a notification each Monday.

## Notes on each chat

**Notes** in a chat's header opens a short written overview of the chat (what they wanted, what was checked, how it ended, any callback) and then each step the assistant took.

## Setting it up

1. Install the module. It needs the **[AI](AI)** module, which holds the OpenAI key.
2. Put the OpenAI key in **Settings → AI → API keys** (or set `OPENAI_API_KEY` on the site's hosting). A key the site already had here, or in AI Call Answering, is copied across when AI is installed. Then, on the **Assistant** tab, which shows whether a key is set and links to AI settings, choose the name, business name, language, any extra instructions and the **email signature** that ends every note of a chat it emails (plain text or pasted HTML; it starts with the phone assistant's where that has one). The box warns about instructions that clash with the built-in rules. A site with the AI Call Answering module can press **Copy from phone assistant** to bring its business name, instructions and sending address across once (the key is not copied: it is in AI settings already); after that the two are independent.
3. Choose who its emails come from.
4. Set the mode to **Staff only**, try it, then **On**.

## Environment variables

`OPENAI_API_KEY` is now read by the [AI](AI) module, not this one. A variable you already set keeps working.

| Name | Required | What for |
| --- | --- | --- |
| `ENCRYPTION_KEY` | yes | Keeps a pasted OpenAI key encrypted |
| `CRON_SECRET` | no | Protects the two-minute hand-over sweep and the Monday unanswered notice |

## For developers

- Answers through Live Chat's `chat.responder` extension point (server only) and draws its controls in Live Chat's `chat.admin-toolbar`, `chat.conversation-actions` and `chat.product-actions` slots. Live Chat holds no code of this module; the seams are generic and documented in the [Live Chat](Chat) page.
- Who answers is decided in `lib/routing.ts`. Each chat's state (`auto`, `assistant`, `colleague`, `waiting`, `not_genuine`, `quiet`) lives in `aichat_conversations`.
- Turns run one at a time per chat through the OpenAI Responses API, with the instructions built from settings alone so the prompt cache serves them.
- When something is out of stock and the shop has a day it expects it back (and shows that day on its product pages), the assistant gives that day as what the shop expects, never as a promise. It can also sign the visitor up for the shop's own back-in-stock email, the same alert as the Notify me box, once they say yes and type their address.
- Blog posts are searched for advice and for dates the shop publishes (holiday ordering deadlines, closures): the assistant checks them alongside the FAQs and pages, uses the newest post, and can say who wrote an article. Asked for the shop's social media, it gives the pages linked from the Social Links blocks on the site (usually the footer).
- The shop tools are a copy of the AI Call Answering module's, adapted for writing. A change to either assistant's tools or rules should be weighed for the other.
- Tables: `aichat_settings`, `aichat_conversations`, `aichat_callbacks`, `aichat_unanswered`, `aichat_rate_events`. Crons: `cron/handover` every two minutes, `cron/unanswered` on Mondays at 07:00.
