import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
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
