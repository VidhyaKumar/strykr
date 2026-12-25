import { launch } from 'chrome-launcher';
import lighthouse, { desktopConfig } from 'lighthouse';
import { globSync, mkdirSync, writeFileSync } from 'node:fs';

const files = globSync('**/index.html', { cwd: 'dist' });
if (!files.length) throw new Error('Run bun run build first');
const routes =
  process.argv.length > 2
    ? process.argv.slice(2)
    : files.map((file) => '/' + file.replace(/index.html$/, ''));
mkdirSync('reports', { recursive: true });
const chrome = await launch({
  chromeFlags: ['--headless', '--no-first-run', '--disable-extensions'],
});
try {
  for (const device of ['mobile', 'desktop']) {
    for (const route of routes) {
      const { lhr, report } = await lighthouse(
        'http://127.0.0.1:4321' + route,
        { port: chrome.port, output: 'html', logLevel: 'error' },
        device === 'desktop' ? desktopConfig : undefined,
      );
      const name = route.split('/').filter(Boolean).join('-') || 'home';
      writeFileSync(`reports/${name}-${device}.html`, report);
      const scores = Object.fromEntries(
        Object.values(lhr.categories).map((c) => [c.id, Math.round(c.score * 100)]),
      );
      console.log(device, route, scores);
      for (const category of Object.values(lhr.categories)) {
        if (scores[category.id] === 100) continue;
        process.exitCode = 1;
        for (const ref of category.auditRefs) {
          const a = lhr.audits[ref.id];
          if (ref.weight && a.score !== null && a.score < 1)
            console.log(a.id, a.displayValue, JSON.stringify(a.details?.items)?.slice(0, 450));
        }
      }
    }
  }
} finally {
  chrome.kill();
}
