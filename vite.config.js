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
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/**/*.test.{js,jsx}', 'src/test/**', 'src/main.jsx'],
      reporter: ['text', 'html'],
      // The run fails if coverage drops below these numbers, so gaps can't sneak in.
      thresholds: { statements: 90, branches: 85, functions: 90, lines: 90 },
    },
  },
});
