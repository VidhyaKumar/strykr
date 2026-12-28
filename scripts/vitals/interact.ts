import type { InteractionSample } from './types';
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { pages } from './routes.mjs';
const session = 'strykr-vitals-' + process.pid;
const observer =
  'window.results=[]; for (const type of ["first-input","event"]) new PerformanceObserver(list=>results.push(...list.getEntries().filter(e=>e.interactionId).map(e=>[e.name,e.duration,e.interactionId]))).observe({type,durationThreshold:16,buffered:true});true';
const samples: InteractionSample[] = [];
try {
  for (let i = 0; i < 3; i++)
    for (const { route } of pages) {
      const steps = [
        ['open', 'https://strykr.dev' + route],
        ['wait', '350'],
        ['eval', observer],
        ['press', 'Tab'],
        ['wait', '150'],
        ['press', 'Tab'],
        ['wait', '150'],
        ['click', 'h1'],
        ['wait', '150'],
        ['press', 'Tab'],
        ['wait', '400'],
        ['eval', '({route:location.pathname,results,count:performance.interactionCount})'],
      ];
      const raw = execFileSync(
        'agent-browser',
        ['--session', session, 'batch', '--json', '--bail', '--omit-command'],
        { input: JSON.stringify(steps) },
      ).toString();
      const result: InteractionSample | undefined = JSON.parse(raw).at(-1)?.result?.result;
      if (!result || result.route !== route || !result.results.length) throw Error(raw.slice(-550));
      samples.push(result);
      console.log(route, result.count, Math.max(...result.results.map((e) => e[1])));
      writeFileSync('reports/vitals/interactions.json', JSON.stringify(samples, null, 2));
    }
} finally {
  execFileSync('agent-browser', ['--session', session, 'close']);
}
