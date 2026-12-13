import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.dronaadhesive.com',
  output: 'static',
  trailingSlash: 'always',
  build: {
    assets: 'assets/bundle',
    inlineStylesheets: 'auto',
  },
  vite: {
    build: {
      chunkSizeWarningLimit: 650,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/three/examples/')) {
              return 'three-addons';
            }
            if (id.includes('node_modules/three/')) {
              return 'three-core';
            }
            if (id.includes('node_modules/gsap/')) {
              return 'gsap-vendor';
            }
          },
        },
      },
    },
  },
});
