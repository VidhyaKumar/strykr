import { globSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import sharp from 'sharp';
const site = 'https://strykr.dev/';
const pages = globSync('**/index.html', { cwd: 'dist' });
const paths = [
  ...pages,
  ...globSync('og/**/*.png', { cwd: 'dist' }),
  'sitemap-index.xml',
  'sitemap-0.xml',
  'robots.txt',
];
const metadata = (s: string) =>
  s
    .match(
      /<title>.*?<\/title>|<meta [^>]+>|<link rel="(?:canonical|sitemap)"[^>]+>|<script type="application\/ld\+json".*?<\/script>/gs,
    )
    ?.join('');
for (let i = 0; i < 18; i++) {
  const r = await fetch(site);
  if ((await r.text()).includes('og:image')) break;
  console.log('Awaiting production update', r.status);
  await sleep(5000);
}
await Promise.all(
  paths.map(async (p) => {
    const r = await fetch(site + p.replace(/index.html$/, ''), {
      headers: { 'User-Agent': 'Twitterbot/1.0' },
    });
    const local = 'dist/' + p;
    let ok = r.ok;
    if (p.endsWith('.png') && ok) {
      const bytes = Buffer.from(await r.arrayBuffer());
      const info = await sharp(bytes).metadata();
      ok =
        info.width === 1200 && info.height === 630 && r.headers.get('content-type') === 'image/png';
      if (!bytes.equals(await readFile(local))) {
        const pixels = await sharp(bytes).ensureAlpha().raw().toBuffer(),
          ref = await sharp(local).ensureAlpha().raw().toBuffer();
        let d = 0;
        for (let i = 0; i < ref.length; i++) d += Math.abs(ref[i] - pixels[i]);
        console.log(p, 'mean pixel difference', d / ref.length);
        ok &&= d / ref.length < 1;
      }
    } else {
      const a = await r.text(),
        b = await readFile(local, 'utf8');
      ok &&= p.endsWith('.html') ? metadata(a) === metadata(b) : a.includes(b.trim());
      if (p === 'robots.txt') console.log(a.slice(-310));
    }
    console.log(ok ? 'PASS' : 'FAIL', r.status, p);
    if (!ok) process.exitCode = 1;
  }),
);
