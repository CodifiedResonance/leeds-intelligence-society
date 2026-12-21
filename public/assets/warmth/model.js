/*
  Leeds Warmth Guarantee: the model behind Civic Paper No. 02.
  One source of truth for the paper (/warmth/), the model page (/warmth/model/)
  and the check script (scripts/check-papers.mjs). Plain ES module, no dependencies.
*/

export const VERSION = '0.9.5';
export const CHECKED = '21 December 2026';

/* Published and derived inputs. Every value is listed in REGISTER with its source. */
export const D = {
  households: 341466,                     // Leeds, Census 2021
  rates: { leeds: 0.11125, region: 0.113, local: 0.158, england: 0.099 }, // fuel poverty (LILEE): Leeds 2024; Yorkshire and the Humber 2024; Leeds 2021; England 2024
  share: { D: 0.798, E: 0.149, FG: 0.053 },           // fuel-poor homes by energy efficiency band, England 2025
  gap2025: { D: 211, E: 857, FG: 1564 },              // average fuel poverty gap, 2025 prices; E and F/G derived (Annex A)
  avgGap2025: 379,                        // England 2025
  upgrade: { D: 6002, E: 12430, FG: 17354 },          // average cost to reach band C, English Housing Survey 2024
  nhs: { D: 73, E: 208, FG: 445 },        // NHS saving a year per home brought up to band C
  base2025: 1765.5,                       // average of the four 2025 Direct Debit caps, at 2023 typical use
  use: { elec: 2700, gas: 11500 },        // Ofgem typical use until June 2026 (kWh a year)
  whdRecipients: 6e6, whdFuelPoor: 1.8e6, fuelPoorEngland: 2.36e6,
  lowIncomeFund: 5e9,                     // Warm Homes Plan: public investment for low-income households
  leedsGrant: 5963439,                    // Warm Homes: Local Grant, Leeds
  coldDeaths: 2200
};

/* Price-cap periods. Rates are Direct Debit averages, pence per kWh and pence per day. */
export const PRICES = {
  y2025: { label: '2025 average', cap: 1765.5 },
  oct26: { label: 'October–December 2026', e: 26.32, es: 54.83, g: 7.97, gs: 29.68 },
  jan27: { label: 'January–March 2027', e: 32.69, es: 54.77, g: 10.96, gs: 29.65 }
};
export const CURRENT = 'jan27';
export function capAtBaseUse(k) {
  const p = PRICES[k];
  if (p.cap) return p.cap;
  return (D.use.elec * p.e + 365 * p.es + D.use.gas * p.g + 365 * p.gs) / 100;
}
/* Prices compared with the 2025 average, as a percentage rounded to one decimal place. */
export const pricePct = k => Math.round((capAtBaseUse(k) / D.base2025 - 1) * 1000) / 10;

