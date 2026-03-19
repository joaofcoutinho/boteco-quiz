import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: true,   // acesso pelo IP da rede local
    port: 3000,
  },
  build: {
    target: 'esnext',
    minify: 'terser',
    terserOptions: {
      compress: { drop_console: false, passes: 2 },
    },
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules/phaser')) return 'phaser';
        },
      },
    },
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 3000,
  },
  preview: {
    host: true,
    port: 4173,
  },
});
