// Switch the site's canonical domain in one go (canonical/OG/JSON-LD/sitemap/robots/llms.txt)
// and 301-redirect the previous host to it.
// Usage: node scripts/set-domain.mjs https://santoshv.cogniwire.tech
import { readFileSync, writeFileSync } from 'node:fs';

const next = (process.argv[2] || '').replace(/\/+$/, '');
if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(next)) {
  console.error('Usage: node scripts/set-domain.mjs https://your.domain');
  process.exit(1);
}

// the current origin is whatever robots.txt points its sitemap at
const robots = readFileSync('public/robots.txt', 'utf8');
const prev = robots.match(/Sitemap:\s*(https:\/\/[^/\s]+)/)?.[1];
if (!prev) { console.error('Could not read the current origin from public/robots.txt'); process.exit(1); }
if (prev === next) { console.log('Already on', next); process.exit(0); }

const FILES = ['index.html', 'works/index.html', 'info/index.html', 'contact/index.html',
  'public/robots.txt', 'public/sitemap.xml', 'public/llms.txt'];
for (const f of FILES) {
  const s = readFileSync(f, 'utf8');
  writeFileSync(f, s.split(prev).join(next));
}

// 301 the old host (e.g. the *.vercel.app address) to the new domain
const vc = JSON.parse(readFileSync('vercel.json', 'utf8'));
const prevHost = new URL(prev).host;
vc.redirects = (vc.redirects || []).filter(r => !(r.has || []).some(h => h.type === 'host' && h.value === prevHost));
vc.redirects.push({ source: '/:path*', has: [{ type: 'host', value: prevHost }], destination: `${next}/:path*`, permanent: true });
writeFileSync('vercel.json', JSON.stringify(vc, null, 2) + '\n');

// self-check: nothing still points at the old origin
const left = FILES.filter(f => readFileSync(f, 'utf8').includes(prev));
if (left.length) { console.error('Still contains old origin:', left); process.exit(1); }
console.log(`Switched ${prev} -> ${next} in ${FILES.length} files; added 301 from ${prevHost}.`);
console.log('Next: add the domain in Vercel, add the CNAME at the DNS provider, deploy, then submit the sitemap in Search Console.');