export const SOURCES = [
  ['neso', 'National Energy System Operator', 'British electricity supplies secure this winter despite global instability, 23 October 2026', 'https://www.neso.energy/british-electricity-supplies-secure-winter-despite-global-instability-1'],
  ['ofgem-jan', 'Ofgem', 'Energy price cap to rise by 26% from January 2027', 'https://www.ofgem.gov.uk/press-release/energy-price-cap-rise-26-january-2027'],
  ['ofgem-rates', 'Ofgem', 'Changes to energy price cap between 1 January and 31 March 2027', 'https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027'],
  ['ofgem-oct', 'Ofgem', 'Changes to energy price cap between 1 October and 31 December 2026', 'https://www.ofgem.gov.uk/publications/changes-energy-price-cap-between-1-october-and-31-december-2026'],
  ['ofgem-q2-25', 'Ofgem', 'Summary of changes to energy price cap, 1 April to 30 June 2025', 'https://www.ofgem.gov.uk/sites/default/files/2025-02/Summary-of-changes-to-energy-price-cap-1-April-to-30-June-2025_1.pdf'],
  ['ofgem-q4-25', 'Ofgem', 'Summary of changes to energy price cap, 1 October to 31 December 2025', 'https://www.ofgem.gov.uk/sites/default/files/2025-08/summary-of-changes-to-energy-price-cap-1-october-to-31-december-2025.pdf'],
  ['tdcv', 'Ofgem', 'Review of typical domestic consumption values: decision, 27 May 2026', 'https://www.ofgem.gov.uk/sites/default/files/2026-05/Review%20of%20typical%20domestic%20consumption%20values%20decision.pdf'],
  ['ukhsa', 'UK Health Security Agency', 'UKHSA publishes latest cold mortality monitoring report (winter 2025 to 2026)', 'https://www.gov.uk/government/news/ukhsa-publishes-latest-cold-mortality-monitoring-report'],
  ['debt', 'DESNZ and Ofgem', 'Energy debt circuit breaker: our joint strategy for domestic energy debt, 28 October 2026', 'https://www.gov.uk/government/publications/energy-debt-circuit-breaker-a-strategy-for-domestic-energy-debt/energy-debt-circuit-breaker-our-joint-strategy-for-domestic-energy-debt'],
  ['ofgem-debt', 'Ofgem', 'Debt and arrears indicators', 'https://www.ofgem.gov.uk/publications/debt-and-arrears-indicators'],
  ['budget-2026', 'HM Treasury', 'Budget 2026, 28 October 2026', 'https://www.gov.uk/government/publications/budget-2026-document/budget-2026-html'],
  ['ofgem-drs', 'Ofgem', 'New ‘circuit breaker’ strategy launched to help households get out of energy debt', 'https://www.ofgem.gov.uk/press-release/new-circuit-breaker-strategy-launched-help-households-get-out-energy-debt'],
  ['fp-2026', 'Department for Energy Security and Net Zero', 'Annual fuel poverty statistics in England, 2026 (2025 data)', 'https://assets.publishing.service.gov.uk/media/6a733816201b38b4dc3c2854/2026-fuel-poverty-statistics-report.pdf'],
  ['fp-fact', 'Department for Energy Security and Net Zero', 'Factsheet: 2026 fuel poverty statistics publication', 'https://assets.publishing.service.gov.uk/media/69c3b0ec380a2a73a7cf9e35/Factsheet__2026_Fuel_Poverty_Statistics_Publication_.pdf'],
  ['fp-sub', 'Department for Energy Security and Net Zero', 'Sub-regional fuel poverty in England, 2026 report (2024 data)', 'https://www.gov.uk/government/statistics/sub-regional-fuel-poverty-report-2026-2024-data/sub-regional-fuel-poverty-in-england-2026-report-2024-data-accessible-webpage'],
  ['fp-method', 'Department for Energy Security and Net Zero', 'Sub-regional fuel poverty in England, 2026 (2024 data): methodology document', 'https://assets.publishing.service.gov.uk/media/6a0300e04fb0713aa63ea793/fuel-poverty-sub-regional-2026-methodology.pdf'],
  ['ons-fp', 'Office for National Statistics', 'Explore local statistics: fuel poverty in Leeds, 2024 (from DESNZ sub-regional fuel poverty data, 14 May 2026)', 'https://www.ons.gov.uk/explore-local-statistics/areas/E08000035-leeds/indicators'],
  ['obs-def', 'Leeds Observatory', 'Fuel poverty: Low Income Low Energy Efficiency definition (England, 2019 to 2022)', 'https://observatory.leeds.gov.uk/?p=1027'],
  ['obs', 'Leeds Observatory', 'Cost of living crisis, September 2023 edition', 'https://observatory.leeds.gov.uk/wp-content/uploads/2023/10/CostofLiving-Sept-edition-v3.pdf'],
  ['lcc-fp', 'Leeds City Council', 'Fuel poverty update 2022, report to scrutiny board', 'https://democracy.leeds.gov.uk/documents/s230912/FP%20update%202022%20FINAL.pdf'],
  ['lpi', 'Leeds Policy Institute', 'Energy-efficient homes in Leeds come at a price the poorest cannot pay, 2026', 'https://www.leedspolicyinstitute.org.uk/post/energy-efficient-homes-in-leeds-come-at-a-price-the-poorest-cannot-pay'],
  ['census', 'Office for National Statistics', 'How the population changed in Leeds: Census 2021', 'https://www.ons.gov.uk/visualisations/censuspopulationchange/E08000035'],
  ['ehs', 'Ministry of Housing, Communities and Local Government', 'English Housing Survey 2024 to 2025, chapter 2: energy efficiency', 'https://www.gov.uk/government/statistics/chapters-for-english-housing-survey-2024-to-2025-headline-findings-on-housing-quality-and-energy-efficiency/chapter-2-energy-efficiency'],
  ['cih', 'Chartered Institute of Housing', 'Investing in warmer social homes could save NHS £85 million a year', 'https://www.cih.org/news/investing-in-warmer-social-homes-could-save-nhs-85-million-a-year/'],
  ['whd', 'Department for Energy Security and Net Zero', 'Energy bill support extended for millions of families (Warm Home Discount to 2030/31)', 'https://www.gov.uk/government/news/energy-bill-support-extended-for-millions-of-families'],
  ['whd-fp', 'Prime Minister’s Office and DESNZ', 'Families to receive letters confirming £150 off energy bills, 28 October 2025', 'https://www.gov.uk/government/news/deleted-families-to-receive-letters-confirming-150-off-energy-bills'],
  ['hep', 'Department for Energy Security and Net Zero', '20 million households to receive £100 payment', 'https://www.gov.uk/government/news/20-million-households-to-receive-100-payment'],
  ['mse-hep', 'MoneySavingExpert', 'Budget 2026: millions of households in council tax bands A–D to get £100 payment next year', 'https://www.moneysavingexpert.com/news/2026/10/council-tax-100-energy-support-payment/'],
  ['whlg', 'Department for Energy Security and Net Zero', 'Warm Homes: Local Grant – successful local authorities', 'https://www.gov.uk/government/publications/warm-homes-local-grant-successful-local-authorities/warm-homes-local-grant-successful-local-authorities'],
  ['whlg-scope', 'Department for Energy Security and Net Zero', 'Warm Homes: Local Grant statistics, March 2026', 'https://www.gov.uk/government/statistics/warm-homes-local-grant-statistics-march-2026/warm-homes-local-grant-statistics-march-2026'],
  ['whp', 'Department for Energy Security and Net Zero', 'Warm Homes Plan and Fuel Poverty Strategy: written statement, 21 January 2026', 'https://hansard.parliament.uk/html/Commons/2026-01-21/WrittenStatements'],
  ['ofgem-drs2', 'Ofgem', 'Debt Relief Scheme: second statutory consultation, 15 December 2026', 'https://www.ofgem.gov.uk/sites/default/files/2026-12/DRS-statcon2-V1.2.pdf']
];
export const SRC = Object.fromEntries(SOURCES.map((s, i) => [s[0], i + 1]));

