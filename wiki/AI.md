# AI

The one home for every AI key your site uses. Paste in a key for Google, OpenAI, Anthropic (Claude) or ElevenLabs once, and everything else on the site borrows it instead of asking you again.

It replaces the old [Google AI Studio](Google-AI-Studio) module and does everything that module did, so if you used that one, see [Moving over from Google AI Studio](#moving-over-from-google-ai-studio).

On top of holding the keys it does three useful things:

- **Product photography** - on any product's **Images** tab you get an **AI photo creation** section, where you tick the photographs you already have, say what you would like, and pick from what comes back.
- **Suggested replies** - wherever this site has a reply box, there is a **Suggest reply** button under it that offers you three drafts to choose from.
- **A spelling and grammar check** on outgoing email. When somebody presses Send in the inbox, the words are read first and anything that looks wrong is offered as a correction to accept or ignore.

It is not a replacement for a photographer, or for reading your own emails before they go. It is for the shot you were never going to pay for, the reply you cannot quite start, and the typo you would only have spotted after sending.

---

## Setting it up

1. Install the module from **Modules** in the admin.
2. Go to **Settings → AI**. On the **API keys** tab, paste in the keys you have (see below).
3. On the **Writing** tab, choose who writes the words and press **Save changes**.

If you have the Shop module, the AI photo section appears on every product's Images tab straight away.

You do not need a key for every provider. One is enough to get going: a Google key covers pictures and writing, and an OpenAI or Anthropic key covers writing only.

> **The providers charge for this.** Every picture and every draft is billed to the account the key belongs to. Nothing on this site spends that money without you pressing a button (or, for the spelling check, pressing Send), but the button does spend it, so it is worth knowing what each provider's rates are first.

### Where to get each key

| Provider | Where to make a key | What the site uses it for |
|----------|---------------------|---------------------------|
| **Google AI Studio** (Gemini) | [aistudio.google.com](https://aistudio.google.com), **Get API key** | Product pictures. Can also write replies and run the spelling check. |
| **OpenAI** | [platform.openai.com](https://platform.openai.com), API keys | Can write replies and run the spelling check. Also the voice and brain of the phone assistant's OpenAI option, and the live chat assistant. |
| **Anthropic (Claude)** | [console.anthropic.com](https://console.anthropic.com), API keys | Can write replies and run the spelling check. |
| **ElevenLabs** | [elevenlabs.io](https://elevenlabs.io), your profile, API keys | The phone assistant's voice. |

A key is stored scrambled, and it is never shown back to you. The screen shows it only as "Saved, ending ...a1b2". If you lose one, make another at the provider and paste that in instead.

### ElevenLabs has spares

Google, OpenAI and Anthropic hold one key each. **ElevenLabs holds a main key plus up to five spares**, because its credit runs out per account, and a phone call is not the moment to find out. When the key before it has run dry, the phone assistant tries the next one in the list.

Under **Add a spare key**, give each spare a name you will recognise (the account email works well) and paste the key in. Spares can be moved up and down to change the order they are tried in, and removed when you no longer want them.

### Keys from the older AI modules come across by themselves

If the site already had keys saved in the older modules, **nothing needs typing in again**. The first time AI is installed it copies them across:

| From | To |
|------|----|
| Google AI Studio's saved key | Google |
| The phone assistant's main ElevenLabs key | ElevenLabs, main key |
| The phone assistant's spare ElevenLabs keys | ElevenLabs, spares, in the same order |
| The phone assistant's OpenAI key, otherwise the live chat assistant's | OpenAI |

Google AI Studio's settings (picture model, writing model, how many pictures a job makes, house styles, shape and size) come across too, once, as long as you have not already changed anything in AI.

Nothing in the older modules is changed or deleted. They are only read.

There is a safety net as well. If a provider has no key saved in AI and none set on the hosting, AI looks in the older modules when it is asked for that key and, if it finds one, saves it. **If you remove a key by hand on purpose, it stays removed** - AI remembers that you did it and does not fetch the old copy back.

### Keys set on the hosting

Every key can instead be set as an environment variable on your hosting (see below). A key set that way **wins** over one saved on the screen, so that changing it on the hosting is never overridden by a stale saved copy. The screen says "Set by an environment variable" instead of offering to change it.

---

## Moving over from Google AI Studio

AI does everything Google AI Studio did, so you can swap one for the other without losing anything.

1. **Install AI** from **Modules**. Your Google key and settings are copied across as it installs.
2. **Check the keys arrived.** Open **Settings → AI → API keys** and look for "Saved, ending ..." under Google. If you also use the phone assistant or the live chat assistant, check OpenAI and ElevenLabs the same way.
3. **Check it works.** Open a product's Images tab (if you use the Shop) and see that **AI photo creation** is there, and open a conversation to see that **Suggest reply** is there.
4. **Uninstall Google AI Studio** from **Modules**.

Do the steps in that order. Both modules offering the same buttons at once is untidy, so do not leave them side by side for long, but AI first and the old one second means there is never a moment with no AI at all.

---

## Choosing who writes the words

On **Settings → AI → Writing**, the **Writing provider** is who writes your reply drafts and runs the spelling check: Google, OpenAI or Anthropic. Pick whichever you have a key for and prefer. Each remembers its own model, so flipping between them does not lose your choice.

The **writing model** is a menu of what your key can actually use, fetched from the provider itself, with a **Type a name instead** link beside it for a model named this morning. If the name saved against your site is not one the provider offers, the box says so in red rather than leaving you to find out when nothing comes back.

Pictures are always made by Google, whatever the writing provider is.

---

## Making pictures for a product

1. Open a product under **Shop → Catalogue** and go to the **Images** tab.
2. Scroll past the picture grid to **AI photo creation**.
3. **Tick the photographs to work from.** These are what tell Google what the product actually looks like, so pick the clearest ones. You get:
   - **This product** - the photographs in the grid above.
   - **Variations** - the lead photograph from each variation, if you use them.
   - **Attribute pictures** - fabrics, finishes and the like, if you use picture attributes.

   The last two are folded away until you click them. Each heading says how many pictures are inside and how many you have ticked.
4. **Add angles from your 3D model, if the product has one.** See below.
5. **Say what you would like.** Describe the *shot*, not the product: "the same desk in a bright open-plan office, seen from the side" rather than "an oak desk". The pictures you ticked are already doing the describing.
6. Choose **how many** and what **shape**, and press **Create pictures**.

They arrive one at a time. When they have all landed, tick the ones worth keeping and press **Add to product images**.

**They are not on your website until you press Save on the product.** The ones you keep go into your media library, in the same folder as the product's own photographs, and appear at the end of the picture grid as an unsaved change. The ones you do not keep are thrown away and never reach the library at all.

### Working from your 3D model

With the [3D views](Product-3D-views) module installed, a product that has a 3D model gets a **From 3D models** button under the photographs. Turn the model to the angle you want (use the dropdowns to put it in the right colour and size first) and press **Create view**. Do it as often as you like. Each view goes to Google alongside the photographs you ticked, so it knows what the back of that chair looks like instead of inventing one. Views are never saved anywhere: they exist while you are on the page.

### Product photo settings

On **Settings → AI → Product photos**:

| Setting | What it is for |
|---------|----------------|
| **How many pictures a job makes** | Where each job starts. Three is sensible; you can change it for any single job. |
| **Shape** | Square, portrait, widescreen and so on. Square suits most product listings. |
| **Size** | How big the picture comes back. 2K is plenty for a product page; 4K costs more and takes longer. |
| **Picture model** | Which of Google's picture-making models to use. Leave it alone unless Google has named a new one and you fancy trying it. |
| **House style** | The wording added to the front of every product photo job - how your photographs always look. It comes filled in with something sensible: keep the product exactly as it is, light it cleanly, plain background, no text, no watermarks, nobody in shot. |

You can change the house style for a single job without changing it for good, by opening **House style** under the prompt box on the Images tab.

**If Google is busy, it waits.** A busy afternoon can hit Google's limit on how fast a key may make pictures. The panel counts down, tries again, and carries on until it has your picture. Leave the page open. There is a **Stop** button if you would rather not wait.

---

## Suggesting a reply

With the Unified Inbox or the Contact Form installed, every reply box grows a **Suggest reply** button underneath the writing.

1. Open a conversation and press **Reply** as usual.
2. Press **Suggest reply**. The whole conversation goes to your writing provider, and three drafts come back.
3. **Click one to try it.** It appears in the writing box, so you can see how it actually reads.
4. **Tick** to keep it, or **cross** to take it back out - the cross puts back whatever you had written before. Click a different draft to try that one instead.
5. Edit it like anything else you have written, and send it.

**Nothing is sent to anybody without you sending it.** Nothing leaves this site until you press the button in the first place, either.

If the last message on the conversation is **yours**, the button says **Suggest a follow-up** and writes a chase instead of a reply to yourself. Internal notes are read as context but never quoted back at the customer.

The three drafts are deliberately different from one another, so one of them is usually a better shape than the one you had in mind. They are not always right, though: a model writes something plausible, which is not the same as something true. It is told not to invent prices, dates, stock or promises, and it mostly obeys, but you are the one pressing Send.

**No button?** Then there is no key for the writing provider you chose, or the module is not installed. It appears on a plain reply and a reply to everybody, and not on a forward or an internal note.

**House style for replies** (on the Writing tab) comes filled in with something sensible: warm, plain, British spelling, no corporate padding, no promises the conversation does not support. It is added in front of every suggested reply, so it is where anything that is always true of how you write belongs. **It is about manner, not content.** A house style that starts answering questions ("tell them delivery is five days") will have that answer given confidently on conversations where it is not true.

---

## The spelling and grammar check

With the Unified Inbox installed, pressing **Send** on an email first has the AI read it over for spelling and grammar. It covers new messages, replies, forwards and Send later.

It checks capital letters as well as spelling ("hello," becomes "Hello,"), and it checks the **subject line** too wherever you can edit it: a new message always, a reply when its Subject line is open. If the email mentions an attachment ("attached", "enclosed", "please find") and nothing is attached, it stops and says so before the email goes, with **Send anyway** and **Back to editing**. Forwards are left out of that one, because the original's files ride along on their own.

- **Nothing wrong found:** the email goes straight out, with no extra click.
- **Something found:** a window lists each suggested change - your words as written, struck through, then the suggested ones and a short reason - with a tick box on each. **Apply and send** puts the ticked ones into the email first. **Send as written** leaves it alone. **Back to editing** leaves it exactly as it was.
- **The check fails or is slow:** the window says so in plain words and offers **Send anyway** or **Back**. It never stops an email going, and nothing you wrote is changed unless you press **Apply**.

It checks email only, and only what you typed: notes, live chat, texts, the signature and the earlier messages quoted underneath are left alone.

It happens only when all three are true: the AI module is installed, the check is switched on, and the writing provider you chose has a key. Otherwise Send behaves exactly as it always did, with no window and no wait.

On **Settings → AI → Writing** you can switch the check on or off, and edit **What the check should look for** - the instructions it follows, such as which spelling to use. **Reset to default** puts the original wording back. The rules about how it hands its answer back cannot be edited, because changing them would stop the check working.

The email is sent to your writing provider only at the moment you press Send, and nothing is kept there afterwards.

---

## Environment variables

You never have to set any of these. Each is an alternative to pasting the key on the screen, and **wins** over a pasted one.

| Name | Required | What for |
|------|----------|----------|
| `ENCRYPTION_KEY` | yes | Keeps keys saved on the screen scrambled. Every site has one already |
| `GOOGLE_AI_STUDIO_API_KEY` | no | The Google key |
| `OPENAI_API_KEY` | no | The OpenAI key |
| `ANTHROPIC_API_KEY` | no | The Anthropic key |
| `ELEVENLABS_API_KEY` | no | The ElevenLabs main key. Spares are only ever added on the screen |

These used to belong to the AI Call Answering and AI Agent for Live Chat modules. They are now read by AI, so a variable you already set keeps working.

---

## Things worth knowing

- **It works from your photographs, not from thin air.** Tick nothing and you will get a picture of something Google invented. Always tick at least one.
- **Look at what comes back.** These models are very good and occasionally very confident about a detail that is not there - a handle that has grown a screw, a fabric with the wrong weave. You are the one publishing it.
- **It never touches your existing pictures.** Every picture it makes is a new one.
- **No shop, no photo section.** With no Shop module installed, the keys are still used by everything else.
- **No mailbox, no Suggest reply button.** With nothing on the site that has a reply box, there is nowhere for it to appear.
- **A brand-new model is often a busy one.** Providers name models faster than they build capacity for them. If a draft comes back saying the model is busy, pick the one below it on the list.
- **Nothing is left at the provider.** Pictures are not kept there after the new one is made, and a conversation or email is only sent at the moment you press the button.

---

## If something is not working

| What you see | What to check |
|--------------|---------------|
| No **AI photo creation** section on a product | The Shop module is not installed, or you do not have permission to edit products, or there is no Google key under **Settings → AI → API keys**. |
| No **Suggest reply** button | The writing provider on the Writing tab has no key, or there is no inbox or contact form on the site. |
| The spelling check never appears | It is switched off on the Writing tab, the writing provider has no key, or the Unified Inbox is not installed. |
| A draft or check says the key was refused | The key was wrong, expired or revoked. Make a new one at the provider and paste it in. If it was set on the hosting, change it there, since that wins. |
| A draft says the model is busy or unknown | Pick another writing model from the menu on the Writing tab. |
| The phone or live chat assistant says there is no key | Open **Settings → AI → API keys**. Their keys now live there, and the assistants' own settings link to it. |
| A key you removed by hand came back | It did not: if you removed it on purpose, AI remembers. If it was set on the hosting, remove it there. |

---

**Wiki:** [Home](Home) · [Shop](Shop) · [Unified Inbox](Unified-Inbox) · [Contact form](Contact-form) · [AI Call Answering](AI-Call-Answering) · [AI Agent for Live Chat](AI-Agent-for-Live-Chat) · [Google AI Studio](Google-AI-Studio) · [Managing media](Managing-media) · [Modules](Modules) · [Product 3D views](Product-3D-views) · [Configuration reference](Configuration-reference)
