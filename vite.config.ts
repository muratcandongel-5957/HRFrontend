import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5185,
    strictPort: true,
    proxy: {
      '/api': 'http://127.0.0.1:5085',
      '/health': 'http://127.0.0.1:5085',
    },
  },
});
