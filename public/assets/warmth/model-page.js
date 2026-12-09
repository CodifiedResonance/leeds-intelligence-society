/* The Leeds Warmth Guarantee: interactive model page. Uses the same module as the paper. */
import { compute, issues, PRESETS, FUNDERS, COUNTS, PRICES, CURRENT, D, pricePct, fmt, toQuery, fromQuery, VERSION, CHECKED } from './model.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SVGNS = 'http://www.w3.org/2000/svg';
const C = { up: '#9a4a24', cr: '#c8a775', left: '#e7ddd2', ink: '#141a18', mute: '#56615c' };

function read() {
  return {
    count: document.querySelector('input[name=count]:checked').value, price: +$('price').value,
    budget: +$('budget').value, cash: +$('cash').value, reach: +$('reach').value,
    order: document.querySelector('input[name=order]:checked').value, admin: +$('admin').value,
    w: { ex: +$('f-ex').value, nhs: +$('f-nhs').value, loc: +$('f-loc').value, bill: +$('f-bill').value }
  };
}
function write(s) {
  document.querySelector(`input[name=count][value=${s.count}]`).checked = true;
  $('price').value = s.price; $('budget').value = s.budget; $('cash').value = s.cash; $('reach').value = s.reach;
  document.querySelector(`input[name=order][value=${s.order}]`).checked = true; $('admin').value = s.admin;
  $('f-ex').value = s.w.ex; $('f-nhs').value = s.w.nhs; $('f-loc').value = s.w.loc; $('f-bill').value = s.w.bill;
}
function samePreset(s) {
  for (const [k, p] of Object.entries(PRESETS)) if (toQuery(p) === toQuery(s)) return k;
  return null;
}
function el(tag, attrs, parent) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function text(parent, attrs, str) { const t = el('text', { 'font-family': 'Arial, Liberation Sans, sans-serif', ...attrs }, parent); t.textContent = str; return t; }

/* This winter's gap as a column, with the part closed this winter shaded. */
function column(r) {
  const svg = $('tank'); svg.replaceChildren();
  const top = 14, bot = 266, x0 = 8, x1 = 92, H = bot - top;
  const closed = r.share0 * H;
  el('rect', { x: x0, y: top, width: x1 - x0, height: H, fill: C.left }, svg);
  if (closed > 0) el('rect', { x: x0, y: bot - closed, width: x1 - x0, height: closed, fill: C.cr }, svg);
  el('rect', { x: x0, y: top, width: x1 - x0, height: H, fill: 'none', stroke: C.ink, 'stroke-width': 1.4 }, svg);
  text(svg, { x: (x0 + x1) / 2, y: top + 26, 'text-anchor': 'middle', 'font-size': 19, 'font-family': 'Georgia, Gelasio, serif', fill: C.ink }, fmt.m(r.gap0));
  text(svg, { x: (x0 + x1) / 2, y: top + 42, 'text-anchor': 'middle', 'font-size': 9.5, fill: C.mute }, 'gap this winter');
  if (closed > 22) text(svg, { x: (x0 + x1) / 2, y: bot - 8, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: C.ink }, fmt.pct0(r.share0) + ' closed');
  else text(svg, { x: x1 + 6, y: bot - 4, 'font-size': 9.5, fill: C.mute }, fmt.pct0(r.share0));
}

/* Ten winters: each bar is that winter's starting gap, split into closed by upgrades, by credits, and still open. */
function tenWinters(r) {
  const svg = $('spark'); svg.replaceChildren();
  const W = 600, H = 150, base = H - 20, top = 8, n = r.years.length, bw = (W - 20) / n - 8;
  const max = r.gap0 || 1, sy = v => v / max * (base - top);
  r.years.forEach((y, i) => {
    const x = 10 + i * ((W - 20) / n) + 4;
    const byUp = r.gap0 - y.gap, byCr = y.closedCash, open = Math.max(0, y.gap - y.closedCash);
    let yy = base;
    [[byUp, C.up], [byCr, C.cr], [open, C.left]].forEach(([v, col]) => {
      if (v <= 0) return; const h = sy(v); yy -= h;
      el('rect', { x, y: yy, width: bw, height: h, fill: col }, svg);
    });
    text(svg, { x: x + bw / 2, y: H - 5, 'text-anchor': 'middle', 'font-size': 10.5, fill: C.mute }, fmt.ty(y.year).replace(/^20/, '’'));
  });
  el('line', { x1: 6, x2: W - 6, y1: base, y2: base, stroke: C.ink, 'stroke-width': 1 }, svg);
}

