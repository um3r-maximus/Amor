# Digital Wedding Invitation Playbook

**Knowledge transfer from "Ramsha & Umer · Barat" to a digital-invitation agency.**

| | |
|---|---|
| **Built** | 28 Nov – 4 Dec 2026, with Claude Code (cloud session) |
| **Live result** | https://barat.umermasood.com |
| **Source** | github.com/um3r-maximus/Amor (branch `claude/wedding-invitation-ramsha-ei73b8`, mirrored to `main`) |
| **Purpose of this file** | Feed it to a new project or AI assistant as context. It explains what was built, how, why, what went wrong, what clients care about, and how to turn this into a business: an Instagram-led agency selling cinematic digital wedding invitations, mainly for Pakistani and South Asian weddings. |

---

## Table of contents
1. [How to use this file](#1-how-to-use-this-file)
2. [Case study: Ramsha & Umer's Barat invitation](#2-case-study-ramsha--umers-barat-invitation)
3. [Product catalogue: every feature as a reusable module](#3-product-catalogue-every-feature-as-a-reusable-module)
4. [Technical architecture](#4-technical-architecture)
5. [Lessons learned and gotchas](#5-lessons-learned-and-gotchas)
6. [What the client actually cared about (taste profile)](#6-what-the-client-actually-cared-about-taste-profile)
7. [Design system](#7-design-system)
8. [Copywriting bank](#8-copywriting-bank)
9. [Client intake questionnaire](#9-client-intake-questionnaire)
10. [Delivery and hosting playbook](#10-delivery-and-hosting-playbook)
11. [QA checklist before handing over](#11-qa-checklist-before-handing-over)
12. [Agency business plan](#12-agency-business-plan)
13. [Instagram growth plan](#13-instagram-growth-plan)
14. [Productising: from one-off to template engine](#14-productising-from-one-off-to-template-engine)
15. [Legal, rights and privacy](#15-legal-rights-and-privacy)
16. [Prompt kit for the new project](#16-prompt-kit-for-the-new-project)
17. [Open items on the original project](#17-open-items-on-the-original-project)

---

## 1. How to use this file
- **As AI context.** Paste the whole file (or attach it) at the start of a new project, then use the prompts in [§16](#16-prompt-kit-for-the-new-project).
- **As a template spec.** [§3](#3-product-catalogue-every-feature-as-a-reusable-module) and [§4](#4-technical-architecture) describe every module, so any of them can be rebuilt or reused.
- **As a business plan.** [§12](#12-agency-business-plan) to [§15](#15-legal-rights-and-privacy) are a starting playbook for the agency. Prices are suggestions to validate against the local market, not facts.
- **Reuse rule.** The real couple's names, numbers and photos belong to them. Use them as a portfolio piece only with their permission. For templates, swap in placeholder couples (see [§15](#15-legal-rights-and-privacy)).

---

## 2. Case study: Ramsha & Umer's Barat invitation

### 2.1 The brief
- **Client:** Umer (the groom). The invitation is sent **by the bride's family** (Mr. & Mrs. Muhammad Rafiq) to their relatives and friends.
- **Event:** **Barat only**, on Friday 1 January 2027, 7:00–10:00 PM, at Signature Marquee, Koral Chowk, Islamabad.
- **Reference:** a foreverinvites.in invitation (sage carved doors, "Touch to open", flat 2D door split, emoji petals). The client wanted it **"more visually enhanced and cinematic"**.
- **Channel:** shared on **WhatsApp**, opened on **phones** (mostly Android Chrome in Pakistan).

### 2.2 Final experience, in order
1. **"Tap to begin"** screen: a glowing gold R ✦ U wax seal and "best with sound on". This is the *only* tap a guest must make, and it unlocks audio.
2. **Prelude:** night ambience (synthesised crickets and breeze), a gold thread draws across, and the Bismillah reveals right to left with a chime.
3. **Film title cards:** "Mr. & Mrs. Muhammad Rafiq present" → "an evening under the stars" → "for Khala Nasreen & family". The guest's name comes from a `?to=` link.
4. **Approach shot (≈3 s):** starry sky and moon, clouds rushing past, the palace rises, and the camera pushes into its glowing doorway.
5. **Carved Mughal doors:**
   - Warm light breathes through the jali lattice.
   - The **R | U seal letters glow**, with a bloom and a glint.
   - The doors open **by themselves**, with a latch click, a creak and a whoosh.
   - The camera flies through the light, and the music fades in.
6. **Hero (night courtyard):**
   - Swaying lanterns, a moon and the palace skyline.
   - The Bismillah, then "Mr. & Mrs. Muhammad Rafiq request the honour of your presence at the Barat of their beloved daughter".
   - **RAMSHA *with* UMER**, revealed letter by letter in gold foil, then *son of* **GROUP CAPTAIN MASOOD HUSSAIN**.
7. **Verse:** Surah Ar-Rum 30:21, in Arabic and English.
8. **"One Promise" photos** in gold Mughal-arch frames:
   1. rings over lace
   2. the Signature Marquee bridal stage
   3. "Save the Date" (shown whole, over a blurred fill)

   Under the third photo: *"So… when is it? 🤭"* and a button, "Scratch the gold card below to find out ↓".
9. **Barat card:**
   - Title: بارات / THE BARAT / *Inshaa'Allah*.
   - **Scratch-to-reveal** gold foil over the date.
   - The reveal sets off **subtle fireworks with sound** for about 5 s, then a slow fade, and a **"Download invitation"** button slides in.
   - Also on the card: the time, the venue, a live countdown, Google Calendar and .ics buttons, and Directions.
10. **"Find your way":** an embedded Google map plus "Open in Google Maps".
11. **Closing:**
    - the dua ("Barakallahu lakuma…")
    - "With love, Mr. & Mrs. Muhammad Rafiq and family"
    - "For any queries" tap-to-call numbers
    - شادی مبارک
12. **Everywhere on the page:**
    - Tapping empty space launches a **heart firework**.
    - Music and pause controls sit top-right.
    - A reduced-motion version is included.

### 2.3 Timeline of client requests, in order
How the brief evolved, and the lesson from each step:

| # | Request / feedback | What we did | Lesson |
|---|---|---|---|
| 1 | "More cinematic than the reference" | Royal Mughal night theme, 3D doors, petals, gold foil | Clients describe a *feeling*. Offer 3–4 named looks to pick from. |
| 2 | Details: Umer, 1 Jan 2027, 7–10 PM, Signature Marquee ("grab location from maps") | Looked up exact coordinates and place_id; added calendar and Directions | Always resolve the venue to coordinates and a place_id yourself. |
| 3 | Use a YouTube track as the soundtrack | YouTube iframe API, started inside the user's tap | Later replaced by an MP3 (more reliable). |
| 4 | WhatsApp preview missing | Diagnosed cache plus query-string image (see §5) | The #1 support issue. Build the preview right from day one. |
| 5 | Remove RSVP; suggest playful sections | Removed; offered 9 ideas; client chose **scratch-to-reveal date** | Families often handle RSVP by phone, so keep it optional. |
| 6 | "01 looks like 0I"; embed the map under the card | Switched the numeral font; embedded Google map | Check decorative fonts for numerals 0/1/I/O. |
| 7 | Fireworks on the reveal, with sound | Canvas fireworks + Web Audio | — |
| 8 | "I don't see fireworks" | Cause: cached old JS. Added `?v=` cache-busting | Version-stamp every asset from the start. |
| 9 | Tap anywhere for **heart** fireworks | Parametric heart bursts | Playful touches are loved. |
| 10 | "Fireworks too much, make them cinematic and subtle" | A composed 6-burst sequence (willow, rings, heart) | Default to **restraint**; clients ask for less more often than more. |
| 11 | Make the opening more stunning (ideas) | Offered 11; client chose title cards, lattice light, knock-to-enter and approach shot | Present ideas as a menu, and recommend a combination. |
| 12 | "Remove knock 3 times, no effort for guests" | Automatic seal glow, then the doors open themselves | **Guests must not have to work.** One tap, max. |
| 13 | Download the invitation as an image | 1080×1920 canvas-drawn status card | Families forward images on WhatsApp, so this is high value. |
| 14 | Remove photo and music credits; card must say "You are invited" (not the guest's name) | Generic header | The shareable card must be identical for everyone. |
| 15 | Contact numbers before شادی مبارک; reorder photos; add venue and Save-the-Date photos | Tap-to-call pills; photo frame that fits the whole image | — |
| 16 | "2nd image is blurry, find better" | Took the 1280×720 cover image of the venue's YouTube video | Ask the client for originals; scraped images are low-res. |
| 17 | WhatsApp preview on own domain | `barat.umermasood.com` via Cloudflare CNAME | A custom domain looks premium, and its preview cache starts clean. |
| 18 | **Don't reveal the date or venue in the preview** | Preview says "Open to reveal the date"; playful description | **Curiosity drives opens.** The preview is a teaser, not a summary. |
| 19 | Hosts' full name; groom's parentage | "Mr. & Mrs. Muhammad Rafiq"; "son of Group Captain Masood Hussain" | Honorifics and parentage are culturally important. Ask for them up front. |
| 20 | Use the music from my WhatsApp video; trim the TikTok outro | ffmpeg extraction, silence detection, fades | Client videos often carry platform outros. Detect and trim them. |
| 21 | "Inshaa'Allah" under The Barat; CTA to the scratch card instead of the date | Script line; a smooth-scroll button | Religious phrasing matters. Keep the date as the payoff. |

---

## 3. Product catalogue: every feature as a reusable module
Each module could become a selectable add-on in the agency's packages.

| Module | What it does | Guest effort | Notes for reuse |
|---|---|---|---|
| **Begin screen** | Monogram seal + "Tap to begin · best with sound on" | 1 tap | Required so phones allow audio. |
| **Ambient soundscape** | Crickets, breeze, chime, swell, latch, creak, whoosh | — | Synthesised in the browser (Web Audio): no files, no licences. |
| **Bismillah prelude** | Gold thread + right-to-left reveal + chime | — | Swap for other faiths' openings if needed. |
| **Film title cards** | 3 lines drift in from a blur; the 3rd personalised via `?to=` | — | Great for personalised links. |
| **Approach shot** | Sky → clouds → palace → doorway push | — | Adds ≈3 s; make it optional. |
| **3D carved doors** | SVG doors, lit lattice, glowing seal, auto-open | — | The signature moment. The seal shows the couple's initials. |
| **Hero names reveal** | Per-letter gold-foil cascade + parentage line | — | Supports "daughter of / son of" lines. |
| **Ambient FX** | Stars, rose petals, gold dust (canvas) | — | Budget-aware; pause button for accessibility. |
| **Verse section** | Quranic verse in Arabic and English | — | Choose per couple (see [§8](#8-copywriting-bank)). |
| **Story photos** | Gold Mughal-arch frames, wipe reveal, gentle drift | — | A "fit" mode shows wide images whole. |
| **Scratch-to-reveal date** | Gold foil canvas; ~50% scratched reveals it | Scratch | The most loved interaction. Keyboard fallback included. |
| **Reveal fireworks** | Composed 6-burst sequence, sound, 5 s + fade | — | Keep it subtle. |
| **Tap-anywhere hearts** | Heart-shaped bursts where tapped | Optional | Delight feature. |
| **Countdown** | Days/hours/minutes/seconds | — | Time zone aware. |
| **Calendar** | Google Calendar link + .ics with a 3 h reminder | 1 tap | — |
| **Map** | Embedded Google map + Directions (place_id) | — | Key-free embed. |
| **Contact pills** | Tap-to-call numbers | 1 tap | Replaces RSVP for many families. |
| **Download card** | 1080×1920 status-size JPEG drawn on canvas | 1 tap | Viral: guests post it to their WhatsApp status. |
| **Music** | MP3 starts muted on the first tap, fades in at the doors, loops | — | Trim outros; normalise loudness. |
| **Personalised links** | `?to=Name` on the doors and title card | — | One site, unlimited personal links. |
| **WhatsApp preview** | 1200×630 teaser image + curiosity copy | — | See [§10](#10-delivery-and-hosting-playbook). |
| **Custom subdomain** | `event.yourdomain.com` | — | Premium feel and a clean preview cache. |
| **Reduced motion** | Calm version honouring OS settings | — | Accessibility plus low-end phones. |

**Removed during the project, so keep these optional:** the RSVP form (WhatsApp prefill), "knock 3 times to enter", the date in the hero, and photo or music credits.

---

## 4. Technical architecture

### 4.1 Stack
- **No build step:** a plain static site (`index.html`, CSS, vanilla JS). Hosted free on **GitHub Pages**.
- **GSAP 3.12.5 + ScrollTrigger**, vendored in `assets/vendor/`, for the timelines and scroll reveals.
- **Canvas 2D** for particles, fireworks, the scratch foil and the downloadable card.
- **Inline SVG**, generated in JS, for the doors, arch frame, skyline and lanterns. Crisp at any size, and only a few KB.
- **Web Audio API** for all sound effects (no audio files except the music MP3).
- **Google Fonts:**
  - Cinzel / Cinzel Decorative: caps and names
  - Cormorant Garamond: body text
  - Pinyon Script: "with", "son of", "Inshaa'Allah"
  - Amiri: Arabic
  - Noto Nastaliq Urdu: subset with `&text=` to keep it tiny

### 4.2 Files
```
index.html                   all sections; preview meta tags first in <head>
CNAME                        custom domain (barat.umermasood.com)
assets/css/main.css          design tokens, layout, all section styles
assets/js/invite.config.js   ★ every client detail (single source of truth)
assets/js/main.js            orchestration: binding, intro timeline, reveals, scratch, countdown, calendar, map, music, download
assets/js/gate.js            SVG art: doors (lit lattice, seal halves), arch frame, skyline, lanterns; exports Gate.arch/skyline
assets/js/fx.js              stars, petals and gold dust canvas (device-tier budgets)
assets/js/fireworks.js       fireworks overlay: composed show + tap hearts; separate sound buses
assets/js/sound.js           SFX: ambience, chime, swell, knock, latch, creak, whoosh
assets/js/card.js            1080×1920 downloadable card drawn on canvas
assets/audio/barat.mp3       soundtrack
assets/img/barat-preview.jpg WhatsApp/OG image (1200×630)
assets/img/story/*.webp      story photos (2 sizes each)
tools/og.html + make-og.js   render the preview image with Playwright
.github/workflows/pages.yml  Pages deploy (Actions variant)
```

### 4.3 Config schema
Every client detail lives here; this is what each new order changes:
```js
window.INVITE = {
  bride: "Ramsha", groom: "Umer",
  hosts: "Mr. & Mrs. Muhammad Rafiq",
  hostsFamily: "Mr. & Mrs. Muhammad Rafiq and family",
  groomParent: { relation: "son of", rank: "Group Captain", name: "Masood Hussain" },
  barat: { start: "2027-01-01T19:00:00+05:00", end: "2027-01-01T22:00:00+05:00",
           timeZone: "Asia/Karachi", timeNote: "", showEndTime: true },
  venue: { name: "Signature Marquee", city: "Koral Chowk, Islamabad",
           lat: 33.6034722, lng: 73.1354145, mapsUrl: "https://www.google.com/maps/search/?api=1&query=…&query_place_id=…" },
  contacts: ["0332 555 8204", "0336 555 8204"],
  music: { youtubeId: "", src: "assets/audio/barat.mp3?v=3", volume: 0.7 },
  defaultGuest: "our beloved family & friends",
};
```

### 4.4 Key techniques worth reusing
- **Audio unlock.** Start the music **muted** inside the first tap (`audio.muted = true; audio.play()`). Later, unmute it, reset `currentTime` to 0 and fade it in. iPhones ignore `audio.volume`, so use `muted`. The Web Audio context is created or resumed in the same tap.
- **Door art.**
  - SVG door leaves: the wood is a path with an evenodd **lattice-shaped hole**, so light behind it shows through.
  - The seal is split into two clipped halves, one inside each door, so it splits as the doors open.
  - The doors themselves use CSS 3D (`rotateY`) with perspective.
- **The intro** is one GSAP timeline with labels (`approach`, `doors`, `swing`, `push`). It's easy to retime and to skip with `progress(1)`.
- **Scratch foil.**
  - A canvas painted with a gold gradient, grain and glitter.
  - The finger paints with `destination-out`.
  - About 50% cleared (sampled with `getImageData`) triggers the reveal.
  - `touch-action: none` on the foil only.
  - A keyboard "Reveal" button for accessibility.
- **Fireworks:**
  - A temporary fixed canvas above the page.
  - Additive blending, streak plus glow sprites.
  - A scripted queue for the show, and a parametric heart curve for the hearts.
  - Two audio buses (show vs tap), so fading the show never mutes a tap.
- **Downloadable card.**
  - Draw everything on canvas in the page's own fonts. Wait for `document.fonts.load(...)` first.
  - Embed the skyline SVG as a data-URL image, with the page's `<defs>` inlined.
  - Export with `toBlob('image/jpeg', .92)` → `<a download>`.
- **Preview image generation.** `tools/og.html` lays the image out in real HTML/CSS. `node tools/make-og.js` screenshots it at 1200×630 with Playwright.
- **Personalisation.** `?to=` is read from the URL. Add "& family" unless the name already contains "family". Limit it to 60 characters and insert it as text only, never HTML.

---

## 5. Lessons learned and gotchas
1. **WhatsApp preview not showing:**
   - **Cause A:** WhatsApp caches previews per exact URL, *including failures*, so sharing before the site was live poisoned the cache.
   - **Cause B:** WhatsApp skips `og:image` URLs that have a **query string** (`og.jpg?v=4`).
   - **Fix:** a query-free image path; OG tags at the very top of `<head>`; `itemprop=image` and `link rel=image_src` fallbacks; test with a fresh URL variant (`/?invite`); WhatsApp's "Disable link previews" must be **off**.
   - **Preview spec:** 1200×630 JPEG under 300 KB, absolute https URL, 200 OK, no redirect.
2. **"I don't see the new feature."** Phones cached old JS for about 10 minutes (GitHub Pages headers). Fix: a version stamp on every `<link>`/`<script>` (`?v=N`), bumped on every change. The MP3 gets its own version too.
3. **Autoplay.** Music can't start without a tap. Design one deliberate tap ("Tap to begin") and start every audio source muted inside it.
4. **Mobile double-tap swallowing.** Quick repeated taps registered as one. Fix: listen to `pointerup`, plus `touch-action: manipulation`. In the end the knocking was removed anyway.
5. **Decorative fonts and numerals.** Cinzel Decorative's "1" looks like "I". Use Cinzel or another lining-figure font for dates and numbers.
6. **`background-clip: text` with per-letter animation.** If the parent's clipped background paints through transformed children, the letters jumble. Put the gradient on each letter instead.
7. **CSS `url()` inside a custom property** resolves relative to the *stylesheet*, not the page. Set background images inline on an element instead.
8. **Canvas "destination-out" on the main canvas** erased the sky behind the crescent moon. Draw cut-out shapes on an offscreen canvas first.
9. **Class-name collisions:** `.date` from the main CSS broke the preview-image layout. Namespace standalone templates.
10. **Low-res photos.**
    - Screenshots of scraped images look blurry in tall arch crops.
    - Ask clients for originals.
    - Use a "fit" frame (whole image over a blurred copy) for wide shots.
    - Venue YouTube cover images (`maxresdefault.jpg`, 1280×720) are a decent fallback.
11. **Client videos as a music source.**
    - Extract with ffmpeg.
    - Run `silencedetect` to find TikTok/Instagram outros (a gap, then the jingle).
    - Cut before the gap, fade in 1.2 s and out 2.8 s, `loudnorm` to −16 LUFS, then a 128 kbps MP3.
12. **Restraint wins.** The first fireworks were "too much", and knocking was "too much effort". Start subtle and add only if asked.
13. **Hide the payoff.** Don't put the date or venue in the preview, in the hero, or in captions that come before the scratch card.
14. **Hosting setup steps need the client.** DNS (Cloudflare CNAME, *DNS only* / grey cloud), "Enforce HTTPS", and GitHub App access. Give exact click-by-click instructions with screenshots.
15. **Local test servers time out** in cloud sessions. That's expected; restart them when needed.
16. **Accessibility.**
    - A pause control for ongoing motion (WCAG 2.2.2).
    - Honour `prefers-reduced-motion`.
    - A keyboard path for scratch.
    - aria-labels on split-letter names.

---

## 6. What the client actually cared about (taste profile)
- **Feeling first:** cinematic, royal, "stunning", but **not overwhelming**.
- **Zero effort for guests:** one tap, then everything plays.
- **Curiosity and reveal:** teaser preview → doors → scratch for the date.
- **Islamic and cultural touches:** Bismillah, a Quranic verse, a dua, Inshaa'Allah, Urdu (بارات, شادی مبارک, دعوت نامہ).
- **Family honour:** full parents' names, ranks and titles, "son of / daughter of".
- **Shareability:** a WhatsApp preview, a downloadable status card, personalised links.
- **Clean, not cluttered:** credits removed, RSVP removed, no repeated date.
- **Practicality:** map, directions, tap-to-call, calendar.
- **Fast iteration:** wanted changes live within minutes, tested on their own phone.

---

## 7. Design system
### Palette: "Royal Mughal Night" (the original)
| Token | Hex | Use |
|---|---|---|
| ink | `#07091a` | page background |
| night | `#0d1330` | sky |
| maroon | `#4a0f1c` | walls, panels |
| maroon-2 | `#6b1626` | glows |
| gold-deep | `#8a6a2b` | gradient ends |
| gold | `#c9a24a` | lines, labels |
| gold-hi | `#f3dc9a` | highlights, numbers |
| ivory | `#f6ecd6` | body text |
| rose | `#b3263e` | petals |

The gold-foil gradient: `linear-gradient(100deg,#8a6a2b,#c9a24a 22%,#f3dc9a 45%,#c9a24a 62%,#8a6a2b)`.

### Other theme ideas to sell
| Theme | Look |
|---|---|
| **Emerald Durbar** | Emerald velvet, gold filigree |
| **Blush Champagne** | Soft pink and champagne, floral, daylight |
| **Ivory Sage Garden** | Close to the reference look |
| **Mehndi Marigold** | Mustard, orange and green, playful, for mehndi/dholki |
| **Walima Pearl** | White, silver and pearl, elegant minimal |
| **Nikah Midnight Blue** | Navy and silver, calligraphy-led |

### Typography
- **Names:** Cinzel Decorative
- **Labels:** Cinzel, all caps, letter-spaced
- **Body:** Cormorant Garamond italic
- **Script accents:** Pinyon Script
- **Arabic:** Amiri
- **Urdu:** Noto Nastaliq Urdu

### Motion principles
- Ease-out reveals; nothing faster than 0.4 s.
- One hero moment per section.
- Subtle ambient loops, always with a pause control.
- Composed rather than random: fireworks as a choreographed sequence.

---

## 8. Copywriting bank
**Openings:**
- Bismillah: بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
- "With the blessings of Allah"

**Hosting lines:**
- Bride's side: "[Hosts] request the honour of your presence at the **Barat** of their beloved daughter"
- Groom's side: "[Hosts] request the pleasure of your company at the **Walima** of their beloved son"
- Mehndi: "…join us for an evening of colours and celebration at the **Mehndi** of…"
- Nikah: "…at the **Nikah** of…"

**Names:** "RAMSHA *with* UMER" (bride's side) or "UMER *weds* RAMSHA"; then "son of / daughter of [Rank] [Father's name]".

**Verse:** Surah Ar-Rum 30:21: وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً
*"And among His signs is that He created for you from yourselves mates, that you may find tranquillity in them; and He placed between you affection and mercy."*

**Dua:** بَارَكَ اللّٰهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ, *"May Allah bless you both, shower His blessings upon you, and unite you in goodness."*

**Urdu accents:**
- بارات (Barat)
- ولیمہ (Walima)
- مہندی (Mehndi)
- نکاح (Nikah)
- دعوت نامہ (invitation)
- شادی مبارک (congratulations)
- ان شاء اللہ (Inshaa'Allah)

**Teaser preview, which keeps the details hidden:**
- *Title:* "Ramsha & Umer · Barat Invitation 💍"
- *Description:* "With the blessings of Allah, a special day awaits ✨ Tap to open the doors and discover when and where we celebrate. Your presence would mean the world to us 🤍"
- *Image line:* "✦ OPEN TO REVEAL THE DATE ✦ / the doors are waiting for you…"

**Playful calls to action:**
- "So… when is it? 🤭 Scratch the gold card below to find out ↓"
- "Scratch to reveal"
- "Tap to begin · best with sound on"

**Closing:**
- "Your presence and prayers will be our most cherished gift."
- "With love, [Hosts] and family"

**WhatsApp message to send with the link:**
> Assalam-o-Alaikum! 🌙 With great joy, we invite you and your family. Please open your invitation here:
> https://barat.umermasood.com/?to=Khala%20Nasreen
> (best with sound on 🔊)

---

## 9. Client intake questionnaire
Send this as a form or WhatsApp checklist before starting. Each item maps to the config in [§4.3](#43-config-schema).

**People:**
1. Which side is sending it (bride's or groom's family)?
2. Bride's and groom's names as they should appear (first names only, or full names?)
3. Hosts' exact names and titles (e.g. "Mr. & Mrs. Muhammad Rafiq")
4. Parentage lines: "son of / daughter of", with rank or title (e.g. "Group Captain Masood Hussain")
5. Monogram initials

**Events:**

6. Which events: Mehndi / Nikah / Barat / Walima / Dholki? One invitation per event, or combined?
7. Date and start time for each, plus end time if it should show

**Venue:**

8. Venue name, area/city, and a Google Maps link

**Contact:**

9. Phone numbers for queries; RSVP needed (yes/no, and how)?

**Look and feel:**

10. Theme (show 3–4 options) and colour preferences
11. Opening style: palace doors / wax-seal envelope / curtain / arch fly-through
12. Religious and cultural elements: Bismillah, verse, dua, Urdu lines

**Media:**

13. Photos: couple (or hands and rings only), venue, save-the-date; originals, not screenshots
14. Music: their own file or video, a track name, or none. Any platform outro to trim?

**Sharing:**

15. Personalised links: list of guest names to generate
16. Domain: a free link, or their own domain or subdomain (DNS access needed)
17. What to hide in the WhatsApp preview (date, venue)?

**Logistics:**

18. Deadline for sharing; number of revision rounds included

---

## 10. Delivery and hosting playbook
**1. Repository**
- Create one repository (or folder) per client from the template.
- Fill in `invite.config.js`, add media, and generate the preview image (`node tools/make-og.js`).

**2. Hosting**
- GitHub Pages, set to deploy from `main` (root).
- The repo's **default branch must be `main`**.
- In Settings → Pages, pick the source (*Deploy from a branch* or *GitHub Actions*), then tick **Enforce HTTPS**.

**3. Custom subdomain**
1. Add a `CNAME` file containing `barat.example.com`.
2. In Cloudflare DNS, add **CNAME** `barat` → `<user>.github.io`, with Proxy status **DNS only (grey cloud)**.
3. Update `og:url`, `og:image` and `canonical` to the new domain.

**4. Preview check**
- View the page with an OG checker such as opengraph.xyz.
- Then test in WhatsApp with a **fresh URL** (`/?invite`), waiting 2–3 s for the card before sending.

**5. Cache-busting on every change**
- Bump `?v=` on the CSS/JS tags.
- If the preview image changes after sharing, **rename the image file**.

**6. Personalised links**
- `https://event.domain/?to=Name%20Here`, one per family.
- Generate them in a spreadsheet: ="https://…/?to="&ENCODEURL(A2).

**7. Handover message**
- The general link, a list of personalised links, the downloadable card, and a "how to send" tip.

---

## 11. QA checklist before handing over
- [ ] Every name, title, date, time and venue matches the intake form (read them back to the client).
- [ ] The countdown and calendar times are correct in the local time zone (Pakistan = UTC+5).
- [ ] Directions open the exact pin (place_id).
- [ ] Music starts on the first tap and fades in at the doors; no platform outro; the mute button works.
- [ ] Tested on a real Android phone (Chrome) and an iPhone (Safari), with the sound switch on.
- [ ] Reduced-motion mode is readable and opens with one tap.
- [ ] The scratch card reveals by finger; the fireworks are subtle; the download saves an image.
- [ ] The WhatsApp preview shows the image, title and teaser on a fresh link.
- [ ] No placeholder text; no credits unless the client wants them.
- [ ] Lighthouse mobile: Performance ≥ 85, Accessibility ≥ 95. The original scored 95/100/100.
- [ ] HTTPS enforced; old links redirect.

---

## 12. Agency business plan
### 12.1 Positioning
> **Cinematic digital wedding invitations for Pakistani and South Asian weddings, delivered on WhatsApp in 48 hours.**

What sets it apart from static e-cards and generic templates:
- film-like openings
- personalised guest names
- scratch-to-reveal moments
- a downloadable status card
- your own domain
- Islamic and Urdu touches done respectfully

### 12.2 Packages
Suggested starting points in PKR; validate them against local competitors and adjust.

| Package | Includes | Suggested price |
|---|---|---|
| **Classic** | 1 event, choice of 3 themes, names/date/venue/map/calendar, music, WhatsApp preview, free link | Rs 4,000 – 7,000 |
| **Royal** (best seller) | Everything in Classic + cinematic doors opening, scratch-to-reveal, fireworks, story photos, downloadable status card, 50 personalised links | Rs 10,000 – 18,000 |
| **Signature** | Everything in Royal + custom theme or colours, custom subdomain setup, unlimited personalised links, multi-event (Mehndi/Nikah/Barat/Walima) hub, 3 revision rounds | Rs 25,000 – 45,000 |
| **Add-ons** | Extra event (+Rs 3–5k), rush 24 h (+30%), custom monogram, video-to-music edit, Urdu-first version, printed QR card design | — |

**For overseas Pakistanis** (UK, UAE, USA, Canada), price in USD/GBP: roughly $49 / $99 / $199.

### 12.3 Sales process
1. An Instagram DM or WhatsApp click-to-chat (a link in bio).
2. Send a demo link and the package menu.
3. 50% advance (bank transfer, JazzCash, Easypaisa); the intake form ([§9](#9-client-intake-questionnaire)).
4. A first draft link within 24–48 h.
5. Revisions, limited by package.
6. Balance paid, then final links and handover.
7. Ask for a testimonial and a screen recording for Instagram, with permission.

### 12.4 Operations
- **Turnaround:** 48 h standard; 24 h rush.
- **Revisions:** 2 rounds included. Beyond that, charge per round.
- **Tools:**
  - a template repository
  - this playbook
  - Claude Code for customisation
  - GitHub Pages (free hosting)
  - Cloudflare (domains)
  - Playwright (screenshots and preview images)
  - ffmpeg (music)
- **Unit economics:** hosting is free, and a domain is optional (client-owned or about $10/yr). The main cost is time: aim for **under 2 hours per Royal order** once templated.

### 12.5 KPIs
Track:
- DMs per week
- demo → paid conversion (target 25–35%)
- average order value
- turnaround time
- revisions per order
- referral share
- Instagram saves and shares per reel

---

## 13. Instagram growth plan
**Profile**
- **Handle ideas:** @dawatnama.digital, @shaadi.scrolls, @invite.cinema.pk, @nikahnama.studio. Check availability.
- **Bio:** "Cinematic digital wedding invitations 💍 Barat · Walima · Mehndi · Nikah | Delivered on WhatsApp in 48h | Pakistan & worldwide 🌍 | DM 'INVITE' for demo"
- **Highlights:** Demos, Packages, How it works, Reviews, Mehndi, Walima, Overseas.

**Content pillars**, with a format for each:
1. **The reveal reel (the hero format).** A screen recording on a phone: tap to begin, the doors open, the names cascade, then a finger scratching the date and fireworks. 15–25 s, trending audio or the couple's track. Hook text: "Your guests will open THIS 👀".
2. **Before vs after.** A boring static e-card next to our cinematic version.
3. **Feature spotlights.** Scratch-to-reveal, guest-name personalisation, the downloadable status card, the WhatsApp preview.
4. **Theme drops.** "New theme: Emerald Durbar 💚", one per week.
5. **Behind the scenes / how it's made.** Short process clips.
6. **Testimonials and real reactions,** with permission: guests' reactions and the couple's messages.
7. **Wedding-season tips.** "What to write on your Barat card", "Mehndi invite wording in Urdu", "How to send invitations on WhatsApp politely".

**Cadence:** 4 reels a week in wedding season (Oct–Mar, plus pre-Eid peaks), 2–3 stories a day, 1 carousel a week.

**Hashtags,** a mix by size: #pakistaniwedding #shaadi #barat #walima #mehndi #nikah #digitalinvitation #weddinginvitation #eInvite #desiwedding #islamabadwedding #lahorewedding #karachiwedding #weddingcardsdesign #shaadiseason

**Growth tactics**
- **Collaborate** with wedding planners, photographers, venues, mehndi artists and bridal boutiques: offer a referral commission (10–15%) or co-branded demos.
- **Demo links** with a "Try it on your phone" CTA. The interactivity sells itself.
- **Seasonal offers:** "Book Walima with Barat and save 20%".
- **UGC:** offer a discount for permission to post the couple's reveal.
- **Paid boosts** on the top reels, targeted at engaged couples in PK and the diaspora (UK/UAE/US/CA).

---

## 14. Productising: from one-off to template engine
**1. Extract a template repo** from this project. Placeholders in `invite.config.js` stay the single source of truth.

**2. Make themes data, not code.** A `themes/` folder of CSS variable files plus SVG motif sets (door style, frame, skyline, particles).

**3. Make modules toggleable** in config:
```js
features: { approach: true, scratch: true, fireworks: 'subtle', hearts: true,
            photos: true, map: true, download: true, rsvp: false }
```

**4. Multi-event support.** An `events: []` array, with one page per event or a hub with tabs.

**5. A generator script:**
- `npm run new-client -- --name "ramsha-umer"` copies the template.
- It prompts for the [§9](#9-client-intake-questionnaire) fields.
- It writes the config, renders the preview image and optimises the photos (WebP).
- It extracts the music from a video (ffmpeg).

**6. One-command deploy.** One repo per client, or a monorepo with per-client folders on subdomains (`client.youragency.com`).

**7. A personalised-link generator.** CSV of guest names → a list of links, plus a WhatsApp message template.

**8. Later:**
- a self-serve web form that fills the config
- payments
- a client dashboard that shows opens per personalised link (needs simple analytics; respect privacy)

---

## 15. Legal, rights and privacy
- **Music.**
  - Copyrighted songs on a public page carry risk. Prefer royalty-free tracks, licensed music, or the client's own recordings, and get written confirmation from the client.
  - Avoid embedding YouTube with a hidden player: it's against YouTube's policies.
- **Photos.**
  - Use only client-supplied or properly licensed images (Unsplash and Pexels licences allow commercial use).
  - Venue photos scraped from social media belong to the venue: ask permission or get them from the client.
- **Portfolio use.** Get explicit permission before showcasing a couple's names, photos or phone numbers. Otherwise use dummy couples ("Ayesha & Hamza").
- **Personal data.**
  - Guest names in `?to=` links are visible in the URL.
  - Don't publish guest lists.
  - Contact numbers on public pages are visible to anyone with the link.
  - Offer the option to omit them.
- **Domains.** Prefer the client's own domain, or a subdomain of yours that you'll keep live until after the wedding (state how long in the package, e.g. 12 months).
- **Respect religious content.** Double-check Arabic text and verse references with the client or a knowledgeable person.

---

## 16. Prompt kit for the new project
**System / context prompt:**
> You are the lead designer-developer for a digital wedding invitation agency serving Pakistani and South Asian families. Use the attached playbook (`wedding-invitation-playbook.md`) as ground truth for the product, the architecture, the lessons learned and client taste. Defaults: mobile-first, WhatsApp-first, one tap for guests, subtle cinematic motion, a curiosity-driven preview that hides the date and venue, Islamic and Urdu touches, a version-stamp on assets, and a query-free OG image. Always run the intake questionnaire (§9) before building, and the QA checklist (§11) before delivery.

**Kick-off prompts:**
- "Create a reusable template repo from the Ramsha & Umer invitation per §14, with `features` toggles and a themes folder."
- "Build theme #2 'Emerald Durbar' using the design system in §7."
- "Write a `new-client` generator script that asks the §9 questions and outputs a ready site."
- "Create 10 Instagram reel scripts and captions from §13 for launch week."
- "Draft the agency's packages page and a WhatsApp auto-reply using §12."
- "Make a multi-event version (Mehndi, Nikah, Barat, Walima) with a hub page."

---

## 17. Open items on the original project
- [ ] Tick **Enforce HTTPS** in GitHub → Settings → Pages (barat.umermasood.com).
- [ ] Confirm the WhatsApp preview image shows on a fresh link (`/?invite`).
- [ ] Optional: a sharper photo of the Signature Marquee entrance (the frame currently shows the stage).
- [ ] Confirm the trimmed soundtrack sounds right.
- [ ] Ask Ramsha & Umer for permission to use the invitation as a portfolio demo (or create an anonymised copy).
