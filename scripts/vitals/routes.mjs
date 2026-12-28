import { globSync } from 'node:fs';

const files = globSync('**/index.html', { cwd: 'dist' });
if (!files.length) throw new Error('Run bun run build first');

export const pages = files.map((file) => {
  const route = '/' + file.replace(/index.html$/, '');
  return { route, name: route.split('/').filter(Boolean).join('-') || 'home' };
});