/* status: pub = published, der = derived from published figures, ass = LIS assumption, gap = no evidence yet */
export const REGISTER = [
  ['Leeds households', '341,466', 'pub', 'Census 2021', ['census']],
  ['Fuel poverty rate, Leeds', '11.1%', 'pub', 'Leeds, 2024 (LILEE). Official statistics in development: modelled and constrained to the regional total', ['ons-fp', 'fp-sub']],
  ['Fuel poverty rate, Yorkshire and the Humber', '11.3%', 'pub', '2024 (LILEE)', ['fp-sub']],
  ['Leeds fuel poverty rate in council publications', '15.8%', 'pub', 'Leeds, 2021; 16.8% in 2019. The Government advises against reading local estimates as a detailed trend', ['obs', 'lcc-fp', 'fp-sub']],
  ['England fuel poverty rate', '9.9% (2024); 9.4% (2025)', 'pub', 'LILEE measure', ['fp-sub', 'fp-2026']],
  ['Fuel-poor homes by band', 'D 79.8%, E 14.9%, F/G 5.3%', 'pub', 'England, 2025', ['fp-2026']],
  ['Average fuel poverty gap', '£379', 'pub', 'England, 2025, at 2025 prices', ['fp-2026']],
  ['Average gap, band D', '£211', 'pub', 'England, 2025', ['fp-2026']],
  ['Average gap, bands F/G compared with D/E', 'Over 5 times', 'pub', 'England, 2025', ['fp-fact']],
  ['Average gap, band E', 'c.£857', 'der', 'Solved from the overall gap, the band D gap and the band shares, taking the F/G gap as 5 times the D/E gap (Annex A)', ['fp-2026', 'fp-fact']],
  ['Average gap, bands F/G', 'c.£1,564', 'der', 'As above. “Over 5 times” makes this a lower estimate', ['fp-2026', 'fp-fact']],
  ['2025 price level', '£1,766', 'der', 'Average of the four 2025 Direct Debit caps: £1,738, £1,849, £1,720, £1,755', ['ofgem-q2-25', 'ofgem-q4-25']],
  ['Typical use before July 2026', '2,700 kWh electricity, 11,500 kWh gas', 'pub', 'Ofgem’s former typical use, on which the 2025 caps were set', ['tdcv']],
  ['January–March 2027 rates', 'Electricity 32.69p/kWh, 54.77p/day; gas 10.96p/kWh, 29.65p/day', 'pub', 'Direct Debit, Great Britain average', ['ofgem-rates']],
  ['October–December 2026 rates', 'Electricity 26.32p/kWh, 54.83p/day; gas 7.97p/kWh, 29.68p/day', 'pub', 'Direct Debit, Great Britain average. No VAT on electricity from 1 October 2026; the Budget of 28 October 2026 extended this to 1 July 2027', ['ofgem-oct', 'budget-2026']],
  ['Cost to reach band C', 'D £6,002; E £12,430; F/G £17,354', 'pub', 'Average per home, English Housing Survey 2024', ['ehs']],
  ['NHS saving a year per home brought to band C', 'D £73; E £208; F/G £445', 'pub', 'Modelled saving, used by the Chartered Institute of Housing', ['cih']],
  ['Warm Home Discount reach', 'c.6m homes, of which c.1.8m fuel poor', 'pub', 'Winter 2025/26', ['whd', 'whd-fp']],
  ['Share of benefit-based payments reaching fuel-poor homes', 'c.30%', 'der', '1.8m of 6m Warm Home Discount recipients', ['whd-fp']],
  ['Warm Homes Plan, low-income funding', '£5bn', 'pub', 'Part of £15bn; aims to lift up to 1m households out of fuel poverty by 2030. The Budget of 28 October 2026 saves £1bn of capital grant from the plan and says most low-income and social housing funding is protected', ['whp', 'budget-2026']],
  ['Warm Homes: Local Grant for Leeds', '£5,963,439', 'pub', 'Allocated March 2025', ['whlg']],
  ['The gap moves in proportion to prices', 'Assumed', 'ass', 'The gap is the extra cost of heating an inefficient home, so it scales with unit prices. Annex A', []],
  ['Number of fuel-poor households', 'Held at the chosen rate', 'ass', 'In reality higher prices push more households below the line. Not modelled', []],
  ['Share of targeted payments reaching fuel-poor homes', 'Adjustable; 60% in Scenario A', 'ass', 'Matching benefits data with energy ratings should beat 30%. Untested', []],
  ['Prices after March 2027', 'Held at the chosen level', 'ass', 'Ten-year figures are in today’s prices', []],
  ['Running and evaluation costs', '3% of the budget', 'ass', 'Adjustable', []],
  ['Pilot coordination and referrals', '40 days at £300 a day', 'ass', 'Assumed rate for the 100-home pilot', []],
  ['Pilot evaluation, including health outcomes', '£10,000', 'ass', 'Allowance; scope to be agreed with the health partner', []],
  ['Pilot reserve', '10% of upgrades and credits', 'ass', 'Ring-fenced for higher costs than expected', []],
  ['Fuel poverty in Leeds since 2024', 'Unknown', 'gap', 'Local estimates run two years behind and cannot show this winter’s prices. No date is set for the next ones', ['fp-sub', 'fp-method']],
  ['Leeds fuel-poor homes by band', 'Unknown', 'gap', 'The model applies the England mix', []],
  ['Low-income Leeds households in band A–C homes who cannot afford to heat', 'Unknown', 'gap', 'Not fuel poor under the official measure, whatever prices do', []],
  ['Energy debt in Leeds', 'Unknown', 'gap', 'Debt figures are published for Great Britain only', []]
];
export const STATUS = { pub: 'Published', der: 'Derived', ass: 'Assumption', gap: 'Gap' };

