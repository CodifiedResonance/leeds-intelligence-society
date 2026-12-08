# Leeds Intelligence Society

The website for [leedsintelligencesociety.com](https://leedsintelligencesociety.com): a free, in-person society for people building with AI in Leeds.

Plain HTML, CSS and JavaScript. No framework, no build step, no database and no logins. The `public/` folder is the website.

```
public/
  index.html          Home: the founding chapter
  privacy/index.html  Privacy notice
  404.html            Not-found page
  assets/site.css     All styles
  assets/site.js      Form submission (Formspree) and the share button
  assets/leeds-at-dusk.webp  Hero artwork
  _headers            Security headers and caching (Cloudflare)
  robots.txt, sitemap.xml, favicon.svg
wrangler.jsonc        Cloudflare Workers static-assets config
```

## Forms

Both forms post to Formspree. The endpoints are the `action` attributes on the two `<form>` elements in `public/index.html`:

- `#form-join`: "Join the gathering" (consent to society updates is recorded with each submission)
- `#form-support`: "Offer support" (also handles privacy requests)

Formspree's `_gotcha` honeypot is included. Submissions are sent with `fetch`. Without JavaScript the forms still post directly to Formspree.

## Deploying on Cloudflare

Either option works with no build command:

- **Workers (recommended):** connect this repo in Workers & Pages → Create → Import a repository. Leave the build command empty. Cloudflare reads `wrangler.jsonc` and serves `./public`.
- **Pages:** build command *(none)*, output directory `public`.

Then add `leedsintelligencesociety.com` as a custom domain.

## Run locally

```
npx serve public
```

or open `public/index.html` directly (forms need a real server to post).

## Civic Papers

Each proposal is published as a Civic Paper: a paper at `/<subject>/` and an open model at `/<subject>/model/`, sharing the template in `public/assets/civic-paper.css`.

| No. | Paper | Subject folder |
| --- | --- | --- |
| 01 | *The Leeds Water Guarantee* | `water` |
| 02 | *The Leeds Warmth Guarantee* | `warmth` |
| 03 | *The Leeds Review Guarantee*, with the Leeds algorithm map; adapted from CH-002, Codified Resonance | `review` |

Every paper has the same parts, named by its subject (`water`, `warmth`):

```
src/papers/<subject>.html             The paper's source, with {{cite:…}}, {{n:…}} and {{figureN}} tokens
src/papers/<subject>.watch.json       Time-sensitive claims for the weekly fact watch
public/assets/<subject>/model.js      The model: inputs, sources, evidence register, calculations
public/assets/<subject>/model-page.js The interactive model page
public/<subject>/index.html           Built paper (generated; do not edit by hand)
public/<subject>/model/index.html     The model page
public/<subject>/*.pdf, *.csv         Generated PDF and evidence register
scripts/<subject>-values.mjs          Turns {{n:…}} keys into figures, and draws the paper's figures
scripts/papers.json                   The list of papers the build, check and PDF scripts run over
```

After changing a paper or its model:

```
npm run build          # builds every paper, writes the CSVs, then checks every figure against its model
npm run pdf            # re-renders every PDF (needs Python Playwright and Chromium)
npm run pdf -- warmth  # one paper only
```

`{{n:a.shareTen}}` inserts a figure from the model (scenario `a`, field `shareTen`), so the paper cannot drift from the model. `{{cite:fp-2026,ehs}}` inserts numbered references from the `SOURCES` list. The build fails if any token is unfilled, any source id is unknown, or any listed source is never cited.

To add a paper: add it to `scripts/papers.json`, create the files above, add it to the "Regarding" list in `public/contact/index.html`, link it from the home page and add it to `sitemap.xml`. `CLAUDE.md` lists what a finished paper needs.

The generated files are committed, so Cloudflare still deploys without a build step.

## Adding a page

Create `public/<name>/index.html`, link `/assets/site.css`, copy the `#rose` SVG symbol from the top of `index.html` for the wordmark, and add the URL to `sitemap.xml`.

## Artwork

The hero image is an original illustration of Leeds at dusk: the Town Hall, the Corn Exchange and Victorian brick above the River Aire, joined by threads of light. It is an artistic imagining, not a geographically exact view.
