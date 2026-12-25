import { launch } from 'chrome-launcher';
import lighthouse, { desktopConfig } from 'lighthouse';
import { appendFileSync, globSync, mkdirSync, writeFileSync } from 'node:fs';
import { failures } from './audit-result.mjs';

const args = process.argv.slice(2);
const production = args[0] === '--production';
if (production) args.shift();
const origin = production ? 'https://strykr.dev' : 'http://127.0.0.1:4321';
const directory = production ? 'reports/production' : 'reports';
const files = globSync('**/index.html', { cwd: 'dist' });
if (!files.length) throw new Error('Run bun run build first');
const routes = args.length ? args : files.map((file) => '/' + file.replace(/index.html$/, ''));
mkdirSync(directory, { recursive: true });
const chrome = await launch({
  chromeFlags: ['--headless', '--no-first-run', '--disable-extensions'],
});
try {
  for (const device of ['mobile', 'desktop']) {
    for (const route of routes) {
      const { lhr, report } = await lighthouse(
        origin + route,
        { port: chrome.port, output: 'html', logLevel: 'error' },
        device === 'desktop' ? desktopConfig : undefined,
      );
      const name = route.split('/').filter(Boolean).join('-') || 'home';
      writeFileSync(`${directory}/${name}-${device}.html`, report);
      const scores = Object.fromEntries(
        Object.values(lhr.categories).map((c) => [c.id, Math.round(c.score * 100)]),
      );
      console.log(device, route, scores);
      const issues = failures(lhr, origin + route);
      const result = `${device} ${route} — ${issues.length ? issues.join(', ') : '100 in all categories'}`;
      if (process.env.GITHUB_STEP_SUMMARY)
        appendFileSync(process.env.GITHUB_STEP_SUMMARY, `- ${result}\n`);
      if (!issues.length) continue;
      process.exitCode = 1;
      console.error(process.env.GITHUB_ACTIONS ? '::error::' + result : result);
      for (const category of Object.values(lhr.categories)) {
        if (category.score === 1) continue;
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
