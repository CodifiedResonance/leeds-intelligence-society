# Leeds Intelligence Society: working in this repo

leedsintelligencesociety.com: the home of the Leeds Civic Papers. A static site: `public/` is the website, deployed by Cloudflare from `main` with no build step. Read `README.md` for the layout.

## Rules for every change

- No logins, databases or third-party scripts. Forms post to Formspree. `public/_headers` sets a strict Content Security Policy: no inline `<script>` code and no `style=""` attributes. Use the stylesheets and external scripts.
- The author's name is **Andrew Thomas** in every paper, citation, notice and piece of metadata.
- British English. Plain, direct sentences. No invented facts: every factual claim in a Civic Paper is cited.
- Generated files are committed (`public/index.html`, `public/<subject>/index.html`, the PDF, the CSV). Never edit them by hand. Edit the source (`src/home.html`, `src/papers/<subject>.html`) and run the build.
- The site is about the papers. The home page lists every paper in `scripts/papers.json` automatically; don't add events, membership or sponsorship to it.

## Civic Papers

A Civic Paper is a proposal for the city, published as:

1. `src/papers/<subject>.html`: the paper's source, built into `public/<subject>/index.html`. It uses the shared template `public/assets/civic-paper.css` and the same structure as No. 01: cover with status, version, date, author and "Facts checked"; tools row (PDF, print, cite, evidence CSV, model); summary; decisions sought, each addressed to the body that can take it; numbered sections; annexes for method, evidence register and sources; colophon with interests, status, licence and version history.
2. `public/assets/<subject>/model.js`: the model, with inputs, `SOURCES`, `REGISTER`, `VERSION` and `CHECKED`. Every figure in the paper comes from it through `{{n:…}}` tokens.
3. `public/<subject>/model/`: the interactive model page.
4. Contact links: the decisions box, the cite box, the colophon and the top bar each link to `/contact/?paper=<subject>`. Add the paper to the "Regarding" list in `public/contact/index.html` with `data-paper="<subject>"`.
5. `src/papers/<subject>.watch.json`: **required.** The time-sensitive claims in the paper, for the weekly fact watch, each with the model inputs it feeds. Every source behind a model input must be watched or listed as stable; `npm run check` enforces this. A paper without a watch list that passes the check is not finished.
6. An entry in `scripts/papers.json` and a `scripts/<subject>-values.mjs` that resolves its `{{n:…}}` keys and draws its figures. The shared scripts build, check and render every listed paper: `npm run build` and `npm run pdf`. The build also writes `public/<subject>/figures.json` (every printed figure, so a changed input shows as a diff) and runs the model tests (`scripts/test-models.mjs`) and the fact watch check (`scripts/check-watch.mjs`).

## Fact watch

Facts are re-checked every week by a scheduled task. The procedure is `docs/fact-watch.md`; the history is `docs/fact-watch-log.md`. Status facts are corrected automatically. Changes that would alter figures, the recommendation or a decision sought go to a `fact-watch/` branch for the author to review.
