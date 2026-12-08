import { compute, PRESETS, fmt, D } from '../public/assets/water/model.js';

export const scenarios = {
  ...PRESETS,
  u80: { ...PRESETS.a, scope: 'all', w: { rise: 100, co: 0, ex: 0, loc: 0 } }
};

export function value(key) {
  // forms: a.total | a@2030.total | a.tenyear | city.allBills | city.poverty | city.atRisk | city.hhSize
  if (key.startsWith('city.')) {
    const k = key.slice(5);
    if (k === 'allBills') return fmt.m(D.households * D.averageBill);
    if (k === 'poverty') return fmt.int(D.households * D.povertyRate);
    if (k === 'atRisk') return fmt.int(D.households * D.atRiskRate);
    if (k === 'hhSize') return (D.residents / D.households).toFixed(2);
    if (k === 'supportRate') return (D.supported / D.homes * 100).toFixed(2) + '%';
    if (k === 'rate') return '£' + (D.waterPerM3 + D.sewerShare * D.sewerPerM3).toFixed(4);
    throw new Error('Unknown city key ' + key);
  }
  const [head, field] = key.split('.');
  const [name, yr] = head.split('@');
  const s = scenarios[name];
  if (!s) throw new Error('Unknown scenario ' + name);
  if (field === 'tenyear') { let t = 0; for (let y = 2026; y <= 2035; y++) t += compute(s, y).total; return fmt.m(t); }
  const r = compute(s, yr ? +yr : undefined);
  const map = {
    total: () => fmt.m(r.total), households: () => fmt.int(r.households), perHousehold: () => fmt.gbp(r.perHousehold),
    perPerson: () => fmt.gbp(r.perPerson), m3: () => r.m3PerPerson.toFixed(1),
    shareOfBills: () => fmt.pct(r.shareOfBills), gapClosed: () => fmt.pct0(r.gapClosed),
    surcharge: () => fmt.ppm3(r.surcharge), surchargePct: () => fmt.pct0(r.surchargePct),
    rise: () => fmt.m(r.byFunder.rise), co: () => fmt.m(r.byFunder.co), ex: () => fmt.m(r.byFunder.ex), loc: () => fmt.m(r.byFunder.loc),
    coMultiple: () => r.coMultiple.toFixed(1) + '×',
    gross: () => fmt.m(r.grossTotal), offset: () => fmt.m(r.offsetTotal), help: () => fmt.gbp(r.helpPerHousehold),
    supported: () => fmt.int(r.households * s.support / 100)
  };
  if (!map[field]) throw new Error('Unknown field ' + key);
  return map[field]();
}

/* Figure 1: a measuring glass, 0–160 litres per person per day. */
function figure1() {
  const top = 18, bot = 262, x0 = 52, x1 = 150, max = 160, y = v => bot - (v / max) * (bot - top);
  const line = (v, label, sub, col, dash) => `<line x1="${x0 - 8}" x2="${x1 + 14}" y1="${y(v)}" y2="${y(v)}" stroke="${col}" stroke-width="1" ${dash ? 'stroke-dasharray="4 3"' : ''}/><text x="${x1 + 22}" y="${y(v) + 4}" font-family="Arial, Liberation Sans, sans-serif" font-size="13.5" fill="#141a18"><tspan font-weight="700">${label}</tspan><tspan fill="#56615c"> ${sub}</tspan></text>`;
  let ticks = '';
  for (let v = 0; v <= 160; v += 20) ticks += `<line x1="${x0 - 6}" x2="${x0}" y1="${y(v)}" y2="${y(v)}" stroke="#56615c"/><text x="${x0 - 10}" y="${y(v) + 4}" text-anchor="end" font-family="Arial, Liberation Sans, sans-serif" font-size="12" fill="#56615c">${v}</text>`;
  return `<svg viewBox="0 0 480 290" width="100%" class="fig-glass" role="img" aria-label="A measuring glass marked from 0 to 160 litres. The proposed allowance fills it to 80 litres, inside the UN range of 50 to 100 litres and below average use of 136.9 litres.">
  <rect x="${x0}" y="${y(100)}" width="${x1 - x0}" height="${y(50) - y(100)}" fill="#dbe8ea"/>
  <rect x="${x0}" y="${y(80)}" width="${x1 - x0}" height="${bot - y(80)}" fill="#1f5f73"/>
  <path d="M${x0} ${top - 6} V${bot} H${x1} V${top - 6}" fill="none" stroke="#141a18" stroke-width="1.6"/>
  ${ticks}
  ${line(136.9, '136.9 L', 'average use, England', '#141a18', true)}
  ${line(100, '100 L', 'top of UN range', '#8a6a2f', true)}
  ${line(80, '80 L', 'proposed allowance', '#1f5f73', false)}
  ${line(50, '50 L', 'bottom of UN range', '#8a6a2f', true)}
  <text x="${(x0 + x1) / 2}" y="${y(40)}" text-anchor="middle" font-family="Georgia, Gelasio, serif" font-size="30" fill="#ffffff">80 L</text>
  <text x="${x0 - 38}" y="${(top + bot) / 2}" transform="rotate(-90 ${x0 - 38} ${(top + bot) / 2})" text-anchor="middle" font-family="Arial, Liberation Sans, sans-serif" font-size="12" fill="#56615c">litres per person per day</text>
</svg>`;
}

export const figures = { figure1 };
