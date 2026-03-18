import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: true, // permite acesso pelo IP local da rede
    port: 3000,
  },
});
