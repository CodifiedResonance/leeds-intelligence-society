// Builds the home page, src/home.html -> public/index.html, from the papers listed in scripts/papers.json.
// Tokens:
//   {{papers}}             one card per paper: number, title, commitment, status, version, facts checked, links
//   {{count}}, {{Count}}   the number of papers, in words (lower case, or capitalised to start a sentence)
//   {{latest}}             the newest paper's number and title
//   {{figure:<s>:<name>}}  a figure from scripts/<s>-values.mjs
//   {{n:<s>:<key>}}        a value from scripts/<s>-values.mjs, checked by check-papers.mjs
// Run by `npm run build`, so a fact-watch change to a paper's version or date reaches the home page.
import { readFileSync, writeFileSync } from 'node:fs';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const PAPERS = JSON.parse(readFileSync(new URL('./papers.json', import.meta.url), 'utf8'));

const values = {};
const load = async s => (values[s] ??= await import(`./${s}-values.mjs`));

const cards = [];
for (const p of PAPERS) {
  const { VERSION, CHECKED } = await import(`../public/assets/${p.subject}/model.js`);
  const src = readFileSync(`src/papers/${p.subject}.html`, 'utf8');
  const commitment = src.match(/<b>The commitment\.<\/b>\s*([^<]+)<\/li>/)?.[1].trim();
  const status = src.match(/<span class="status">([^<]+)<\/span>/)?.[1].trim();
  if (!commitment || !status) throw new Error(`home: no commitment or status found in src/papers/${p.subject}.html`);
  cards.push(`<article class="pcard s-${p.subject}">
      <p class="pno">Civic Paper No. ${p.no}</p>
      <h3><a href="/${p.subject}/">${esc(p.title)}</a></h3>
      <p class="pcommit">${esc(commitment)}</p>
      <dl class="pmeta"><div><dt>Status</dt><dd>${esc(status)}</dd></div><div><dt>Version</dt><dd>${esc(VERSION)}</dd></div><div><dt>Facts checked</dt><dd>${esc(CHECKED)}</dd></div></dl>
      <p class="plinks"><a href="/${p.subject}/">Read the paper</a><a href="/${p.subject}/model/">${esc(p.model)}</a><a href="/${p.subject}/${p.pdf}">PDF</a></p>
    </article>`);
}

const last = PAPERS[PAPERS.length - 1];
let html = readFileSync('src/home.html', 'utf8')
  .replace('{{papers}}', cards.join('\n    '))
  .replaceAll('{{count}}', WORDS[PAPERS.length] || String(PAPERS.length))
  .replaceAll('{{Count}}', (w => w[0].toUpperCase() + w.slice(1))(WORDS[PAPERS.length] || String(PAPERS.length)))
  .replaceAll('{{latest}}', `No. ${last.no}, <a href="/${last.subject}/">${esc(last.title)}</a>`);

for (const m of [...html.matchAll(/\{\{figure:(\w+):(\w+)\}\}/g)]) {
  const { figures = {} } = await load(m[1]);
  if (!figures[m[2]]) throw new Error(`home: no ${m[2]} in ${m[1]}-values.mjs`);
  html = html.replace(m[0], figures[m[2]]());
}
for (const m of [...html.matchAll(/\{\{n:(\w+):([^}]+)\}\}/g)]) {
  const { value } = await load(m[1]);
  html = html.replace(m[0], `<span class="num" data-check="${m[1]}:${m[2]}">${value(m[2])}</span>`);
}

const left = html.match(/\{\{[^}]+\}\}/g);
if (left) throw new Error(`home: unfilled tokens: ${left.join(', ')}`);
writeFileSync('public/index.html', html);
console.log(`Built public/index.html with ${PAPERS.length} papers.`);
