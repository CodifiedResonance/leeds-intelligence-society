// Tests every model against invariants that must hold whatever the inputs.
// A model that returns NaN or Infinity, moves the wrong way when an input rises,
// or loses a scenario in its share link fails here before anything is published.
// Run: npm run check (also run at the end of npm run build).
const W = await import('../public/assets/water/model.js');
const H = await import('../public/assets/warmth/model.js');
const R = await import('../public/assets/review/model.js');

let failed = 0, passed = 0;
const fail = (model, msg) => { failed++; if (process.env.ALL || failed <= 40) console.error(`✗ ${model}: ${msg}`); };
const ok = () => passed++;
const finite = (model, label, r, allow = []) => {
  for (const [k, v] of Object.entries(r)) {
    if (typeof v === 'number' && !Number.isFinite(v) && !allow.includes(k)) fail(model, `${label}: ${k} is ${v}`);
    else ok();
  }
};
const close = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const KINDS = new Set(['crit', 'warn', 'gap', 'info']);
const checkIssues = (model, label, list) => {
  if (!Array.isArray(list)) return fail(model, `${label}: issues is not a list`);
  for (const x of list) {
    if (!KINDS.has(x[0]) || typeof x[1] !== 'string' || typeof x[2] !== 'string') fail(model, `${label}: malformed issue ${JSON.stringify(x)}`);
    else if (/NaN|Infinity|undefined/.test(x[1] + x[2])) fail(model, `${label}: issue text shows ${x[1]} ${x[2]}`);
    else ok();
  }
};
const roundTrip = (model, M, s, label) => {
  const back = M.fromQuery(M.toQuery(s));
  if (M.toQuery(back) !== M.toQuery(s)) fail(model, `${label}: share link does not round-trip (${M.toQuery(s)} → ${M.toQuery(back)})`);
  else ok();
};

/* ---------- Water ---------- */
{
  const base = { litres: 80, scope: 'p5', standing: true, year: 2026, growth: 5, admin: 3, support: 10, w: { rise: 40, co: 30, ex: 30, loc: 0 } };
  const run = s => W.compute(s);
  for (const litres of [20, 50, 80, 100, 136, 137, 140, 160])
    for (const scope of ['p5', 'p3', 'all'])
      for (const standing of [true, false])
        for (const support of [0, 10, 100])
          for (const w of [[0, 0, 0, 0], [100, 0, 0, 0], [0, 100, 0, 0], [0, 0, 100, 0], [0, 0, 0, 100], [25, 25, 25, 25]])
            for (const year of [2026, 2030, 2035]) {
              const s = { ...base, litres, scope, standing, support, year, w: { rise: w[0], co: w[1], ex: w[2], loc: w[3] } };
              const r = run(s), label = W.toQuery(s);
              finite('water', label, r);
              if (r.total < 0) fail('water', `${label}: negative cost`); else ok();
              if (r.wsum > 0 && !close(Object.values(r.byFunder).reduce((a, b) => a + b, 0), r.total)) fail('water', `${label}: funders do not add up to the cost`); else ok();
              checkIssues('water', label, W.issues(s, r));
              roundTrip('water', W, s, label);
            }
  // Directions: more water, more people, more years of growth and fewer already helped all cost more.
  let prev = -1;
  for (let l = 20; l <= 160; l += 5) { const t = run({ ...base, litres: l }).total; if (t + 1e-6 < prev) fail('water', `cost falls as the allowance rises to ${l} L`); else ok(); prev = t; }
  const p5 = run(base).total, p3 = run({ ...base, scope: 'p3' }).total, all = run({ ...base, scope: 'all' }).total;
  if (!(p5 < p3 && p3 < all)) fail('water', 'wider cover does not cost more'); else ok();
  if (!(run({ ...base, standing: false }).total < run(base).total)) fail('water', 'covering standing charges does not cost more'); else ok();
  if (!(run({ ...base, support: 50 }).total < run(base).total)) fail('water', 'more existing help does not reduce the cost'); else ok();
  if (!(run({ ...base, year: 2030 }).total > run(base).total)) fail('water', 'costs do not grow with bills'); else ok();
  // The allowance can never be worth more to a household than its water bill at average use.
  for (const l of [130, 137, 160]) {
    const r = run({ ...base, litres: l });
    const billAtAverage = W.D.averageUse * 365 / 1000 * r.rate * (W.D.residents / W.D.households) + r.standing;
    if (r.perHousehold > billAtAverage + 1e-6) fail('water', `at ${l} L the allowance is worth more than a household's whole bill at average use`); else ok();
  }
  for (const [k, p] of Object.entries(W.PRESETS)) { finite('water', 'preset ' + k, run(p)); roundTrip('water', W, p, 'preset ' + k); }
}

