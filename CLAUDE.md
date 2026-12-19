# CLAUDE.md

Working notes for this repo. See README.md for the overview.

## Basics

- Static site, no build step. Edit files in `dist/` directly; that folder is exactly what gets deployed.
- Preview: `python3 preview.py` → http://127.0.0.1:8765/
- Deploy: push to `main`; `.github/workflows/pages.yml` publishes `dist/` to https://priyank105.github.io/pharma/, which redirects to the custom domain https://ariveyaglobal.in/. The repo is **public**. If a deploy fails with "No artifacts named github-pages", it's a transient GitHub error: `gh run rerun <id>`.
- Git remote uses the `priyank105` GitHub account. `gh` on this machine has several accounts logged in; if push fails with "Repository not found", run `gh auth switch -u priyank105`.

## Conventions

- Corporate pages use `<body class="corporate">` and load `style.css` → `corporate.css` → `site.js` → `corporate-motion.js`, in that order.
- The `/* ---- Polish (Nov 2026) ---- */` section near the end of `corporate.css` and the sections after it hold the latest additions (sticky header, product cards, footer, mobile fixes).
- `dist/` holds only the live site. The old sample designs (`trade-desk/`, `redesign/`, `export-hub/`, the enquiry variants and early home concepts), the unused translation scripts and the old fruit images were removed in Dec 2026; they are in git history if ever needed.
- Write the brand as **AriVeya** (never ARIVEYA), including the header/footer wordmark. Inside uppercase labels (`.eyebrow`, `.bn-contact-brand`) wrap the name in `<span class="nm">AriVeya Global</span>` so it keeps its casing.
- The header, footer and nav markup is copied into every page (no templating). Change all corporate pages together; a small Python script with `re.sub` over `dist/*.html` is the practical way.
- Content must stay factual and follow the business's content document (product names, features, markets, contact). Don't invent certifications, volumes, clients or destinations. The old Nexwa registrations (MSME, GST, APEDA, IEC, Maharashtra Chamber) were removed from the main site in Dec 2026 because the new content doesn't list them; only re-add them if the business confirms they apply to AriVeya.
- The main corporate pages were generated in Dec 2026 by a one-off Python script (not kept in the repo). Edit the HTML directly now.

## Gotchas

- Enquiry emails: the form in `enquiry.html` posts to a Google Apps Script web app set in its `data-endpoint` attribute (`apps-script/enquiry.gs`, setup in `apps-script/README.md`). With no endpoint, `site.js` falls back to a `mailto:` draft. Keep the request `application/x-www-form-urlencoded`: Apps Script can't answer a CORS preflight, so JSON bodies would fail.

