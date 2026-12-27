import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';
import { codeLayout } from './src/lib/code-layout.mjs';
import { codeTheme } from './src/styles/code-theme.mjs';

export default defineConfig({
  site: 'https://www.wafer-py.com',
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