export const FUNDERS = [
  ['ex', 'National government', '#5e7f55'],
  ['nhs', 'NHS in West Yorkshire', '#2f6f85'],
  ['loc', 'Leeds and West Yorkshire', '#7b6a96'],
  ['bill', 'Energy bill payers', '#a8843f']
];

const pc = v => (v * 100).toFixed(1) + '%';
export const COUNTS = {
  leeds: `Leeds rate (${pc(D.rates.leeds)}, 2024)`,
  region: `Yorkshire and the Humber rate (${pc(D.rates.region)}, 2024)`,
  local: `Leeds rate for 2021 (${pc(D.rates.local)})`,
  england: `England rate (${pc(D.rates.england)}, 2024)`
};
export const ORDERS = { worst: 'worst homes first', share: 'in proportion to need' };

const P = pricePct(CURRENT);
export const PRESETS = {
  a: { name: 'Bridge and build, worst first', note: 'Recommended', count: 'leeds', price: P, budget: 12, cash: 30, reach: 60, order: 'worst', admin: 3, w: { ex: 70, nhs: 15, loc: 15, bill: 0 } },
  b: { name: 'Winter payments through benefits', note: 'Cash only', count: 'leeds', price: P, budget: 12, cash: 100, reach: 30, order: 'worst', admin: 3, w: { ex: 100, nhs: 0, loc: 0, bill: 0 } },
  c: { name: 'Upgrades only, in proportion', note: 'Build only', count: 'leeds', price: P, budget: 12, cash: 0, reach: 30, order: 'share', admin: 3, w: { ex: 100, nhs: 0, loc: 0, bill: 0 } },
  d: { name: 'Close this winter’s gap with cash', note: 'Bridge at full size', count: 'leeds', price: P, budget: 35, cash: 100, reach: 60, order: 'worst', admin: 3, w: { ex: 100, nhs: 0, loc: 0, bill: 0 } }
};

