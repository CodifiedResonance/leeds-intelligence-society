/* The Leeds algorithm map and the review capacity test. Uses the same module as the paper. */
import { SYSTEMS, CONDITIONS, CKEYS, BODIES, ROLES, LIFE, STATES, SOURCES, SRC, summary, compute, PRESETS, VERDICTS, fmt, toQuery, fromQuery, VERSION, CHECKED } from './model.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SVGNS = 'http://www.w3.org/2000/svg';
const m = summary();
let body = 'all', chosen = null;

/* Headline numbers */
$('map-stats').innerHTML = [
  [m.known, 'systems in use, on trial or planned'],
  [m.policing, 'in policing'],
  [m.by.rec.y, 'with a full published record'],
  [m.by.chal.y, 'with a published challenge route'],
  [m.by.date.y, 'with a review date']
].map(([n, l]) => `<div><b class="num">${n}</b><span>${esc(l)}</span></div>`).join('');

/* Filters */
$('filters').innerHTML = [['all', 'All bodies']].concat(BODIES).map(([k, l]) =>
  `<button class="chip" type="button" data-body="${k}" aria-pressed="${k === 'all'}">${esc(l)}${k === 'all' ? '' : ' (' + m.bodies[k] + ')'}</button>`).join('');
document.querySelectorAll('[data-body]').forEach(b => b.addEventListener('click', () => { body = b.dataset.body; drawGrid(); }));

/* Key */
$('cond-list').innerHTML = CONDITIONS.map(([, name, desc]) => `<li><b>${esc(name)}.</b> ${esc(desc)}</li>`).join('');
$('legend').innerHTML = Object.entries(STATES).map(([k, l]) => `<span><i class="sq ${k}"></i>${esc(l)}</span>`).join('');

const squares = s => `<span class="sqs" aria-hidden="true">${CKEYS.map(k => `<i class="sq ${s.c[k]}"></i>`).join('')}</span>`;
const scoreText = s => s.life === 'unknown' ? 'Use in Leeds not known' : `${fmt.one(m.score(s)).replace('.0', '')} of 8 shown`;

function drawGrid() {
  document.querySelectorAll('[data-body]').forEach(b => b.setAttribute('aria-pressed', b.dataset.body === body ? 'true' : 'false'));
  const groups = BODIES.filter(([b]) => body === 'all' || b === body);
  $('map-grid').innerHTML = groups.map(([b, label]) => {
    const rows = SYSTEMS.filter(s => s.body === b);
    return `<div class="map-group"><p class="group">${esc(label)}</p><div class="tiles">${rows.map(s =>
      `<button type="button" class="tile${s.life === 'unknown' ? ' unknown' : ''}${chosen === s.id ? ' on' : ''}" data-id="${s.id}" aria-pressed="${chosen === s.id}">
        <span class="t-name">${esc(s.name)}</span>
        <span class="t-meta">${esc(s.area)} · ${esc(s.role)}${s.life !== 'live' ? ' · ' + esc(LIFE[s.life].toLowerCase()) : ''}</span>
        ${squares(s)}<span class="t-score">${esc(scoreText(s))}</span></button>`).join('')}</div></div>`;
  }).join('');
  document.querySelectorAll('.tile').forEach(t => t.addEventListener('click', () => choose(t.dataset.id, true)));
}

function srcLinks(ids) {
  return ids.map(id => { const s = SOURCES[SRC[id] - 1]; return `<a href="${esc(s[3])}" title="${esc(s[1] + ': ' + s[2])}">[${SRC[id]}]</a>`; }).join('');
}

