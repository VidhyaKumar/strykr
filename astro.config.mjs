import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://strykr.dev',
  image: {
    layout: 'constrained',
    responsiveStyles: true,
    breakpoints: [384, 480, 640, 768, 1080, 1280, 1536],
  },
  build: { inlineStylesheets: 'always' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  markdown: {
    shikiConfig: {
      theme: {
        name: 'strykr',
        type: 'dark',
        fg: 'var(--color-text-primary)',
        bg: 'var(--color-bg-surface)',
        settings: [
          {
            scope: ['keyword', 'storage'],
            settings: { foreground: 'var(--color-syntax-keyword)' },
          },
        ],
      },
    },
  },
  integrations: [mdx(), sitemap()],
  devToolbar: { enabled: false },
});
