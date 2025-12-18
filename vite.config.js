import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        'healthAnalyzer-ai': resolve(__dirname, 'src/utils/healthAnalyzer-ai.js'),
      },
      output: {
        entryFileNames: '[name].js',
        format: 'iife',
        name: 'AIHealthAnalyzer'
      }
    },
    outDir: 'dist',
    emptyOutDir: false,
  },
  resolve: {
    alias: {
      '@xenova/transformers': '@xenova/transformers'
    }
  }
});
