// Builds every Civic Paper listed in scripts/papers.json from its template.
// For a paper with subject <s>:
//   src/papers/<s>.html             ->  public/<s>/index.html
//   public/assets/<s>/model.js      ->  SOURCES, REGISTER, STATUS, VERSION, CHECKED
//   scripts/<s>-values.mjs          ->  value(key) for {{n:key}} tokens, and figures for {{figureN}} tokens
//   REGISTER                        ->  public/<s>/<csv>
//   SYSTEMS (map papers, mapCsv)    ->  public/<s>/<mapCsv>: every rating with its evidence
//   every {{n:key}} figure          ->  public/<s>/figures.json, so any change to a published figure shows in a diff
//   VERSION and CHECKED             ->  the model page's printed version and date (public/<s>/model/index.html)
// Run: npm run build   (then npm run pdf to refresh the PDFs). Add one or more subjects to build only those.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const ROSE = `<svg class="sprite" aria-hidden="true"><defs><symbol id="rose" viewBox="0 0 100 100"><g id="petal"><path d="M50 48C35 39 25 29 30 19C34 11 44 13 50 20C56 13 66 11 70 19C75 29 65 39 50 48Z" fill="currentColor"/><path d="M48 39L50 27L52 39" stroke="#101616" stroke-width="1.2" fill="none"/></g><use href="#petal" transform="rotate(72 50 50)"/><use href="#petal" transform="rotate(144 50 50)"/><use href="#petal" transform="rotate(216 50 50)"/><use href="#petal" transform="rotate(288 50 50)"/><circle cx="50" cy="50" r="12" fill="#101616" stroke="currentColor" stroke-width="2"/><circle cx="50" cy="50" r="4" fill="#c8a775"/></symbol></defs></svg>`;

export const PAPERS = JSON.parse(readFileSync(new URL('./papers.json', import.meta.url), 'utf8'));