- Contact email is `info@ariveyaglobal.in` and the website `www.ariveyaglobal.in` (not `.com`). The footer has no WhatsApp link; its contact lines use `.ft-i ft-pin|ft-mail|ft-phone` classes for the gold CSS-mask icons.
- Back to top: the footer's `.to-top` link is `position:fixed` bottom-right and `site.js` adds `.show` after 300px of scroll. In headless test captures, dispatch a `scroll` event manually and disable transitions, or it stays invisible.
- CSS multi-background gotcha: a plain colour is only valid in the last layer. For gradient borders use `background:linear-gradient(#fff,#fff) padding-box, linear-gradient(...) border-box` (as on `.bn-cards a` and `.value-icon`), not `#fff padding-box, ...`, or the whole declaration is dropped.
- Home product cards (`.bn-cards`) use the official product names and sentence-case taglines with US spelling (color, flavor), matching the content document and the rest of the site.
- `site.js` assumes `.menu` and `#navigation` exist on every page; without them it throws and the form handler never attaches.
- The `?product=` preselect in `site.js` reads `quote.elements.product.options`, so it only works with a `<select name="product">`.
- The home hero is the business's banner artwork with its baked-in text removed: `../logo/banner-background.swift` blurs and hazes each text area of the banner (`~/Downloads/pharma-docs`) into `banner-bg.jpg` / `banner-bg@2x.jpg`, and the page lays real HTML text over those spots (`.bn-head`, `.bn-lede`, `.bn-goodness`, `.bn-script`, `.bn-hull`, `.bn-tag`). Positions are % of the 1280×446 image and sizes are `cqw`, so the overlay scales with the image; under 900px the text drops out of the image into normal flow. If you change a patch rectangle in the Swift script, re-check the matching overlay. The full logo (`logo-full.png`, `.bn-logo`) sits in the hero's left side as in the artwork; on phones (≤900px) it is shown centred above the headline instead. To avoid showing the logo twice, `corporate-motion.js` adds `body.hero-visible` while that hero logo is below the header, and CSS hides the header logo then (desktop and phones). The toggle runs directly in the scroll handler, not via requestAnimationFrame, which headless test captures don't run. Also, the banner's "Mumbai, India" is not used; the site says Lalitpur, per the content doc. Flags in `flags/` (home page "Global Markets We Serve") are 96×96 WebP squares made from flagcdn.com's `h240` PNGs, shown at 32px as circles: centre-cropped, except USA, Malaysia, Oman, UAE, Singapore and South Africa (cropped from the left edge, to keep the stars/emblem/bar/chevron) and Qatar (x=90). They used to be 32px crops from the banner and looked blurry on Retina screens.
- Images: pages use WebP (`*.webp`, product photos also `*-640.webp` via `srcset`); the `.jpg` files stay only as `og:image` share images, and `logo-full.png` as the logo in the home page's Organization JSON-LD. When adding or replacing a photo, make the WebP with `cwebp -q 72 -m 6` (and `-resize 640 0` for the small one). Don't add `width`/`height` attributes to images: `style.css` sets `img{width:100%}` without `height:auto`, so they would stretch.
- SEO: every page head has a canonical URL on `https://ariveyaglobal.in/`, Open Graph tags, and JSON-LD (Organization + WebSite on the home page, BreadcrumbList elsewhere). A new page also needs adding to `sitemap.xml`. Favicons are `favicon-48.png` and `apple-touch-icon.png`.
- Analytics: Google Analytics 4 (`G-V33W4KQB66`) is loaded directly with gtag.js in every page's `<head>`, right after `<meta charset>` (no Tag Manager: the GTM container is in a Google account we don't use). Before it come Consent Mode defaults: analytics denied in the EEA/UK/CH until the visitor accepts, granted elsewhere; ad storage always denied. `site.js` shows the consent banner to `Europe/*` time zones, stores the choice in `localStorage['analytics-consent']`, and sends GA4 events `enquiry_submit` (product, destination) and `contact_click` (contact_method email|phone|whatsapp, link_url) via `gtag('event', …)`. A new page needs the same `<head>` block.
- Fonts are self-hosted in `dist/fonts/` (Latin subset woff2 from Google Fonts: DM Sans and Playfair Display as variable fonts, Marcellus, Satisfy); the `@font-face` rules are at the top of `style.css`, and each page preloads `fonts/dm-sans.woff2`. Don't add Google Fonts `<link>`s back: they would also send European visitors' data to Google before consent.
- `privacy.html` describes the enquiry form, Google Analytics/consent and hosting; its `[data-consent-reset]` button reopens the consent banner. Keep it in step if the form fields, analytics or hosting change. Every footer links to it.
- `404.html` is served by GitHub Pages for any missing path, including nested ones, so it uses root-relative URLs (`/style.css`, `/products.html`) and has `noindex`. It isn't in the sitemap.
- Logos: `logo-full.png` (full lockup) and `logo.png` (symbol only, used in header, footer and favicon) come from the business's logo JPEG via `../logo/logo-from-jpeg.swift`, which keys the white background out to transparency.
- Mobile: pages must fit down to 280px wide with no sideways scroll. Grid columns that hold text need `minmax(0,1fr)` (plain `1fr` won't shrink below its content), and avoid `white-space:nowrap` / `flex-wrap:nowrap` rows on phones.

## Checking visual changes

Headless Chrome screenshots work well:

```bash
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$C" --headless=new --hide-scrollbars --virtual-time-budget=4000 \
  --window-size=1440,3000 --screenshot=out.png http://127.0.0.1:8765/index.html
```

- `--virtual-time-budget` lets entrance animations finish; without it, sections look faded.
- Headless Chrome won't render narrower than about 500px. For a 390px mobile check, load the page in a 390px-wide `<iframe>` inside a temporary wrapper page, and delete the wrapper afterwards. An iframe doesn't behave exactly like a phone; for a true check use Chrome's DevTools protocol (`Emulation.setDeviceMetricsOverride` with `mobile:true`, e.g. from a Node script) and compare `document.documentElement.scrollWidth` with the width.
- `loading="lazy"` images sometimes show blank in captures; that's a capture timing issue, not a bug.