function choose(id, focus) {
  chosen = id;
  const s = SYSTEMS.find(x => x.id === id);
  if (!s) return;
  const owner = BODIES.find(([b]) => b === s.body)[1];
  $('panel').innerHTML = `
    <p class="k">${esc(owner)}</p>
    <h2>${esc(s.name)}</h2>
    <p class="p-tags"><span class="tag ${s.life === 'live' ? 'now' : 'soon'}">${esc(LIFE[s.life])}</span> <span class="tag der">${esc(s.area)}</span></p>
    <p>${esc(s.what)}</p>
    <p class="p-role"><b>Role.</b> ${esc(ROLES[s.role])}.</p>
    <ul class="facts">${s.facts.map(([t, ids]) => `<li>${esc(t)}${ids.length ? ' <sup>' + srcLinks(ids) + '</sup>' : ''}</li>`).join('')}</ul>
    <table class="conds"><caption>What the public record shows</caption><tbody>${CONDITIONS.map(([k, name]) =>
      `<tr><th scope="row">${esc(name)}</th><td><i class="sq ${s.c[k]}"></i>${esc(STATES[s.c[k]])}</td></tr>`).join('')}</tbody></table>
    <p class="note">Is this entry wrong or out of date? <a href="/contact/?paper=review&amp;purpose=evidence">Tell us</a>.</p>`;
  drawGrid();
  history.replaceState(null, '', '?s=' + id + location.hash);
  if (focus && window.matchMedia('(max-width: 900px)').matches) $('panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* Review capacity test */
function read() {
  return { cases: +$('cases').value, staff: +$('staff').value, hours: +$('hours').value, need: +$('need').value, err: +$('err').value, skill: +$('skill').value };
}
function write(s) { for (const k of ['cases', 'staff', 'hours', 'need', 'err', 'skill']) $(k).value = s[k]; }
function el(tag, attrs, parent) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

function bar(r, s) {
  const svg = $('v-bar'); svg.replaceChildren();
  const W = 600, max = Math.max(s.need * 1.6, Math.min(r.minutesAvailable, s.need * 4)) || 1, sx = v => Math.min(W - 4, v / max * (W - 4));
  el('rect', { x: 0, y: 14, width: W, height: 24, fill: '#efece2' }, svg);
  el('rect', { x: 0, y: 14, width: sx(isFinite(r.minutesAvailable) ? r.minutesAvailable : max), height: 24, fill: r.verdict === 'formal' ? '#9b3b28' : r.verdict === 'stretched' ? '#94621c' : '#3d3f7a' }, svg);
  el('line', { x1: sx(s.need), x2: sx(s.need), y1: 4, y2: 48, stroke: '#141a18', 'stroke-width': 2 }, svg);
  const t = el('text', { x: Math.min(sx(s.need) + 6, W - 150), y: 62, 'font-size': 13, 'font-family': 'Arial, Liberation Sans, sans-serif', fill: '#141a18' }, svg);
  t.textContent = `${s.need} min needed`;
}

function samePreset(s) { for (const [k, p] of Object.entries(PRESETS)) if (toQuery(p) === toQuery(s)) return k; return null; }

function renderTest(push) {
  const s = read(), r = compute(s);
  $('o-cases').textContent = fmt.int(s.cases); $('o-staff').textContent = String(s.staff); $('o-hours').textContent = fmt.int(s.hours);
  $('o-need').textContent = s.need + ' min'; $('o-err').textContent = s.err + '%'; $('o-skill').textContent = s.skill + '%';
  const v = VERDICTS[r.verdict];
  $('v-ratio').textContent = fmt.x(r.ratio);
  $('v-title').textContent = v[0];
  $('v-title').className = 'verdict ' + r.verdict;
  $('v-sub').textContent = `Each case gets ${fmt.min(r.minutesAvailable)} of reviewer time against the ${s.need} minutes a genuine check needs. ${v[1]}`;
  $('s-min').textContent = fmt.min(r.minutesAvailable);
  $('s-through').textContent = fmt.int(r.through);
  $('s-wrong').textContent = fmt.int(r.wrong);
  $('s-need').textContent = fmt.one(r.staffNeeded);
  bar(r, s);
  const p = samePreset(s);
  document.querySelectorAll('[data-preset]').forEach(b => b.setAttribute('aria-pressed', b.dataset.preset === p ? 'true' : 'false'));
  const q = (p ? '?p=' + p : toQuery(s)) + '#test';
  $('share-url').value = location.origin + location.pathname + q;
  if (push !== false) history.replaceState(null, '', q);
}

document.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => { write(PRESETS[b.dataset.preset]); renderTest(); }));
$('controls').addEventListener('input', () => renderTest());
$('controls').addEventListener('submit', e => e.preventDefault());
$('copy-link').addEventListener('click', () => {
  const u = $('share-url');
  const ok = () => { $('share-note').textContent = 'Link copied. It reopens the test with exactly these settings.'; };
  if (navigator.clipboard) navigator.clipboard.writeText(u.value).then(ok, () => u.select()); else u.select();
});
document.querySelectorAll('.ver').forEach(e => { e.textContent = VERSION; });
document.querySelectorAll('.checked').forEach(e => { e.textContent = CHECKED; });

const q = new URLSearchParams(location.search);
write(fromQuery(location.search) || PRESETS.c);
renderTest(false);
drawGrid();
if (q.get('s') && SYSTEMS.some(s => s.id === q.get('s'))) choose(q.get('s'), false);
