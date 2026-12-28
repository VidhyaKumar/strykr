import { launch } from 'chrome-launcher';
import lighthouse, { desktopConfig } from 'lighthouse';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pages } from './routes.mjs';
mkdirSync('reports/vitals', { recursive: true });
const chrome = await launch({
  chromeFlags: ['--headless', '--disable-extensions', '--no-first-run'],
});
try {
  for (const device of ['mobile', 'desktop'])
    for (const { route, name } of pages) {
      try {
        const url = 'https://strykr.dev' + route;
        const { lhr: l, report } = await lighthouse(
          url,
          { port: chrome.port, onlyCategories: ['performance'], output: 'html', logLevel: 'error' },
          device === 'desktop' ? desktopConfig : undefined,
        );
        if (l.runtimeError || l.finalDisplayedUrl !== url)
          throw Error(JSON.stringify([l.runtimeError, l.finalDisplayedUrl]));
        const prefix = 'reports/vitals/' + name + '-' + device;
        const [cls, lcp, tbt] = [
          'cumulative-layout-shift',
          'largest-contentful-paint',
          'total-blocking-time',
        ].map((k) => l.audits[k].numericValue);
        const row = {
          device,
          route,
          score: Math.round(100 * l.categories.performance.score),
          cls,
          lcp: Math.round(lcp),
          tbt,
          date: l.fetchTime,
          version: l.lighthouseVersion,
          warnings: l.runWarnings,
        };
        console.log(JSON.stringify(row));
        writeFileSync(prefix + '.html', report);
        writeFileSync(prefix + '.json', JSON.stringify(row));
      } catch (e) {
        console.error(device, route, e);
        process.exitCode = 1;
      }
    }
} finally {
  chrome.kill();
}
