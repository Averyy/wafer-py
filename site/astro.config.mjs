import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';
import { codeLayout } from './src/lib/code-layout.mjs';
import { codeTheme } from './src/styles/code-theme.mjs';

const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL: production } = process.env;

export default defineConfig({
  site: SITE_URL ?? (production ? `https://${production}` : 'http://localhost:4321'),
  output: 'static',
  trailingSlash: 'never',
  compressHTML: true,
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  markdown: {
    processor: satteri({ features: { smartPunctuation: false } }),
    shikiConfig: { theme: codeTheme, transformers: [codeLayout] },
  },
  vite: {
    build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'] },
  },
});
