# Development guide

Technical notes for maintaining and deploying the site. For the business description, see `README.md`, for the pre-launch checklist, see `CONTENT.md`, and for the visual system of record — colors, type, components, guardrails — see `DESIGN.md` at the project root.

## Stack

- Astro static output, no client framework, no adapter, no CMS.
- Hand-written CSS with semantic theme tokens (`src/styles/theme.css`), one global stylesheet (`src/styles/global.css`) and the dry-stone layer (`src/styles/wall.css`).
- Fonts bundled locally via `@fontsource` (Young Serif display, Archivo working text).
- Copy lives in plain JSON files; templates read from `src/config.ts`.

## Run it locally

Requires **Node.js 24.x** (`.nvmrc` and `package.json` `engines` both pin it).

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # production build into dist/
npm run preview   # preview the production build
```

## What to edit

| File | What lives there |
| --- | --- |
| `src/config.ts` | Brand name, Take a Chef URL, contact email, WhatsApp number, site URL, service area, GA4 measurement ID, ImageKit URL endpoint |
| `src/data/site/hr.json` | All Croatian copy: home wall and formats, private dining, workshops, contact, process, included, menus, statement, FAQ, CTA, footer, gallery |
| `src/data/site/en.json` | All English copy |
| `src/data/images.json` | Every image URL, dimensions, and bilingual alt text |
| `src/data/gallery.json` | Gallery order and bilingual captions |
| `src/styles/theme.css` | The single theme: limestone, paper, iron ink, sun, olive field, type and spacing tokens |
| `src/styles/global.css` | Layout, type and components inherited from the first build |
| `src/styles/wall.css` | The dry-stone layer: home wall, format stones, pop-up strip and page-level overrides; loaded after `global.css` |

`CONTENT.md` lists every placeholder that must be replaced before launch. `DESIGN.md` holds the visual system of record — colors, type, components, and guardrails.

### Editing the menus

Menus live in `src/data/site/hr.json` and `en.json` under `menus.items`. Each menu has a `name`, a `description`, and `courses`. Each course has a `name` and an `options` array:

- **One option** renders as a set tasting course.
- **Two options** render side by side with the `menus.or` separator.

The private dining page picks `choiceNote` or `tastingNote` automatically: a menu with at least one two-option course gets the choice note, otherwise it gets the tasting note. The surrounding `menus` object also supplies the bilingual labels `selectLabel`, `or`, and `cta`. Add or remove menus freely — the tabs and panels follow the array length. Keep `hr.json` and `en.json` structurally identical.

#### Menu tabs

`src/components/PrivateDiningPage.astro` renders one `.menu-tab` button and one `.menu-panel` per menu. The first panel is visible; the rest carry the `hidden` attribute. An inline script in the same component:

- sets `aria-pressed` on the active tab;
- toggles `hidden` on the panels.

A `<noscript>` rule reveals every panel when JavaScript is unavailable.

#### Menu typography

- Headings: **Young Serif**, weight 400.
- Dish names (`.course__option`) and body copy: **Archivo**, weight 400.
- Course labels and the choice/tasting note: micro uppercase labels in `--ink-soft`.

### Editing the home wall and format stones

`src/components/HomePage.astro` renders the home wall from `hero` (project label, name, lead, booking note, day entries) and `formats` (`title`, `lead`, and three `items` with `key`, `title`, `text`, `cta`, `meta`). The three keys are `private`, `popup` and `workshops`; they map to `routes.privateDining`, `routes.popup` and `routes.workshops` in `src/config.ts`. Keep all three in the JSON; `workshopsVisible` in `src/config.ts` decides whether the workshops stone is rendered (see below).

The pop-up stone's `text` may contain a `{date}` token; the page fills it from `popupPage.dates[].iso`, formatted in the page language, so the stone and the pop-up page cannot disagree. Do not hardcode a date there.

The private dining stone is sun-filled by default (`format-stone--lead`). `wall.css` moves the sun to another stone on hover or keyboard focus with `:has`; when `:has` is unsupported the default state stands. Do not add a fourth format without also adding a route and a stone.

The home wall deliberately has no contact form. The only form on the site is the one on `/kontakt/`; private dining and workshops link to it.

### Editing the workshops page

`workshopsPage` carries only planning copy: `title`, `lead`, `statusLabel`, `statusNote`, `image`, three `steps`, and the interest prompt (`interestTitle`, `interestLead`, `interestNote`, `interestCta`). The page (`src/components/WorkshopsPage.astro`) must never print a date, price, format or capacity until those are confirmed. It carries no form; the interest block links to `/kontakt/`. When dates are real, add them to both JSON files and update this guide and `CONTENT.md`.

### Hiding the workshops

While the workshop programme is unplanned, the whole workshop surface is hidden from the public site. `workshopsVisible` in `src/config.ts` is the single switch: `false` (current) hides it, `true` publishes it.

When `false`:

- the workshops format stone is left out (`HomePage.astro`) and the wall renders two stones via `.format-stones--two` in `wall.css`;
- the header and footer drop the workshops link;
- `getContent()` in `src/lib/content.ts` swaps the affected copy for the `workshopsHidden` block in both site JSON files and drops the workshops contact topic;
- `/radionice/` and `/en/workshops/` are still built but carry `noindex` and stay out of the sitemap, so you can preview them by direct URL while the public site ignores them.

The workshop pages keep their own copy: `workshopsPage` is untouched. Flip the flag to `true` and rebuild to publish every surface at once.

### Editing the contact page

`/kontakt/` and `/en/contact/` render `src/components/ContactPanel.astro` with `page`, which turns its heading into the page h1. The form is the only one on the site: it posts to Web3Forms with the key from `src/config.ts`, keeps `id="kontakt"` (so `/kontakt/#kontakt` lands on it), and offers the email and Take a Chef fallbacks.

