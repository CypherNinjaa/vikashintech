import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { seoPrerenderPlugin } from './scripts/seo-prerender.js';

export default defineConfig({
  base: '/',
  plugins: [seoPrerenderPlugin()],
  build: {
    rolldownOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        case: resolve(import.meta.dirname, 'case.html'),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/lenis')) return 'lenis';
          if (id.includes('gsap/SplitText')) return 'splittext';
          if (id.includes('node_modules/gsap')) return 'gsap';
        },
      },
    },
  },
});
