import { test, expect } from 'bun:test';
import sharp from 'sharp';

const origin = 'https://strykr.dev';
const pages = Array.from(new Bun.Glob('**/index.html').scanSync('dist'));

test('the sitemap includes all published pages', async () => {
  expect(pages).toContain('index.html');
  expect(await Bun.file('dist/sitemap-index.xml').text()).toContain(origin + '/sitemap-0.xml');
  const xml = await Bun.file('dist/sitemap-0.xml').text();
  for (const page of pages) expect(xml).toContain(`<loc>${origin}/${page.slice(0, -10)}</loc>`);
});

test('a missing page links back to the site', async () => {
  const html = await Bun.file('dist/404.html').text();
  expect(html).toContain('Page not found');
  const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1];
  expect(main).toContain('href="/"');
  expect(main).toContain('href="/notes/fog/"');
  expect(pages).toContain('notes/fog/index.html');
});

for (const page of pages)
  test(page, async () => {
    const html = await Bun.file('dist/' + page).text();
    const url = origin + '/' + page.slice(0, -10);
    const isNote = page.startsWith('notes/') && page !== 'notes/index.html';
    const meta = {};
    new HTMLRewriter()
      .on('meta', {
        element(el) {
          meta[el.getAttribute('property') ?? el.getAttribute('name')] = el.getAttribute('content');
        },
      })
      .transform(html);
    expect(html).toContain(`rel="canonical" href="${url}"`);
    expect(meta['og:url']).toBe(url);
    expect(meta['og:type']).toBe(isNote ? 'article' : 'website');
    expect(meta['og:description']).toBe(meta.description);
    expect(meta['twitter:card']).toBe('summary_large_image');
    expect(meta['twitter:image']).toBe(meta['og:image']);
    const image = new URL(meta['og:image']);
    expect(image.origin).toBe(origin);
    expect(image.pathname).toBe('/og/' + (page.slice(0, -11) || 'home') + '.png');
    expect(await sharp('dist' + image.pathname).metadata()).toMatchObject({
      format: 'png',
      width: 1200,
      height: 630,
    });
    const graph = JSON.parse(
      html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1],
    )['@graph'];
    const person = graph.find((item) => item['@type'] === 'Person');
    expect(person.name).toBe(meta.author);
    expect(graph.find((item) => item['@type'] === 'WebSite').url).toBe(origin + '/');
    if (isNote) {
      const article = graph.find((item) => item['@type'] === 'BlogPosting');
      expect(article.author['@id']).toBe(person['@id']);
      expect(article.datePublished).toBe(html.match(/<time datetime="([^"]+)"/)[1]);
      expect(meta['article:published_time']).toBe(article.datePublished);
      expect(article.headline).toBe(meta['og:title']);
    }
  });

test('large article images offer a smaller download and a high-density version', async () => {
  for (const page of pages.filter((path) => path.startsWith('notes/'))) {
    const images = [];
    new HTMLRewriter()
      .on('article img', {
        element(el) {
          if (Number(el.getAttribute('width')) <= 768 || el.getAttribute('src').endsWith('.svg'))
            return;
          images.push(el.getAttribute('srcset') ?? '');
          expect(el.getAttribute('sizes')).toBeTruthy();
        },
      })
      .transform(await Bun.file('dist/' + page).text());
    for (const srcset of images) {
      const widths = [];
      for (const candidate of srcset.split(',')) {
        const [url, descriptor] = candidate.trim().split(/\s+/);
        const { width } = await sharp('dist' + url).metadata();
        expect(descriptor).toBe(width + 'w');
        widths.push(width);
      }
      expect(Math.min(...widths)).toBeLessThanOrEqual(480);
      expect(Math.max(...widths)).toBeGreaterThan(768);
    }
  }
});
