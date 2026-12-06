# AriVeya Global — website

Static marketing site for **AriVeya Global** ("Quality Without Borders"), an India-based exporter of turmeric, basmati rice, cumin seeds, dried red chillies, dehydrated onion and moringa powder. Content comes from the Dec 2026 content document (`Website design content.docx`).

Plain HTML, CSS and JavaScript — no framework, no build step. Everything that is served lives in `dist/`.

## Live site

Deployed with GitHub Pages on every push to `main`.

| Design | URL |
|---|---|
| Corporate (main site, all pages) | https://ariveyaglobal.in/ (custom domain; https://priyank105.github.io/pharma/ redirects there) |
| Sample: warm editorial | https://priyank105.github.io/pharma/redesign/ |
| Sample: dark modern | https://priyank105.github.io/pharma/export-hub/ |
| Trade Desk variant (all pages) | https://priyank105.github.io/pharma/trade-desk/ |

## Run locally

```bash
python3 preview.py
# → http://127.0.0.1:8765/
```

`preview.py` serves `dist/` and adds one endpoint, `POST /api/translate`, which proxies Google Cloud Translation. It only works when `GOOGLE_TRANSLATE_API_KEY` is set, and only on the local server — GitHub Pages is static.

## Project structure

```
nexwa/
├── preview.py                 # local server + translation proxy
├── .github/workflows/pages.yml  # deploys dist/ to GitHub Pages
├── .openai/hosting.json       # alternative hosting config (serves dist/)
├── apps-script/               # Google Apps Script that emails enquiries (enquiry.gs, appsscript.json, setup README)
└── dist/                      # the website
    ├── index.html             # home
    ├── about, products, quality, services, markets, enquiry .html
    ├── turmeric / basmati-rice / cumin-seeds / red-chilli / dehydrated-onion / moringa-powder .html
    ├── style.css              # base styles (all pages)
    ├── corporate.css          # corporate theme (main pages + trade-desk)
    ├── site.js                # mobile menu, enquiry form sending, back-to-top button
    ├── corporate-motion.js    # scroll reveal animations, header-logo toggle on the home banner
    ├── banner-bg.jpg, banner-bg@2x.jpg   # home banner artwork with its text removed
    ├── logo-full.png, logo.png           # full logo lockup, symbol-only logo
    ├── flags/                 # market flags (home page)
    ├── *.jpg                  # product photos
    │
    ├── redesign/              # sample 2: warm editorial home page
    ├── export-hub/            # sample 3: dark modern home page
    ├── trade-desk/            # full-site variant (extra trade-desk.css)
    ├── enquiry-brief/-desk/-studio.html   # enquiry page variants
    ├── harvest/trade.html (concepts.css), field/market.html (directions.css)  # early home concepts
    └── language.js, google-languages.js, language.css   # translation — not wired into any page yet
```

## Designs

| Design | Where | Style |
|---|---|---|
| **Corporate** | `dist/*.html` | Green and gold (from the logo), Playfair Display headings + DM Sans, card catalogue, full footer, sticky header |
| **Warm editorial** | `dist/redesign/` | Cream, turmeric and terracotta, Fraunces serif, numbered product list, photo mosaic hero |
| **Dark modern** | `dist/export-hub/` | Near-black with lime accent, Bricolage Grotesque + mono labels, bento product grid, order-flow card |
| Trade Desk | `dist/trade-desk/` | Green and cream variant of corporate, split hero |

The samples and Trade Desk still show the old fruit catalogue (grapes, bananas, pomegranates) and link to product/certificate pages that no longer exist in the main site.

## Enquiry form

The site stays static. The `#quote` form in `enquiry.html` (product, quantity, destination, packaging, specifications, contact) is posted by `site.js` to a Google Apps Script web app, whose URL is in the form's `data-endpoint` attribute. The script (`apps-script/enquiry.gs`) emails the enquiry to `info@ariveyaglobal.in` from the AriVeya Google account, with Reply-To set to the buyer, and the page shows a confirmation.

- If sending fails, or `data-endpoint` is empty, the form falls back to a pre-filled `mailto:` draft.
- Spam protection: a hidden `website` honeypot field, one enquiry per email address per minute, and at most 30 an hour (free Gmail allows about 100 script emails a day).
- Setup and redeploy steps: `apps-script/README.md`. After editing the script, redeploy as a **new version of the existing deployment** so the URL stays the same.

Product pages link to `enquiry.html?product=Turmeric` (etc.) to preselect the product.

## Deploying

Push to `main` — the `Deploy site to GitHub Pages` workflow uploads `dist/` and publishes it, usually within a minute. Check progress with:

```bash
gh run list -R priyank105/pharma -L 3
```

## Contact details used on the site

- Email: info@ariveyaglobal.in, ariveyaglobal@gmail.com
- Phone / WhatsApp: +91 90049 09849 (WhatsApp buttons on the home, About and Enquiry pages; not in the footer)
- Website: www.ariveyaglobal.in
- Lalitpur, India
