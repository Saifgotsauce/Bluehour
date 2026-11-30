// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { NOINDEX } from './src/data/seo.js';
import googlePreview from './src/integrations/google-preview.mjs';

// The site address comes from SITE_URL if you set it, otherwise from Vercel's production domain.
// While the site is only on *.vercel.app, every page is marked noindex (see src/layouts/Base.astro).
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_URL || (vercelDomain ? `https://${vercelDomain}` : 'https://blue-hour-site.vercel.app');

export default defineConfig({
  site,
  trailingSlash: 'never',
  build: { format: 'file' },
  // Pages marked noindex (the NOINDEX list in src/data/seo.js) stay out of the sitemap so Google gets one consistent signal.
  integrations: [googlePreview(), sitemap({ filter: (page) => !NOINDEX.includes(new URL(page).pathname.replace(/^\/|\/$/g, '')) })],
});