export const BANDS = ['D', 'E', 'FG'];
export const YEARS = 10;           // winters 2026/27 to 2035/36
export const FIRST = 2026;

export function compute(s) {
  const idx = 1 + s.price / 100;
  const rate = D.rates[s.count];
  const N = D.households * rate;
  const gap = Object.fromEntries(BANDS.map(b => [b, D.gap2025[b] * idx]));
  const stock = Object.fromEntries(BANDS.map(b => [b, N * D.share[b]]));
  const done = { D: 0, E: 0, FG: 0 };
  const spend = s.budget * 1e6 / (1 + s.admin / 100);
  const cash = spend * s.cash / 100, fabric = spend - cash;
  const years = [];
  for (let t = 0; t < YEARS; t++) {
    const hh = BANDS.reduce((a, b) => a + stock[b], 0);
    const g = BANDS.reduce((a, b) => a + stock[b] * gap[b], 0);
    const closedCash = Math.min(g, cash * s.reach / 100);
    const nhs = BANDS.reduce((a, b) => a + done[b] * D.nhs[b], 0);
    let money = fabric; const up = { D: 0, E: 0, FG: 0 };
    if (s.order === 'worst') {
      for (const b of ['FG', 'E', 'D']) { const n = Math.min(stock[b], money / D.upgrade[b]); up[b] = n; money -= n * D.upgrade[b]; }
    } else if (hh > 0) {
      const avg = BANDS.reduce((a, b) => a + stock[b] / hh * D.upgrade[b], 0);
      const n = Math.min(hh, money / avg);
      BANDS.forEach(b => { up[b] = n * stock[b] / hh; }); money -= n * avg;
    }
    years.push({ year: FIRST + t, households: hh, gap: g, closedCash, nhs, upgraded: up.D + up.E + up.FG, unspent: money });
    BANDS.forEach(b => { stock[b] -= up[b]; done[b] += up[b]; });
  }
  const y0 = years[0];
  const noAction = YEARS * y0.gap;
  const closedCash = years.reduce((a, y) => a + y.closedCash, 0);
  const closedFabric = years.reduce((a, y) => a + (y0.gap - y.gap), 0);
  const remaining = noAction - closedCash - closedFabric;
  const wsum = s.w.ex + s.w.nhs + s.w.loc + s.w.bill;
  const n = {}; for (const k in s.w) n[k] = wsum ? s.w[k] / wsum : 0;
  const nhsAnnualEnd = BANDS.reduce((a, b) => a + done[b] * D.nhs[b], 0);
  const nhsTotal = years.reduce((a, y) => a + y.nhs, 0);
  const total = s.budget * 1e6;
  return {
    idx, rate, N, gap, years, spend, cash, fabric,
    gap0: y0.gap, avgGap0: y0.gap / N, closedCash0: y0.closedCash, share0: y0.closedCash / y0.gap,
    missed: cash * (1 - s.reach / 100),
    cashToClose: y0.gap / Math.max(s.reach / 100, 0.01) * (1 + s.admin / 100),
    upgraded: done.D + done.E + done.FG, done, left: years[YEARS - 1].households - years[YEARS - 1].upgraded,
    noAction, closedCash, closedFabric, remaining, shareTen: 1 - remaining / noAction,
    nhsTotal, nhsAnnualEnd, unspent: years.reduce((a, y) => a + y.unspent, 0),
    total, tenYear: total * YEARS, wsum, n,
    byFunder: Object.fromEntries(Object.keys(n).map(k => [k, total * n[k]])),
    fairShare: D.lowIncomeFund * N / D.fuelPoorEngland,
    localPerHousehold: total * n.loc / D.households
  };
}

