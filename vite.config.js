import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit()],
  server: {
    port: 3000,
    fs: {
      strict: false
    }
  },
  optimizeDeps: {
    include: ['compromise', 'date-fns', 'graphql-request']
  },
  ssr: {
    noExternal: ['compromise', 'date-fns', 'graphql-request']
  },
  build: {
    target: 'esnext',
    minify: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'compromise': ['compromise'],
          'date-fns': ['date-fns']
        }
      }
    }
  }
});