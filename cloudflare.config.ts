import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'web',
    compatibilityDate: '2026-12-17',
    domains: ['strykr.dev'],
    workersDev: false,
    previewUrls: true,
  },
});
