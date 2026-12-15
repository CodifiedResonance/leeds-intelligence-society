// Builds public/responses/index.html from src/responses.html and scripts/responses.json.
// To record a reply: change the decision's or check's status, add "replied" (YYYY-MM-DD) and "reply"
// (a one-line summary), and "link" if the reply is published. Then run npm run build.
// Statuses: published, sent, acknowledged, answered, acted (acted on), declined.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const data = JSON.parse(readFileSync('scripts/responses.json', 'utf8'));
const PAPERS = JSON.parse(readFileSync('scripts/papers.json', 'utf8'));
const STATUS = { published: 'Published', sent: 'Sent', acknowledged: 'Acknowledged', answered: 'Answered', acted: 'Acted on', declined: 'Declined' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const today = new Date().toISOString().slice(0, 10);

for (const p of data.papers) for (const r of [...p.decisions, ...(p.checks || [])]) {
  if (!STATUS[r.status]) throw new Error(`responses.json: unknown status "${r.status}" (${p.subject}, ${r.to})`);
  if (!PAPERS.some(x => x.subject === p.subject)) throw new Error(`responses.json: unknown paper ${p.subject}`);
}

const state = r => {
  const tag = `<span class="rs ${r.status}">${STATUS[r.status]}</span>`;
  const lines = [];
  if (r.sent) lines.push(`Sent ${day(r.sent)}`);
  if (r.replied) lines.push(`Replied ${day(r.replied)}`);
  else if (r.due && r.status === 'sent') lines.push(`Reply asked for by ${day(r.due)}${r.due < today ? ' (overdue)' : ''}`);
  const reply = r.reply ? `<p class="rr">${esc(r.reply)}${r.link ? ` <a href="${esc(r.link)}">Read the reply</a>` : ''}</p>` : '';
  return `${tag}${lines.length ? `<small>${lines.join('<br>')}</small>` : ''}${reply}`;
};

let n = 0;
const sections = data.papers.map(p => {
  const meta = PAPERS.find(x => x.subject === p.subject);
  n++;
  const rows = p.decisions.map((r, i) => `<tr><td>${i + 1}</td><td><b>${esc(r.to)}</b><br>${esc(r.ask)}</td><td>${state(r)}</td></tr>`).join('\n        ');
  const checks = (p.checks || []).length ? `
    <div class="para"><i>${n}.${p.note ? 3 : 2}</i><p>The bodies were also asked to check what the map says about them.</p></div>
    <div class="rwrap"><table class="rtab">
      <thead><tr><th scope="col">Asked to check</th><th scope="col">Status</th></tr></thead>
      <tbody>
        ${p.checks.map(r => `<tr><td><b>${esc(r.to)}</b><br>${esc(r.what)}</td><td>${state(r)}</td></tr>`).join('\n        ')}
      </tbody>
    </table></div>` : '';
  return `
  <section class="part s-${p.subject}" aria-labelledby="h-${p.subject}">
    <h2 id="h-${p.subject}"><span>${n}</span>No. ${meta.no}: ${esc(meta.title)}</h2>
    ${p.note ? `<div class="para"><i>${n}.1</i><p>${esc(p.note)}</p></div>` : ''}
    <div class="para"><i>${n}.${p.note ? 2 : 1}</i><p>The decisions the paper asks for. <a href="/${p.subject}/#decisions">Read them in full</a>.</p></div>
    <div class="rwrap"><table class="rtab">
      <thead><tr><th scope="col">No.</th><th scope="col">Decision sought</th><th scope="col">Status</th></tr></thead>
      <tbody>
        ${rows}
      </tbody>
    </table></div>${checks}
  </section>`;
}).join('\n');

const all = data.papers.flatMap(p => [...p.decisions, ...(p.checks || [])]);
const count = s => all.filter(r => r.status === s).length;
const decisions = data.papers.flatMap(p => p.decisions);
const dcount = s => decisions.filter(r => r.status === s).length;
const summary = `
  <div class="box rsum">
    <p class="k">So far</p>
    <ul class="rstats">
      <li><b>${decisions.length}</b> decisions sought</li>
      <li><b>${decisions.length - dcount('published')}</b> put to the body in a letter</li>
      <li><b>${new Set(all.filter(r => ['acknowledged', 'answered', 'acted', 'declined'].includes(r.status)).map(r => r.to)).size}</b> of ${new Set(all.filter(r => r.status !== 'published').map(r => r.to)).size} bodies have replied</li>
      <li><b>${dcount('acted')}</b> acted on</li>
    </ul>
  </div>`;

const out = readFileSync('src/responses.html', 'utf8')
  .replace('{{updated}}', day(data.updated))
  .replace('{{summary}}', summary)
  .replace('{{papers}}', sections)
  .replace(/\{\{last\}\}/g, String(n + 1));
mkdirSync('public/responses', { recursive: true });
writeFileSync('public/responses/index.html', out);
console.log(`Built public/responses/index.html: ${decisions.length} decisions, ${all.length - decisions.length} map checks.`);
