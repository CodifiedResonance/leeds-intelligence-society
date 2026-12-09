// Checks every paper's fact-watch list (src/papers/<subject>.watch.json) against its model.
//   - Every claim is complete: id, claim, where, sources, check, and a mode of auto or review.
//   - Every source a claim names exists in the model's SOURCES.
//   - Every model input a claim names (inputs) exists, e.g. D.rates.leeds, PRESETS.*.growth, SYSTEMS.daat.
//     A claim that feeds a model input moves the paper's figures, so its mode must be review.
//   - Coverage: every source behind a model input (an evidence-register row, or a map entry's facts and evidence)
//     is watched by a claim or listed under "stable" with a reason. A paper cannot quietly rest on an unwatched source.
//   - Claims whose "next" date has arrived are listed as due, so the weekly run starts with them.
// Run: node scripts/check-watch.mjs   (part of npm run build and npm run check)
import { readFileSync, existsSync } from 'node:fs';

const PAPERS = JSON.parse(readFileSync(new URL('./papers.json', import.meta.url), 'utf8'));
const today = new Date().toISOString().slice(0, 10);
const errors = [], due = [];
let claims = 0;

function resolve(model, path) {
  const [head, ...rest] = path.split('.');
  if (head === 'SYSTEMS' && rest.length) return model.SYSTEMS && model.SYSTEMS.some(s => s.id === rest.join('.'));
  const walk = (v, parts) => {
    if (!parts.length) return v !== undefined;
    if (v === null || typeof v !== 'object') return false;
    const [p, ...more] = parts;
    if (p === '*') return Object.values(v).length > 0 && Object.values(v).every(x => walk(x, more));
    return walk(v[p], more);
  };
  return walk(model[head], rest);
}

for (const p of PAPERS) {
  const file = `src/papers/${p.subject}.watch.json`;
  if (!existsSync(file)) { errors.push(`${p.subject}: no watch list (${file})`); continue; }
  const w = JSON.parse(readFileSync(file, 'utf8'));
  const model = await import(`../public/assets/${p.subject}/model.js`);
  const { SRC, REGISTER, SYSTEMS } = model;
  const err = m => errors.push(`${p.subject}: ${m}`);
  for (const f of ['template', 'model']) if (!w[f] || !existsSync(w[f])) err(`watch list's ${f} path does not exist`);

  const watched = new Set(), ids = new Set();
  for (const c of w.claims || []) {
    claims++;
    const at = `claim ${c.id || '(no id)'}`;
    for (const f of ['id', 'claim', 'check']) if (typeof c[f] !== 'string' || !c[f].trim()) err(`${at}: missing ${f}`);
    if (ids.has(c.id)) err(`${at}: duplicate id`); ids.add(c.id);
    if (!Array.isArray(c.where) || !c.where.length) err(`${at}: missing where`);
    if (!Array.isArray(c.sources)) err(`${at}: sources must be a list`);
    for (const id of c.sources || []) { if (!SRC[id]) err(`${at}: unknown source ${id}`); watched.add(id); }
    if (c.mode !== 'auto' && c.mode !== 'review') err(`${at}: mode must be auto or review`);
    for (const path of c.inputs || []) if (!resolve(model, path)) err(`${at}: model input ${path} not found`);
    if ((c.inputs || []).length && c.mode !== 'review') err(`${at}: feeds model inputs, so its mode must be review`);
    if (c.next) {
      const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(c.next);
      if (m && `${m[1]}-${m[2]}-${m[3] || '01'}` <= today) due.push(`${p.subject}/${c.id}: ${c.next}`);
    }
  }

  const stable = new Set();
  for (const s of w.stable || []) {
    if (!SRC[s.source]) err(`stable: unknown source ${s.source}`);
    if (!s.why || !s.why.trim()) err(`stable: ${s.source} needs a reason`);
    if (watched.has(s.source)) err(`stable: ${s.source} is also watched by a claim; list it in one place`);
    stable.add(s.source);
  }

  // Sources behind the model's inputs: the evidence register, and for a map, every entry's facts and evidence.
  const behind = new Map();
  const use = (id, what) => { if (!behind.has(id)) behind.set(id, what); };
  for (const r of REGISTER) for (const id of r[4]) use(id, `register row "${r[0]}"`);
  for (const s of SYSTEMS || []) {
    for (const [, src] of s.facts) for (const id of src) use(id, `map entry ${s.id}`);
    for (const [k, [, src]] of Object.entries(s.basis || {})) for (const id of src) use(id, `map entry ${s.id} (${k})`);
  }
  for (const [id, what] of behind) if (!watched.has(id) && !stable.has(id)) err(`source ${id}, behind ${what}, is not watched by any claim or listed as stable`);
}

if (errors.length) {
  console.error(`Fact watch check failed (${errors.length}):\n  ` + errors.join('\n  '));
  process.exit(1);
}
console.log(`Fact watch: ${claims} claims across ${PAPERS.length} papers. Every source behind a model input is watched or marked stable.`);
if (due.length) console.log(`Due for checking now:\n  ` + due.join('\n  '));