function render(push) {
  const s = read(), r = compute(s);
  $('o-price').textContent = fmt.signed(s.price); $('o-budget').textContent = '£' + s.budget + 'm';
  $('o-cash').textContent = s.cash + '%'; $('o-reach').textContent = s.reach + '%'; $('o-admin').textContent = s.admin + '%';
  $('reach').disabled = s.cash === 0;
  FUNDERS.forEach(([k]) => { $('o-' + k).textContent = fmt.pct0(r.n[k]); });
  document.querySelectorAll('[data-price]').forEach(b => b.setAttribute('aria-pressed', Math.abs(pricePct(b.dataset.price) - s.price) < 0.05 ? 'true' : 'false'));

  $('gap').textContent = fmt.m(r.gap0);
  $('gap-sub').textContent = `What ${fmt.int(r.N)} fuel-poor households would need between them this year to stop being fuel poor, with prices ${fmt.signed(s.price)} on 2025 and the ${COUNTS[s.count]}.`;
  $('st-hh').textContent = fmt.int(r.N); $('st-avg').textContent = fmt.gbp(r.avgGap0);
  $('st-now').textContent = fmt.pct0(r.share0); $('st-ten').textContent = fmt.pct0(r.shareTen);
  $('t-homes').textContent = fmt.r10(r.upgraded); $('t-left').textContent = fmt.r10(r.left);
  $('t-nhs').textContent = fmt.m(r.nhsTotal);
  $('t-pp').textContent = r.tenYear ? Math.round((r.closedCash + r.closedFabric) / r.tenYear * 100) + 'p' : '–';

  const bar = $('fund-bar'); bar.replaceChildren();
  FUNDERS.forEach(([k, , c]) => { const i = document.createElement('i'); i.style.width = (r.n[k] * 100) + '%'; i.style.background = c; bar.appendChild(i); });
  const meaning = {
    ex: () => `${fmt.m(r.byFunder.ex * 10)} over ten years. Leeds’s proportional share of the £5bn low-income Warm Homes funding would be about ${fmt.m(r.fairShare)}.`,
    nhs: () => r.nhsAnnualEnd > 0 ? `${(r.byFunder.nhs / r.nhsAnnualEnd).toFixed(1)}× the NHS costs these upgrades avoid each year by year ten (${fmt.m(r.nhsAnnualEnd)}).` : 'No upgrades in this scenario, so no NHS costs avoided.',
    loc: () => `${fmt.gbp(r.localPerHousehold)} per Leeds household a year.`,
    bill: () => 'A national levy on every bill in Great Britain, as for the Warm Home Discount. Leeds cannot set one.'
  };
  $('fund-list').innerHTML = FUNDERS.filter(([k]) => r.n[k] > 0).map(([k, l]) =>
    `<div class="fitem"><span><i class="sw ${k}"></i>${esc(l)}</span><b class="num">${fmt.m(r.byFunder[k])} a year</b><small>${esc(meaning[k]())}</small></div>`).join('') || '<p class="note">No funder selected.</p>';

  const g = issues(s, r), c = { crit: 0, warn: 0, gap: 0, info: 0 }; g.forEach(x => c[x[0]]++);
  const lab = { crit: 'Blocking', warn: 'Needs a decision', gap: 'Unknown', info: 'Trade-off' }, order = { crit: 0, warn: 1, gap: 2, info: 3 };
  $('counts').innerHTML = Object.keys(c).filter(k => c[k]).map(k => `<span class="pill ${k}">${c[k]} ${lab[k]}</span>`).join('');
  $('issues').innerHTML = g.slice().sort((a, b) => order[a[0]] - order[b[0]]).map(x => `<li class="${x[0]}"><b>${esc(x[1])}</b> <span>${esc(x[2])}</span></li>`).join('');

  column(r); tenWinters(r);
  const p = samePreset(s);
  document.querySelectorAll('[data-preset]').forEach(b => b.setAttribute('aria-pressed', b.dataset.preset === p ? 'true' : 'false'));
  const q = p ? '?p=' + p : toQuery(s);
  $('share-url').value = location.origin + location.pathname + q;
  if (push !== false) history.replaceState(null, '', q);
}

/* One button per price-cap period, so the model can be reset to any published cap. */
$('quick').innerHTML = Object.entries(PRICES).map(([k, p]) =>
  `<button class="chip small" type="button" data-price="${k}" aria-pressed="false">${esc(p.label)}${k === CURRENT ? ' (now)' : ''}</button>`).join('');
document.querySelectorAll('[data-price]').forEach(b => b.addEventListener('click', () => { $('price').value = pricePct(b.dataset.price); render(); }));
document.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => { write(PRESETS[b.dataset.preset]); render(); }));
$('controls').addEventListener('input', () => render());
$('controls').addEventListener('submit', e => e.preventDefault());
$('copy-link').addEventListener('click', () => {
  const u = $('share-url');
  const ok = () => { $('share-note').textContent = 'Link copied. It reopens the model with exactly these settings.'; };
  if (navigator.clipboard) navigator.clipboard.writeText(u.value).then(ok, () => u.select()); else u.select();
});
$('ver').textContent = VERSION; $('checked').textContent = CHECKED;
/* Rates quoted in the labels come from the model, so they change when an input is updated. */
document.querySelectorAll('[data-rate]').forEach(e => { e.textContent = (D.rates[e.dataset.rate] * 100).toFixed(1) + '%'; });

const initial = fromQuery(location.search) || PRESETS.a;
write(initial); render(false);
