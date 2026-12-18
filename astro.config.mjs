// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import serviceWorker from './integrations/service-worker.mjs';

// GitHub Pages project site: https://alapina.github.io/estonian-ci/
// Moving to another host or a domain of our own means changing `site` and `base` only (DESIGN.md 9.2).
export default defineConfig({
  site: 'https://alapina.github.io',
  base: '/estonian-ci',
  integrations: [preact(), serviceWorker()],
});