/* What £1,000 of upgrades removes each year, by band: warmth gap and NHS cost. */
export function perThousand(b, price) {
  const idx = 1 + price / 100;
  return { gap: D.gap2025[b] * idx * 1000 / D.upgrade[b], nhs: D.nhs[b] * 1000 / D.upgrade[b] };
}

/* The 100-home pilot: band E and F/G homes in the England mix, at the current cap. Its costs are assumptions, listed in REGISTER. */
export const PILOT = { homes: 100, days: 40, dayRate: 300, evaluation: 10000, reserve: 0.1 };
export function pilot(price = P) {
  const homes = PILOT.homes, idx = 1 + price / 100;
  const wE = D.share.E / (D.share.E + D.share.FG), wF = 1 - wE;
  const upgradeEach = wE * D.upgrade.E + wF * D.upgrade.FG;
  const bridgeEach = (wE * D.gap2025.E + wF * D.gap2025.FG) * idx;
  const nhsEach = wE * D.nhs.E + wF * D.nhs.FG;
  const upgrades = homes * upgradeEach, bridge = homes * bridgeEach;
  const coordination = PILOT.days * PILOT.dayRate, evaluation = PILOT.evaluation;
  const reserve = PILOT.reserve * (upgrades + bridge);
  const total = upgrades + bridge + coordination + evaluation + reserve;
  return { homes, upgradeEach, bridgeEach, nhsEach, upgrades, bridge, coordination, evaluation, reserve, total,
    newMoney: bridge + coordination + evaluation + PILOT.reserve * bridge, nhsYear: homes * nhsEach };
}

/* Formatting shared by every page, so the paper and the model always print the same figure. */
export const fmt = {
  m: v => Math.abs(v) >= 1e8 ? '£' + Math.round(v / 1e6) + 'm' : '£' + (v / 1e6).toFixed(1) + 'm',
  gbp: v => '£' + Math.round(v).toLocaleString('en-GB'),
  k: v => '£' + Math.round(v / 1000).toLocaleString('en-GB') + 'k',
  int: v => Math.round(v).toLocaleString('en-GB'),
  r10: v => (Math.round(v / 10) * 10).toLocaleString('en-GB'),
  pct: v => (v * 100).toFixed(1) + '%',
  pct0: v => Math.round(v * 100) + '%',
  ty: y => y + '/' + String((y + 1) % 100).padStart(2, '0'),
  signed: v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1) + '%'
};