Opening the form is a required topic group, `contact.topics.label` plus `contact.topics.options` (four labels, three while workshops are hidden). The chosen label is submitted as `topic` and arrives in the email, which is how the chef knows whether an enquiry is about a dinner, a pop-up or a workshop. Keep exactly four options and keep them identical in shape across both languages; the labels double as the submitted values. `getContent()` removes the workshops option automatically while `workshopsVisible` is `false`.

The page copy lives in `contact.title`, `contact.lead`, `contact.note` and `contact.privacy`; `contactPage.metaTitle` and `contactPage.metaDescription` carry the metadata. Do not add a second form to private dining or workshops: both close with a `contact-prompt` block that links to `/kontakt/#kontakt`.

### Editing the pop-up page

The pop-up is one page, not a list: `/popup/` and `/en/popup/`, both rendered by `src/components/PopupPage.astro`. Everything the chef changes lives in `popupPage` in `src/data/site/hr.json` and `src/data/site/en.json`. Keep the two objects structurally identical.

- **Dates** — `popupPage.dates` is an array of `{ time, iso }`. Weekday and date are formatted from `iso` at build time in the page language by `src/lib/dates.ts`, so every printout (home hero stone, pop-up strip, format stone, pop-up page meta, menu card, reserve bar and WhatsApp message) follows a changed `iso` together. There is no hand-written date label; editing `iso` is the only date edit. Add more entries only if the same pop-up runs on several dates; the page stays one page.
- **Place and price** — `place`, `placeNote`, `price`, `priceUnit`, `priceNote`. The exact address is intentionally not printed; the note says it arrives with the confirmation.
- **Status** — `popupPage.status` is `"open"` or `"soldOut"`. `"soldOut"` swaps the reserve title, lead, every reservation button and note to the waiting-list copy.
- **Menu** — `menu.amuse`, `menu.courses` (three entries), and `menu.petitFour`. The amuse and petit four render as smaller “bite” rows around the three courses, so the menu still reads as 3 + 2.
- **Drinks** — `drinks.items` holds the two signature cocktails as `{ name, ingredients }`. The design expects exactly two; they stack in the rail beside the menu card. Keep both filled.
- **Text** — `booking`, `evening`, and `reserve` hold the button labels, notes, WhatsApp message templates (`{date}` is replaced with the date labels), and the email subject used in the fallback.
- **Reservations** — the number lives in `site.whatsapp.number` in `src/config.ts`, in international format with no `+`. The current number is set; if you clear it, every reservation link falls back to a prefilled email to `contactEmail`. `hasWhatsapp()` in `src/lib/content.ts` picks the link, the label, the note, the external-link cue, and the screen-reader “new window” text. Change the number and the copy follows.

