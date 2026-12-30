# Leeds Intelligence Society

The website for [leedsintelligencesociety.com](https://leedsintelligencesociety.com): the home of the Leeds Civic Papers, sourced and costed proposals for Leeds from the Leeds Intelligence Society.

Plain HTML, CSS and JavaScript. No framework, no database and no logins. The `public/` folder is the website; the generated pages in it are committed, so it deploys with no build step.

```
public/
  index.html          Home: the Civic Papers (generated from src/home.html; do not edit by hand)
  contact/index.html  Contact the author
  about/index.html  About the Society
  privacy/index.html  Privacy notice
  404.html            Not-found page
  assets/civic-paper.css  All styles: the papers, the models, the home page and the other pages
  assets/home.js      The home page's "Follow the papers" form (Formspree)
  assets/contact.js   The contact form (Formspree)
  assets/leeds-in-pencil.webp  Home page drawing (made by scripts/make-pencil.py)
  assets/leeds-park-in-pencil.webp  About page background, wide; -tall.webp is the phone version (both made by scripts/make-park.py)
  assets/social-card.png       Link preview image
  _headers            Security headers and caching (Cloudflare)
  robots.txt, sitemap.xml, favicon.svg
src/home.html         The home page's source, with {{papers}}, {{n:<subject>:<key>}} and {{figure:<subject>:<name>}} tokens
src/art/leeds-at-dusk.webp  The original artwork the drawing is made from
wrangler.jsonc        Cloudflare Workers static-assets config
```

## Forms

Both forms post to Formspree. Submissions are sent with `fetch`; without JavaScript they still post directly. Formspree's `_gotcha` honeypot is included.

- `#follow-form` on the home page: "Follow the papers". Email when a new paper is published or a paper changes its recommendation. The consent wording is recorded with each submission.
- `#contact-form` on `/contact/`: for officials, researchers, press and anyone with evidence or a correction. Also takes privacy requests (`/contact/?purpose=privacy`).

## The home page

`npm run build` writes `public/index.html` from `src/home.html` with `scripts/build-home.mjs`. It makes one card per paper in `scripts/papers.json`, taking the commitment and status from the paper's source and the version and "facts checked" date from its model, so a fact-watch change reaches the home page with the next build. Figures on the home page are marked `data-check` and checked with the papers'.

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
scripts/responses.json                Every decision sought and map check, with its status; edit it when a reply arrives
scripts/build-responses.mjs           Builds public/responses/ from it (part of npm run build)
scripts/test-models.mjs               Tests every model across its inputs: finite results, directions, share links, map evidence
scripts/check-watch.mjs               Checks every watch list is complete and covers every source behind the model's inputs
public/<subject>/figures.json         Every figure the paper prints, so a changed input shows as a diff (generated)
```

After changing a paper or its model:

```
npm run build          # builds every paper, writes the CSVs and figures.json, checks every figure against its model,
                       # runs the model tests and checks the fact-watch lists
npm run check          # the checks alone
npm run pdf            # re-renders every PDF (needs Python Playwright and Chromium)
npm run pdf -- warmth  # one paper only
```

`{{n:a.shareTen}}` inserts a figure from the model (scenario `a`, field `shareTen`), so the paper cannot drift from the model. `{{cite:fp-2026,ehs}}` inserts numbered references from the `SOURCES` list. The build fails if any token is unfilled, any source id is unknown, or any listed source is never cited.

To add a paper: add it to `scripts/papers.json`, create the files above, add it to the "Regarding" list in `public/contact/index.html` and add it to `sitemap.xml`. The home page lists it automatically. `CLAUDE.md` lists what a finished paper needs.

The generated files are committed, so Cloudflare still deploys without a build step.

## Adding a page

Create `public/<name>/index.html`, link `/assets/civic-paper.css`, copy the site bar and the `#rose` SVG symbol from `privacy/index.html`, and add the URL to `sitemap.xml`.

## Artwork

The home page drawing is made from an original illustration of Leeds at dusk (`src/art/leeds-at-dusk.webp`): the Town Hall, the Corn Exchange and Victorian brick above the River Aire, joined by threads of light. `python3 scripts/make-pencil.py` turns it into a pencil drawing on white. It is an artistic imagining, not a geographically exact view.
