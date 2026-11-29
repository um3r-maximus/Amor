# Ramsha's Barat: Cinematic Invitation

A mobile-first digital invitation from **Mr. & Mrs. Rafiq and family** to their relatives and
friends for Ramsha's **Barat**. Guests open a link (usually from WhatsApp), tap **once** on the
"Tap to begin" seal, and everything else plays by itself:

1. **Prelude**: night ambience, a gold thread, and the Bismillah written right to left; then film-style
   title cards ("Mr. & Mrs. Rafiq present… an evening under the stars… for [guest]").
2. **Approach shot**: from the starry sky through clouds, down to the palace and into its glowing doorway.
3. **The palace doors**: carved Mughal doors in a jali arch, with light breathing through the lattice. The R | U
   seal letters glow, then the seal splits as the doors swing open in 3D, and the camera pushes through the light.
4. **Night courtyard**: lanterns sway, a crescent moon and the palace skyline appear, and the names
   reveal letter by letter in gold foil while rose petals and gold dust drift down.
5. **Verse** (Ar-Rum 30:21), **One Promise** (hand-and-ring photos in arched frames),
   **The Barat** card (date, time, venue, live countdown, Add to Calendar, Directions),
   and a closing dua with a petal shower.

The music starts silently on that first tap and fades in as the doors open. There are controls for music and to pause animations.
People with "reduce motion" turned on get a calm, fade-only version.

---

## 1 · Fill in your details

Edit **`assets/js/invite.config.js`**. Every value in `[brackets]` is a placeholder:

| Field | What to put |
|---|---|
| `groom` | Groom's first name (also becomes the right half of the seal monogram) |
| `barat.start` | Date and time with the Pakistan offset, e.g. `"2026-12-26T19:00:00+05:00"` |
| `barat.end` | Rough end time (used only for the calendar entry) |
| `venue.name`, `venue.city` | Venue name and city |
| `venue.mapsUrl` | Google Maps share link (optional; otherwise "Directions" searches the name and city) |

## 2 · Music

The soundtrack is **"Blue – Yung Kai (Wedding Entrance Ver.)"**, piano by James Wong. It streams through
YouTube's official embedded player (`music.youtubeId` in the config). It starts when the guest taps the
seal, fades in, and a small "now playing" credit appears. The ♪ button mutes and unmutes it.

To use your own file instead, set `youtubeId: ""` and put the track at **`assets/audio/barat.mp3`**
(under about 3 MB; 128 kbps is plenty). A local file starts faster and plays the most reliably on iPhones.

## 3 · Publish on GitHub Pages

1. Merge this branch into `main`.
2. In the repo, go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The workflow `.github/workflows/pages.yml` deploys on every push to `main`.
   The site will be at **https://barat.umermasood.com/**

The custom domain comes from the `CNAME` file in the repo root, plus a DNS record in Cloudflare
(`CNAME barat → um3r-maximus.github.io`, set to *DNS only*). Old `um3r-maximus.github.io/Amor/` links redirect to it.
If the address ever changes, update `CNAME` and the `og:url`, `og:image` and `canonical` URLs in `index.html`.

## 4 · Share

- The general link opens with *"An invitation for our beloved family & friends"*.
- **Personalised link:** add `?to=` with the guest's name, e.g.
  `https://barat.umermasood.com/?to=Khala%20Nasreen`
  shows *"An invitation for Khala Nasreen & family"* on the doors.
  (Use `%20` for spaces.)

The WhatsApp preview image is `assets/img/barat-preview.jpg` (1200×630). It's linked with a plain address,
with no `?v=` on the end, because WhatsApp skips preview images whose address has a query. To restyle it, edit
`tools/og.html`, serve the repo (`python3 -m http.server 8765`) and run `node tools/make-og.js`. If you change the
image after sharing, also save it under a **new file name** and update the `og:image` tags. WhatsApp caches
previews per link, so a fresh file name makes it fetch the new image.

## After editing

GitHub Pages lets browsers cache scripts for about 10 minutes. After changing any file in `assets/css` or
`assets/js`, bump the `?v=` number on the `<link>`/`<script>` tags in `index.html` (e.g. `?v=9` → `?v=10`), so guests
always get the matching files.

## Preview locally

```bash
python3 -m http.server 8765
# open http://localhost:8765/
```

## Tech notes

- Plain static site: no build step. GSAP 3.12.5 and ScrollTrigger are vendored in `assets/vendor/`.
- All artwork (doors, frame, skyline, lanterns) is generated SVG in `assets/js/gate.js`.
- `assets/js/fx.js` is a canvas particle engine (stars, petals, gold dust). Its budget adapts to
  the device, and it stops when the tab is hidden or the guest pauses animations.
- The hero's parallax uses native CSS scroll-driven animations where supported, and stays static elsewhere.

## Credits

Photos (Unsplash License, free to use): Cansu Hangül, Daniel Gutko and Tai's Captures on
[Unsplash](https://unsplash.com). Fonts: Cinzel, Cinzel Decorative, Cormorant Garamond,
Pinyon Script, Amiri and Noto Nastaliq Urdu (Google Fonts, OFL).