### Adding or replacing a photo (ImageKit)

1. Upload the photo to the ImageKit dashboard (endpoint `https://ik.imagekit.io/oxl5wrbzy`). The file must be **≤25MP** — larger originals are rejected at delivery with `ELIMIT`.
2. Copy its URL and drop the `?updatedAt=…` suffix so stored URLs stay clean (the srcset builder drops it anyway).
3. In `src/data/images.json`: set `src` to the clean URL; set `full` to the same URL plus `?tr=w-<lightbox width>,h-<lightbox height>,q-auto` at the slot's aspect — these are the lightbox dimensions, larger than the display crop (for example, a 900×1125 slot uses a 1600×2000 lightbox); set `width`/`height` to the slot's display crop (keep an existing entry's values when swapping a photo in — the layout does not change); update `alt.hr` and `alt.en`.
4. If the image appears in the gallery grid, update its caption (hr + en) in `src/data/gallery.json` — grid items reference image keys, so the order never changes. To add a brand-new photo to the grid, append a `{ "image": "<key>", "caption": { "hr": "…", "en": "…" } }` object at the position you want; editing a caption alone only changes an existing item. Hero and OG-only images need no gallery edit.
5. `npm test && npm run build`, then confirm the page in the browser.

**Responsive images note:** `srcset` is derived in `src/lib/responsive.ts` — ImageKit entries get `?tr=w-…,h-…,q-auto` candidates, Unsplash entries keep their crop-param candidates, local single-resolution files get none. Stock photos stay on Unsplash and the chef's own photos go through ImageKit; the site ships no local image files.

### Theme tokens

There is one theme. Edit `src/styles/theme.css`:

- surfaces: `--ground`, `--ground-raised`, `--paper`, `--sun`, `--sun-deep`, `--field`
- ink: `--ink`, `--ink-soft`, `--on-field`, `--on-field-soft`
- accent: `--accent`, `--accent-deep` (iron states, not a second colour)
- rule: `--line`, `--line-strong`
- type: `--serif`, `--sans`, and the `--display` / `--heading` / `--lead` / `--body` / `--small` / `--micro` ramp
- layout: `--max`, `--gutter`, `--section-y`, `--header-h`

Components consume semantic tokens, never literal hexes. There is no palette switcher, no `data-palette`, and no `src/config.ts` palette entry. If the theme changes permanently, update the favicon (`public/favicon.svg`) and the front matter in `DESIGN.md` at the same time. See `DESIGN.md` for the contrast notes and the role of each color.

### Analytics and consent

The site loads Google Analytics 4 only after a visitor accepts. The measurement ID lives in `src/config.ts` → `site.analytics.measurementId`.

- The consent bar is `src/components/ConsentBanner.astro`, rendered by `src/layouts/BaseLayout.astro`. The **Cookie settings** button in the footer reopens it. The bar's close control is a refusal: it stores `denied`, loads nothing, and returns focus. On a phone the title is hidden so the bar stays short and does not cover the bottom of the page.
- The choice is stored in `localStorage` under `gusti-consent-v1` (`granted` or `denied`). If the policy or the scope of analytics changes, bump the key so visitors are asked again.
- Before consent there is no `googletagmanager.com` request and no `_ga` cookie. Rejecting stores `denied` and keeps the site cookie-free. Withdrawing after accepting deletes the `_ga*` cookies, sets `ga-disable-<id>`, and stops further hits.
- The tag is disabled in `astro dev` and on Vercel preview deployments. To test the real request, run `npm run build && npm run preview`; a local production preview counts as enabled. Clear the choice in DevTools with `localStorage.removeItem('gusti-consent-v1')`.
- The contact form fires a `contact_submit` event after a successful Web3Forms response. It sends `form_name` and `language`; it never sends the name, email, or message. Mark `contact_submit` as a key event in GA4 (Admin → Events → Key events).
- GA4 property settings: event data retention **14 months**, Google Signals **off**, and all data-sharing settings **off**. The code also sets `allow_google_signals: false` and `allow_ad_personalization_signals: false`.
- There is no GTM container and no marketing tag. Keep the consent gate in front of any future tag.

## Deploy to Vercel

The site is a plain static build — no server runtime, functions, or server-side rendering. `vercel.json` is required for `trailingSlash` and the bilingual 404 routes; it contains no functions or rewrites.

1. Push the repository to GitHub.
2. In Vercel: **Add New → Project → Import** the Git repository.
3. Framework preset: Astro (or "Other"). Build command: `npm run build`
4. Output directory: `dist`
5. Node version: `engines` in `package.json` pins `24.x`, which matches Vercel's current default. If the project was created with a different Node version, set it under Settings → General → Node.js Version.
6. Deploy. Every branch and pull request gets a preview deployment.
7. The production URL is `https://www.gustiizkuzine.com`, which is already the value in `astro.config.mjs` (`site:`) and `src/config.ts` (`url:`).

After connecting a custom domain, update the URL in `astro.config.mjs` (`site:`) and `src/config.ts` (`url:`), update `public/robots.txt`, then redeploy. Set the `www` host as the primary domain in Vercel and redirect the apex domain to it.

**Bandwidth note:** new photos go through ImageKit, which resizes and converts them on the fly, so upload the original and let the CDN do the work. Stock photos stay on Unsplash's CDN. The site now serves no local image files, so there is nothing in `public/images/` to compress by hand.

## Structure

```
src/
  components/        Header, Footer, HomePage, PrivateDiningPage, WorkshopsPage, PopupPage, GalleryPage, GalleryGrid, ContactPanel, LegalPage, ThankYouPage, NotFoundPage, CtaBand, Icon, Lightbox, ConsentBanner
  data/              Bilingual copy, image registry, gallery order
  layouts/           BaseLayout (head, fonts, SEO)
  lib/content.ts     Typed access to copy and images (hasWhatsapp, reservationHref)
  lib/responsive.ts  Responsive srcset derivation (ImageKit, Unsplash)
  pages/             HR and EN home, private dining, pop-up, workshops, contact, gallery, privacy policy and thank-you, plus 404
  styles/            Theme tokens (`theme.css`), the inherited stylesheet (`global.css`) and the dry-stone layer (`wall.css`)
public/              Favicon and robots.txt
docs/                Development guide
DESIGN.md            Visual system of record (colors, type, components, rules)
CONTENT.md           Launch checklist of every placeholder
```

## Notes

- Booking is intentionally external. The contact form submits to Web3Forms; there is no database or CMS to maintain.
- Pop-up reservations go to WhatsApp when `site.whatsapp.number` is set (it is), otherwise to a prefilled email. The privacy policy names WhatsApp as a separate controller. Nothing is stored on the site either way.
- The gallery lightbox is keyboard accessible (`Esc`, arrow keys) and closes on outside click.
- The menu fade and lightbox transitions are disabled automatically under `prefers-reduced-motion`; the sun's 240ms move between format stones is disabled too.
- Copy and photos are still being finalised; the chef's name is confirmed. See `CONTENT.md`; private dining pricing is quoted by Take a Chef, and the workshops page carries no price because there is no workshop to price yet.
