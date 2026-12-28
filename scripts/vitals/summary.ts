import type { InteractionSample, LighthouseReport } from './types';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { pages } from './routes.mjs';
process.chdir('reports/vitals');
const read = <T>(name: string): T => JSON.parse(readFileSync(name + '.json', 'utf8'));
const samples = read<InteractionSample[]>('interactions');
const rows = pages
  .map(({ name, route }) => {
    const [m, d] = ['mobile', 'desktop'].map((profile) =>
      read<LighthouseReport>(name + '-' + profile),
    );
    const times = samples
      .filter((s) => s.route === m.route)
      .map((s) => {
        if (s.count !== 4) throw Error('count');
        return Math.max(...s.results.map((e) => e[1]));
      });
    if (
      times.length !== 3 ||
      m.route !== route ||
      d.route !== route ||
      [m, d].some(
        (v) =>
          v.score !== 100 ||
          v.cls !== 0 ||
          v.warnings.length ||
          !existsSync(name + '-' + v.device + '.html'),
      )
    )
      throw Error(name);
    return {
      name,
      path: m.route,
      date: m.date,
      version: m.version,
      m: m.lcp,
      d: d.lcp,
      times,
      median: [...times].sort((a, b) => a - b)[1],
    };
  })
  .sort((a, b) => a.path.localeCompare(b.path));
const date = new Date(rows[0].date)
  .toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' })
  .toUpperCase();
console.table(rows);
const fmt = (n: number) => (n < 16 ? '&lt;16' : n);
writeFileSync(
  'index.html',
  `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>strykr.dev · Production performance</title>
<style>body{max-width:940px;margin:5% auto;padding:0 18px;color:#163537;font:16px/1.55 system-ui;font-variant-numeric:tabular-nums}h1{letter-spacing:-.04em;line-height:1.15}table{width:100%;border-collapse:collapse;white-space:nowrap}th,td{text-align:right;padding:10px;border-bottom:1px solid #dce5e3}th:first-child,td:first-child{text-align:left}th{background:#e7f4ef;font-size:14px}a{color:#00695d;text-underline-offset:3px}section{overflow:auto}small{color:#486261}</style>
<small>STRYKR.DEV &nbsp; / &nbsp; ${date} UTC &nbsp; / &nbsp; LIGHTHOUSE ${rows[0].version}</small>
<h1>Production performance</h1>
<p>All ${rows.length} built pages scored <b>100/100</b> for performance with <b>zero layout shift</b> on both profiles. Each LCP value links to its Lighthouse report.</p>
<section><table><thead><tr><th>Path<th>CLS both<th>Mobile LCP (ms)<th>Desktop LCP (ms)<th>Lab INP (ms)<th>Runs 1–3 (ms)</tr></thead><tbody>
${rows.map((r) => `<tr><td>${r.path}<td>0<td><a href="${r.name}-mobile.html">${r.m}</a><td><a href="${r.name}-desktop.html">${r.d}</a><td>${fmt(r.median)}<td>${r.times.map(fmt).join(' · ')}</tr>`).join('')}
</tbody></table></section>
<p><b>Method.</b> One Lighthouse navigation per page and profile with simulated throttling. CLS measures unexpected layout shift. LCP tracks when the largest visible content appeared.</p>
<p><b>Interaction to Next Paint.</b> Separate unthrottled desktop Chrome visits on the production pages. Each visit used Tab twice, a heading click and another Tab. Lab INP shows the median of three visits, using the longest interaction per visit. Chrome Event Timing reports durations below its 16 ms event threshold here as &lt;16. <a href="interactions.json">Raw samples</a>.</p>
<p>Real-user 75th percentile INP was unavailable. These short tests cover focus changes and a simple click only.</p>`,
);
