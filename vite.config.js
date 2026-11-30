import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // jsdom gives tests a fake browser (document, window, localStorage).
    environment: 'jsdom',
    // Lets tests use describe/it/expect without importing them in every file.
    globals: true,
    setupFiles: './src/test/setup.js',
  },
});
