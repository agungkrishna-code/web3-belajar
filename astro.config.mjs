import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: process.env.SITE_URL || 'https://agungkrishna-code.github.io/web3-belajar/',
  base: process.env.BASE_PATH || '/',
  integrations: [mdx({ smartypants: false }), react()],
  vite: { plugins: [tailwindcss()], worker: { format: 'es' } },
  compressHTML: true,
});
