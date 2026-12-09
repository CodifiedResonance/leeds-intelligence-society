import { compute, PRESETS, PRICES, fmt, D, capAtBaseUse, pricePct, CURRENT, perThousand, pilot } from '../public/assets/warmth/model.js';

// The paper's four presets, plus two single-lever comparisons used in Part 5.
export const scenarios = {
  ...PRESETS,
  fw: { ...PRESETS.c, order: 'worst' },   // upgrades only, worst first
  ct: { ...PRESETS.b, reach: 60 }          // cash only, well targeted
};
const at = k => ({ ...PRESETS.a, price: k === 'y2025' ? 0 : pricePct(k) });
const P = pricePct(CURRENT);

export function value(key) {
  // forms: a.gap0 | city.gapJan | pt.FG.gap | pilot.total
  const [head, field, sub] = key.split('.');
  if (head === 'city') {
    const map = {
      N: () => fmt.int(compute(PRESETS.a).N),
      Nlocal: () => fmt.int(compute({ ...PRESETS.a, count: 'local' }).N),
      gap2025: () => fmt.m(compute(at('y2025')).gap0),
      gapOct: () => fmt.m(compute(at('oct26')).gap0),
      gapJan: () => fmt.m(compute(at('jan27')).gap0),
      gapLocal: () => fmt.m(compute({ ...PRESETS.a, count: 'local' }).gap0),
      avg2025: () => fmt.gbp(compute(at('y2025')).avgGap0),
      avgOct: () => fmt.gbp(compute(at('oct26')).avgGap0),
      avgJan: () => fmt.gbp(compute(at('jan27')).avgGap0),
      base: () => fmt.gbp(D.base2025),
      capOct: () => fmt.gbp(capAtBaseUse('oct26')),
      capJan: () => fmt.gbp(capAtBaseUse('jan27')),
      capJanNew: () => { const p = PRICES.jan27; return fmt.gbp((2500 * p.e + 365 * p.es + 9500 * p.g + 365 * p.gs) / 100); },
      pctOct: () => fmt.signed(pricePct('oct26')),
      pctJan: () => fmt.signed(pricePct('jan27')),
      gapE: () => fmt.gbp(D.gap2025.E),
      gapFG: () => fmt.gbp(D.gap2025.FG),
      gapDJan: () => fmt.gbp(D.gap2025.D * (1 + P / 100)),
      gapEJan: () => fmt.gbp(D.gap2025.E * (1 + P / 100)),
      gapFGJan: () => fmt.gbp(D.gap2025.FG * (1 + P / 100)),
      fairShare: () => fmt.m(compute(PRESETS.a).fairShare),
      whdReach: () => fmt.pct0(D.whdFuelPoor / D.whdRecipients),
      whdCover: () => fmt.pct0(D.whdFuelPoor / D.fuelPoorEngland),
      ratio: () => (perThousand('FG', P).gap / perThousand('D', P).gap).toFixed(1) + '×'
    };
    if (!map[field]) throw new Error('Unknown city key ' + key);
    return map[field]();
  }
  if (head === 'pt') {
    const v = perThousand(field, P)[sub];
    if (v === undefined) throw new Error('Unknown key ' + key);
    return fmt.gbp(v);
  }
  if (head === 'pilot') {
    const p = pilot(P);
    if (p[field] === undefined) throw new Error('Unknown pilot key ' + key);
    return fmt.gbp(p[field]);
  }
  const s = scenarios[head];
  if (!s) throw new Error('Unknown scenario ' + head);
  const r = compute(s);
  const map = {
    budget: () => fmt.m(r.total), tenYear: () => fmt.m(r.tenYear),
    gap0: () => fmt.m(r.gap0), N: () => fmt.int(r.N), avgGap0: () => fmt.gbp(r.avgGap0),
    perPound: () => Math.round((r.closedCash + r.closedFabric) / r.tenYear * 100) + 'p',
    share0: () => fmt.pct0(r.share0), shareTen: () => fmt.pct0(r.shareTen),
    closed0: () => fmt.m(r.closedCash0), closedTen: () => fmt.m(r.closedCash + r.closedFabric),
    homes: () => fmt.r10(r.upgraded), left: () => fmt.r10(r.left),
    nhsTotal: () => fmt.m(r.nhsTotal), nhsEnd: () => fmt.m(r.nhsAnnualEnd),
    missed: () => fmt.m(r.missed), cashToClose: () => fmt.m(r.cashToClose),
    ex: () => fmt.m(r.byFunder.ex), nhs: () => fmt.m(r.byFunder.nhs), loc: () => fmt.m(r.byFunder.loc), bill: () => fmt.m(r.byFunder.bill),
    ex10: () => fmt.m(r.byFunder.ex * 10), nhsMultiple: () => (r.byFunder.nhs / r.nhsAnnualEnd).toFixed(1) + '×',
    locPerHousehold: () => fmt.gbp(r.localPerHousehold)
  };
  if (!map[field]) throw new Error('Unknown field ' + key);
  return map[field]();
}

/* Figure 1: what £1,000 of upgrades removes each year, by the home's starting band. */
function figure1() {
  const rows = [['FG', 'Bands F and G'], ['E', 'Band E'], ['D', 'Band D']];
  const x0 = 132, w = 270, max = 160, y0 = 26, h = 34, gapY = 22, sx = v => v / max * w;
  const font = 'font-family="Arial, Liberation Sans, sans-serif"';
  let out = '';
  rows.forEach(([b, label], i) => {
    const v = perThousand(b, P), y = y0 + i * (h + gapY);
    out += `<text x="${x0 - 12}" y="${y + h / 2 + 5}" text-anchor="end" ${font} font-size="13.5" font-weight="700" fill="#141a18">${label}</text>`;
    out += `<rect x="${x0}" y="${y}" width="${sx(v.gap).toFixed(1)}" height="${h}" fill="#9a4a24"/>`;
    out += `<rect x="${(x0 + sx(v.gap)).toFixed(1)}" y="${y}" width="${sx(v.nhs).toFixed(1)}" height="${h}" fill="#c8a775"/>`;
    out += `<text x="${(x0 + sx(v.gap + v.nhs) + 8).toFixed(1)}" y="${y + h / 2 + 5}" ${font} font-size="13" fill="#141a18"><tspan font-weight="700">${fmt.gbp(v.gap + v.nhs)}</tspan><tspan fill="#56615c"> a year</tspan></text>`;
  });
  const ly = y0 + 3 * (h + gapY) + 4;
  out += `<rect x="${x0}" y="${ly}" width="11" height="11" fill="#9a4a24"/><text x="${x0 + 17}" y="${ly + 10}" ${font} font-size="12" fill="#56615c">Warmth gap removed</text>`;
  out += `<rect x="${x0 + 150}" y="${ly}" width="11" height="11" fill="#c8a775"/><text x="${x0 + 167}" y="${ly + 10}" ${font} font-size="12" fill="#56615c">NHS cost avoided</text>`;
  const fg = perThousand('FG', P), d = perThousand('D', P);
  return `<svg viewBox="0 0 480 ${ly + 22}" width="100%" class="fig-bars" role="img" aria-label="Each £1,000 spent bringing a fuel-poor home up to band C removes about ${fmt.gbp(fg.gap + fg.nhs)} a year of warmth gap and NHS cost in a band F or G home, against ${fmt.gbp(d.gap + d.nhs)} in a band D home.">${out}</svg>`;
}

export const figures = { figure1 };
