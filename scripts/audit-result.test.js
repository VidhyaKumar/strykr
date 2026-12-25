import { expect, test } from 'bun:test';
import { failures } from './audit-result.mjs';

const url = 'https://strykr.dev/';
const result = {
  finalDisplayedUrl: url,
  categories: { performance: { score: 1 }, seo: { score: 1 } },
};

test('only perfect scores pass', () => {
  expect(failures(result, url)).toEqual([]);
  const categories = { ...result.categories, performance: { score: 0.99 } };
  expect(failures({ ...result, categories }, url)).toEqual(['performance 99/100']);
});

test('a redirect or missing results cannot pass as a perfect page', () => {
  expect(failures(result, url + 'privacy/')).not.toHaveLength(0);
  expect(failures({ ...result, categories: {} }, url)).not.toHaveLength(0);
  expect(failures({ ...result, runtimeError: { message: 'Timeout' } }, url)).toContain('Timeout');
});
