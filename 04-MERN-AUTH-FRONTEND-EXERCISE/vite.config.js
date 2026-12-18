import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Replace with your Render backend URL when testing against Render directly
const BACKEND = process.env.VITE_BACKEND_URL || 'http://localhost:5000';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: BACKEND, changeOrigin: true },
    },
  },
});
