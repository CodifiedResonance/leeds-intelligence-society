import { SYSTEMS, CONDITIONS, CKEYS, BODIES, summary, compute, PRESETS, VERDICTS, fmt } from '../public/assets/review/model.js';

const words = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen'];
const w = n => words[n] ?? String(n);

export function value(key) {
  // forms: map.known | map.y.rec | map.any.chal | map.w.y.rec (in words) | map.body.wyp | test.c.minutes
  const parts = key.split('.');
  const m = summary();
  if (parts[0] === 'map') {
    const [, a, b, c] = parts;
    if (a === 'y') return String(m.by[b].y);
    if (a === 'n') return String(m.by[b].n);
    if (a === 'p') return String(m.by[b].p);
    if (a === 'any') return String(m.by[b].y + m.by[b].p);
    if (a === 'w') return b === 'y' ? w(m.by[c].y) : b === 'n' ? w(m.by[c].n) : w(m.by[c].y + m.by[c].p);
    if (a === 'body') return String(m.bodies[b]);
    if (a === 'wbody') return w(m.bodies[b]);
    const map = {
      total: () => String(m.total), known: () => String(m.known), unknown: () => String(m.unknown),
      wknown: () => w(m.known), policing: () => String(m.policing), wpolicing: () => w(m.policing),
      full: () => w(m.full), decide: () => w(m.decideOrPrioritise), best: () => fmt.one(m.best), mean: () => fmt.one(m.mean)
    };
    if (!map[a]) throw new Error('Unknown map key ' + key);
    return map[a]();
  }
  if (parts[0] === 'test') {
    const [, name, field] = parts;
    const s = PRESETS[name];
    if (!s) throw new Error('Unknown test scenario ' + key);
    const r = compute(s);
    const map = {
      cases: () => fmt.int(s.cases), staff: () => String(s.staff), hours: () => fmt.int(s.hours), need: () => String(s.need),
      err: () => s.err + '%', skill: () => s.skill + '%',
      minutes: () => fmt.min(r.minutesAvailable), ratio: () => fmt.x(r.ratio), verdict: () => VERDICTS[r.verdict][0],
      wrong: () => fmt.int(r.wrong), through: () => fmt.int(r.through), staffNeeded: () => fmt.one(r.staffNeeded),
      catchRate: () => fmt.pct0(r.catchRate)
    };
    if (!map[field]) throw new Error('Unknown test field ' + key);
    return map[field]();
  }
  throw new Error('Unknown key ' + key);
}

/* Figure 1: the Leeds algorithm map. One row per system, one square per condition. */
function figure1() {
  const font = 'font-family="Arial, Liberation Sans, sans-serif"';
  const x0 = 278, sq = 14, gap = 6, rowH = 21;
  const fill = { y: '#3d3f7a', p: '#b9bbe0', n: '#ffffff', u: '#ffffff' };
  let y = 34, out = '';
  CONDITIONS.forEach((c, i) => {
    out += `<text x="${x0 + i * (sq + gap) + sq / 2}" y="22" text-anchor="middle" ${font} font-size="11" font-weight="700" fill="#56615c">${i + 1}</text>`;
  });
  for (const [b, label] of BODIES) {
    const rows = SYSTEMS.filter(s => s.body === b);
    if (!rows.length) continue;
    y += 8;
    out += `<text x="0" y="${y + 9}" ${font} font-size="10" font-weight="700" letter-spacing="1.2" fill="#8a6a2f">${label.toUpperCase()}</text>`;
    y += 14;
    for (const s of rows) {
      const full = s.name + (s.life === 'trial' ? ' (trial)' : s.life === 'planned' ? ' (planned)' : '');
      const name = full.length > 44 ? full.slice(0, 42).trimEnd() + '…' : full;
      out += `<text x="0" y="${y + 11}" ${font} font-size="11" fill="#141a18">${name.replace(/&/g, '&amp;')}</text>`;
      CKEYS.forEach((k, i) => {
        const v = s.c[k], x = x0 + i * (sq + gap);
        out += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" fill="${fill[v]}" stroke="${v === 'u' ? '#9aa19c' : '#3d3f7a'}" stroke-width="1" ${v === 'u' ? 'stroke-dasharray="2 2"' : ''}/>`;
      });
      y += rowH;
    }
  }
  y += 14;
  const key = [['y', 'Shown publicly'], ['p', 'Partly shown'], ['n', 'Not found'], ['u', 'Not known if in use']];
  key.forEach(([v, l], i) => {
    const x = i * 118;
    out += `<rect x="${x}" y="${y}" width="11" height="11" fill="${fill[v]}" stroke="${v === 'u' ? '#9aa19c' : '#3d3f7a'}" ${v === 'u' ? 'stroke-dasharray="2 2"' : ''}/><text x="${x + 16}" y="${y + 10}" ${font} font-size="11" fill="#56615c">${l}</text>`;
  });
  y += 22;
  CONDITIONS.forEach((c, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    out += `<text x="${col * 240}" y="${y + row * 16 + 10}" ${font} font-size="11" fill="#56615c"><tspan font-weight="700" fill="#141a18">${i + 1}</tspan> ${c[1]}</text>`;
  });
  y += 4 * 16 + 4;
  const m = summary();
  return `<svg viewBox="0 0 480 ${y}" width="100%" class="fig-map" role="img" aria-label="The Leeds algorithm map: ${m.known} systems in use, on trial or planned, and ${m.unknown} not yet known, each rated against eight conditions. ${m.by.chal.y} show a challenge route and ${m.by.date.y} show a review date in public.">${out}</svg>`;
}

export const figures = { figure1 };