export function issues(s, r) {
  const g = [];
  if (r.wsum === 0) g.push(['crit', 'No funder chosen.', 'Set at least one source of money.']);
  if (s.budget === 0) g.push(['crit', 'No budget.', 'Nothing is spent, so the gap stays as it is.']);
  if (s.cash > 0 && s.reach <= 35) g.push(['warn', 'Most winter money goes to homes that are not fuel poor.', 'At ' + s.reach + '% reach, ' + fmt.m(r.missed) + ' a year goes elsewhere. Benefit-based payments such as the Warm Home Discount reach about 30%.']);
  if (s.cash > 0 && s.reach > 35) g.push(['warn', 'Needs data matching.', 'Reaching ' + s.reach + '% of fuel-poor homes means matching benefits records with energy ratings, with consent. This share is an assumption until tested.']);
  if (s.cash === 100) g.push(['info', 'Cash closes the gap only for the winter it is paid.', 'Under the official measure no household leaves fuel poverty, and next winter the gap is the same.']);
  if (s.cash < 100 && s.order === 'share') g.push(['warn', 'Upgrades spread evenly leave the deepest gaps longest.', 'Each £1,000 spent on an F or G home removes about ' + (perThousand('FG', s.price).gap / perThousand('D', s.price).gap).toFixed(1) + ' times as much gap as on a band D home.']);
  if (s.cash < 100 && r.unspent > 1) g.push(['info', 'Every fuel-poor home in the model is upgraded before year ten.', fmt.m(r.unspent) + ' of the upgrade budget is not needed.']);
  if (r.n.ex > 0) g.push(['warn', 'Needs a national allocation.', 'Leeds’s proportional share of the £5bn low-income Warm Homes funding would be about ' + fmt.m(r.fairShare) + '. Its Warm Homes: Local Grant is ' + fmt.gbp(D.leedsGrant) + '.']);
  if (r.n.nhs > 0) g.push(['warn', 'Needs the NHS to pay in.', 'The upgrades in this scenario save the NHS about ' + fmt.m(r.nhsAnnualEnd) + ' a year by year ten. The NHS share asked for is ' + fmt.m(r.byFunder.nhs) + ' a year.']);
  if (r.n.loc > 0) g.push(['warn', 'Needs a local budget line.', 'This share is about ' + fmt.gbp(r.localPerHousehold) + ' per Leeds household a year. Council tax rises above the national limit need a local referendum.']);
  if (r.n.bill > 0) g.push(['warn', 'Needs a national decision on bills.', 'Levies on energy bills, like the one that pays for the Warm Home Discount, are set nationally. Leeds cannot raise one.']);
  if (s.count === 'leeds') g.push(['gap', 'The Leeds count is for 2024.', 'The official estimate is modelled and two years behind, so it cannot show this winter’s prices. The model applies the ' + COUNTS[s.count] + '.']);
  else g.push(['info', 'Count set by hand.', 'The model applies the ' + COUNTS[s.count] + ' instead of the official Leeds rate for 2024 (' + pc(D.rates.leeds) + ').']);
  g.push(['gap', 'The count does not rise with prices.', 'Higher prices push more households below the income line. The model holds the number of fuel-poor households fixed, so it understates the gap when prices rise.']);
  g.push(['gap', 'Band C homes are invisible.', 'A low-income household in a band C home is never fuel poor under the official measure. How many in Leeds cannot afford to heat is unknown.']);
  if (s.price > pricePct(CURRENT) + 0.05 || s.price < pricePct(CURRENT) - 0.05) g.push(['info', 'Price level set by hand.', 'The current cap is ' + fmt.signed(pricePct(CURRENT)) + ' on the 2025 average.']);
  return g;
}

/* Scenario <-> URL query string, e.g. ?c=leeds&pr=38.8&b=12&cs=30&r=60&o=worst&a=3&w=70-15-15-0 */
export function toQuery(s) {
  return '?c=' + s.count + '&pr=' + s.price + '&b=' + s.budget + '&cs=' + s.cash + '&r=' + s.reach + '&o=' + s.order + '&a=' + s.admin + '&w=' + [s.w.ex, s.w.nhs, s.w.loc, s.w.bill].join('-');
}
export function fromQuery(q) {
  const p = new URLSearchParams(q);
  if (p.get('p') && PRESETS[p.get('p')]) return structuredClone(PRESETS[p.get('p')]);
  if (!p.has('b')) return null;
  const num = (k, d, lo, hi) => { const v = parseFloat(p.get(k)); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
  const w = (p.get('w') || '70-15-15-0').split('-').map(x => Math.min(100, Math.max(0, parseInt(x, 10) || 0)));
  return {
    count: Object.keys(COUNTS).includes(p.get('c')) ? p.get('c') : 'leeds',
    price: Math.round(num('pr', P, -20, 100) * 10) / 10, budget: num('b', 12, 0, 60), cash: num('cs', 30, 0, 100),
    reach: num('r', 60, 10, 100), order: p.get('o') === 'share' ? 'share' : 'worst', admin: num('a', 3, 0, 10),
    w: { ex: w[0] ?? 70, nhs: w[1] ?? 15, loc: w[2] ?? 15, bill: w[3] ?? 0 }
  };
}