/* ---------- Warmth ---------- */
{
  const base = structuredClone(H.PRESETS.a);
  const run = s => H.compute(s);
  for (const count of Object.keys(H.COUNTS))
    for (const price of [-20, 0, H.pricePct(H.CURRENT), 100])
      for (const budget of [0, 1, 12, 60])
        for (const cash of [0, 30, 100])
          for (const reach of [10, 60, 100])
            for (const order of ['worst', 'share'])
              for (const w of [[0, 0, 0, 0], [100, 0, 0, 0], [25, 25, 25, 25]]) {
                const s = { ...base, count, price, budget, cash, reach, order, w: { ex: w[0], nhs: w[1], loc: w[2], bill: w[3] } };
                const r = run(s), label = H.toQuery(s);
                finite('warmth', label, r);
                for (const k of ['share0', 'shareTen']) if (r[k] < -1e-9 || r[k] > 1 + 1e-9) fail('warmth', `${label}: ${k} = ${r[k]} is outside 0–100%`); else ok();
                if (r.remaining < -1) fail('warmth', `${label}: more gap closed than existed`); else ok();
                if (r.upgraded > r.N + 1e-6) fail('warmth', `${label}: more homes upgraded than are fuel poor`); else ok();
                checkIssues('warmth', label, H.issues(s, r));
                roundTrip('warmth', H, s, label);
              }
  let prev = -1;
  for (let b = 0; b <= 60; b += 2) { const t = run({ ...base, budget: b }).shareTen; if (t + 1e-9 < prev) fail('warmth', `more budget closes less of the gap at £${b}m`); else ok(); prev = t; }
  prev = -1;
  for (let rch = 10; rch <= 100; rch += 10) { const t = run({ ...base, cash: 100, reach: rch }).share0; if (t + 1e-9 < prev) fail('warmth', `better targeting closes less at ${rch}% reach`); else ok(); prev = t; }
  const big = run({ ...base, budget: 60, cash: 100, reach: 100 });
  if (!close(big.share0, Math.min(1, big.cash / big.gap0))) fail('warmth', 'perfectly targeted cash does not close the gap pound for pound'); else ok();
  // Each period in PRICES gives a sensible price level.
  for (const k of Object.keys(H.PRICES)) { const v = H.pricePct(k); if (!Number.isFinite(v) || v < -50 || v > 300) fail('warmth', `price period ${k} gives ${v}%`); else ok(); }
  finite('warmth', 'pilot', H.pilot());
  for (const [k, p] of Object.entries(H.PRESETS)) { finite('warmth', 'preset ' + k, run(p)); roundTrip('warmth', H, p, 'preset ' + k); }
}

/* ---------- Review ---------- */
{
  const ids = new Set();
  const bodies = new Set(R.BODIES.map(b => b[0]));
  for (const s of R.SYSTEMS) {
    const label = 'map entry ' + s.id;
    if (ids.has(s.id)) fail('review', `${label}: duplicate id`); ids.add(s.id);
    if (!bodies.has(s.body)) fail('review', `${label}: unknown body ${s.body}`); else ok();
    if (!R.ROLES[s.role]) fail('review', `${label}: unknown role ${s.role}`); else ok();
    if (!R.LIFE[s.life]) fail('review', `${label}: unknown status ${s.life}`); else ok();
    for (const k of R.CKEYS) if (!R.STATES[s.c[k]]) fail('review', `${label}: no rating for ${k}`); else ok();
    const unknownLife = s.life === 'unknown', allU = R.CKEYS.every(k => s.c[k] === 'u');
    if (unknownLife !== allU) fail('review', `${label}: "not known" ratings must go with an unconfirmed system`); else ok();
    for (const [text, src] of s.facts) {
      if (!text.trim()) fail('review', `${label}: empty fact`);
      for (const id of src) if (!R.SRC[id]) fail('review', `${label}: unknown source ${id}`); else ok();
    }
    // Evidence is keyed by condition; a note on a "not found" rating must cite real sources too.
    for (const [k, e] of Object.entries(s.basis || {})) {
      if (!R.CKEYS.includes(k)) fail('review', `${label}: evidence for unknown condition ${k}`);
      else if (!Array.isArray(e) || typeof e[0] !== 'string' || !Array.isArray(e[1])) fail('review', `${label}: evidence for "${k}" is not [text, [sources]]`);
      else for (const id of e[1]) if (!R.SRC[id]) fail('review', `${label}: evidence for "${k}" cites unknown source ${id}`); else ok();
    }
    // Every shown or partly shown rating states its evidence, with sources that exist.
    for (const k of R.CKEYS) {
      if (s.c[k] !== 'y' && s.c[k] !== 'p') continue;
      const e = s.basis && s.basis[k];
      if (!e || !e[0] || !e[0].trim()) { fail('review', `${label}: no evidence given for "${k}" rated ${R.STATES[s.c[k]].toLowerCase()}`); continue; }
      if (!e[1].length) fail('review', `${label}: evidence for "${k}" cites no source`);
      for (const id of e[1]) if (!R.SRC[id]) fail('review', `${label}: evidence for "${k}" cites unknown source ${id}`); else ok();
    }
  }
  const m = R.summary();
  for (const k of R.CKEYS) { const b = m.by[k]; if (b.y + b.p + b.n !== m.known) fail('review', `summary for ${k} does not add up to ${m.known}`); else ok(); }
  let prev = Infinity;
  for (const cases of [1, 10, 100, 1000, 10000, 100000]) {
    const r = R.compute({ ...R.PRESETS.a, cases });
    finite('review', 'test ' + cases, r, cases === 0 ? ['minutesAvailable', 'ratio'] : []);
    if (r.ratio > prev + 1e-9) fail('review', `more cases give reviewers more time at ${cases}`); else ok(); prev = r.ratio;
    if (r.catchRate < 0 || r.catchRate > 1) fail('review', `catch rate outside 0–100% at ${cases}`); else ok();
    const v = r.ratio >= 1 ? 'real' : r.ratio >= 0.5 ? 'stretched' : 'formal';
    if (r.verdict !== v) fail('review', `wrong verdict at ${cases} cases`); else ok();
  }
  for (const [k, p] of Object.entries(R.PRESETS)) roundTrip('review', R, p, 'preset ' + k);
}

if (failed) { console.error(`${failed} model test${failed === 1 ? '' : 's'} failed (${passed} passed).`); process.exit(1); }
console.log(`All ${passed} model tests pass.`);