async function build(p) {
  const model = await import(`../public/assets/${p.subject}/model.js`);
  const { SOURCES, SRC, REGISTER, STATUS, VERSION, CHECKED } = model;
  const { value, figures = {} } = await import(`./${p.subject}-values.mjs`);

  const cite = ids => '<sup>' + ids.map(id => {
    const n = SRC[id];
    if (!n) throw new Error(`${p.subject}: unknown source id: ${id}`);
    return `<a href="#src-${n}" aria-label="Source ${n}">[${n}]</a>`;
  }).join('') + '</sup>';

  const register = () => {
    const rows = REGISTER.map(r => `<tr><td>${esc(r[0])}</td><td class="num"><b>${esc(r[1])}</b></td><td><span class="tag ${r[2]}">${STATUS[r[2]]}</span></td><td>${esc(r[3])}${r[4].length ? cite(r[4]) : ''}</td></tr>`).join('\n');
    return `<table><caption><b>Table B1.</b> Inputs to the model, with their status and source.</caption><thead><tr><th>Input</th><th>Value</th><th>Status</th><th>Basis</th></tr></thead><tbody>\n${rows}\n</tbody></table>`;
  };

  const sources = () => '<ol class="sources">' + SOURCES.map((s, i) => `<li id="src-${i + 1}"><b>${i + 1}</b><span>${esc(s[1])}. <a href="${esc(s[3])}">${esc(s[2])}</a>.<span class="url">${esc(s[3])}</span></span></li>`).join('') + '</ol>';

  // Every source must be cited somewhere, or it does not belong in the list.
  const template = readFileSync(`src/papers/${p.subject}.html`, 'utf8');
  const used = new Set([...template.matchAll(/\{\{cite:([^}]+)\}\}/g)].flatMap(m => m[1].split(',').map(x => x.trim())).concat(REGISTER.flatMap(r => r[4])).concat(model.EXTRA_CITED || []));
  const unused = SOURCES.map(s => s[0]).filter(id => !used.has(id));
  if (unused.length) throw new Error(`${p.subject}: sources never cited: ${unused.join(', ')}`);

  const shown = {};
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  let html = template
    .replaceAll('{{version}}', VERSION)
    .replaceAll('{{checked}}', CHECKED)
    .replaceAll('{{today}}', `<span data-today>${today}</span>`)
    .replace('{{rose}}', ROSE)
    .replace(/\{\{(figure\d+)\}\}/g, (_, name) => {
      if (!figures[name]) throw new Error(`${p.subject}: no ${name} in ${p.subject}-values.mjs`);
      return figures[name]();
    })
    .replace('{{register}}', register())
    .replace('{{sources}}', sources())
    .replace(/\{\{cite:([^}]+)\}\}/g, (_, ids) => cite(ids.split(',').map(x => x.trim())))
    .replace(/\{\{n:([^}]+)\}\}/g, (_, key) => { shown[key] = value(key); return `<span class="num" data-check="${key}">${shown[key]}</span>`; });

  // Give every body cell its column heading, so tables can stack into cards on phones.
  html = html.replace(/<table>([\s\S]*?)<\/table>/g, (whole, inner) => {
    const head = inner.match(/<thead>([\s\S]*?)<\/thead>/);
    if (!head) return whole;
    const labels = [...head[1].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(m => m[1].replace(/<[^>]+>/g, '').trim());
    const body = inner.replace(/<tr([^>]*)>([\s\S]*?)<\/tr>/g, (tr, attrs, cells) => {
      if (/<th/.test(cells)) return tr;
      let i = 0;
      return `<tr${attrs}>` + cells.replace(/<td(?![^>]*data-label)([^>]*)>/g, (_, a) => `<td data-label="${esc(labels[i++] || '')}"${a}>`) + '</tr>';
    });
    return `<table class="stack">${body}</table>`;
  });

  const left = html.match(/\{\{[^}]+\}\}/g);
  if (left) throw new Error(`${p.subject}: unfilled tokens: ${left.join(', ')}`);

  mkdirSync(`public/${p.subject}`, { recursive: true });
  writeFileSync(`public/${p.subject}/index.html`, html);

  const csv = [['Input', 'Value', 'Status', 'Basis', 'Sources']]
    .concat(REGISTER.map(r => [r[0], r[1], STATUS[r[2]], r[3], r[4].map(id => `[${SRC[id]}] ${SOURCES[SRC[id] - 1][3]}`).join(' ')]))
    .map(row => row.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(','))
    .join('\r\n');
  writeFileSync(`public/${p.subject}/${p.csv}`, '﻿' + csv + '\r\n');

  // A map paper also publishes the whole map: one row per system and condition, with the evidence and its sources.
  if (p.mapCsv) {
    const { SYSTEMS, CONDITIONS, BODIES, ROLES, LIFE, STATES } = model;
    const body = Object.fromEntries(BODIES);
    const rows = [['System', 'Run by', 'Area', 'Role', 'Status', 'Condition', 'Rating', 'What the public record shows', 'Sources']];
    for (const sys of SYSTEMS) for (const [k, name] of CONDITIONS) {
      const [text, ids] = sys.basis[k] || ['', []];
      rows.push([sys.name, body[sys.body], sys.area, ROLES[sys.role] ? ROLES[sys.role].split(':')[0] : '', LIFE[sys.life], name, STATES[sys.c[k]], text, ids.map(id => `[${SRC[id]}] ${SOURCES[SRC[id] - 1][3]}`).join(' ')]);
    }
    writeFileSync(`public/${p.subject}/${p.mapCsv}`, '﻿' + rows.map(row => row.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n') + '\r\n');
  }

  // Every figure the paper prints, keyed as in the template. Sorted, so a changed input shows as a short diff.
  const figs = Object.fromEntries(Object.keys(shown).sort().map(k => [k, shown[k]]));
  writeFileSync(`public/${p.subject}/figures.json`, JSON.stringify({ paper: `Civic Paper No. ${p.no}: ${p.title}`, version: VERSION, checked: CHECKED, model: `/assets/${p.subject}/model.js`, figures: figs }, null, 1) + '\n');

  // The model page prints its version and checked date before its script runs, so they must be right in the HTML too.
  const page = `public/${p.subject}/model/index.html`;
  const before = readFileSync(page, 'utf8');
  // Its opening numbers are the paper's own figures (data-static="<key>"), so they are right before the script runs and without it.
  const after = before
    .replace(/(<span (?:id|class)="ver">)[^<]*(<\/span>)/g, `$1${VERSION}$2`)
    .replace(/(<span (?:id|class)="checked">)[^<]*(<\/span>)/g, `$1${CHECKED}$2`)
    .replace(/(<(\w+)\b[^>]*\bdata-static="([^"]+)"[^>]*>)[^<]*(<\/\2>)/g, (_, open, tag, key, close) => open + value(key) + close);
  if (after !== before) writeFileSync(page, after);

  console.log(`Built public/${p.subject}/index.html, ${p.csv}${p.mapCsv ? ', ' + p.mapCsv : ''} and figures.json (${Object.keys(figs).length} figures).`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const only = process.argv.slice(2); // e.g. node scripts/build-papers.mjs warmth
  for (const p of PAPERS) if (!only.length || only.includes(p.subject)) await build(p);
}
