// Checks every figure marked data-check="…" in every built Civic Paper against its model.
// Run: npm run check   (exits 1 on any mismatch)
import { readFileSync } from 'node:fs';

const PAPERS = JSON.parse(readFileSync(new URL('./papers.json', import.meta.url), 'utf8'));
let bad = 0, total = 0;
for (const p of PAPERS) {
  const { value } = await import(`./${p.subject}-values.mjs`);
  const file = `public/${p.subject}/index.html`;
  const html = readFileSync(file, 'utf8');
  let n = 0;
  for (const m of html.matchAll(/data-check="([^"]+)"[^>]*>([^<]*)</g)) {
    n++;
    const want = value(m[1]);
    if (m[2].trim() !== want) { bad++; console.error(`✗ ${file}: ${m[1]} shows "${m[2].trim()}", model gives "${want}"`); }
  }
  console.log(`${p.subject}: ${n} figures checked.`);
  total += n;
}
// The home page marks its figures data-check="<subject>:<key>".
{
  const html = readFileSync('public/index.html', 'utf8');
  let n = 0;
  for (const m of html.matchAll(/data-check="(\w+):([^"]+)"[^>]*>([^<]*)</g)) {
    n++;
    const { value } = await import(`./${m[1]}-values.mjs`);
    const want = value(m[2]);
    if (m[3].trim() !== want) { bad++; console.error(`✗ public/index.html: ${m[1]}:${m[2]} shows "${m[3].trim()}", model gives "${want}"`); }
  }
  console.log(`home: ${n} figures checked.`);
  total += n;
}
console.log(bad ?`${bad} of ${total} figures do not match the model.` : `All ${total} checked figures match the model.`);
process.exit(bad ? 1 : 0);
