// Adds DOM matchers like toBeInTheDocument() to Vitest's expect.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Unmount rendered components and clear storage so tests never leak into each other.
afterEach(() => {
  cleanup();
  localStorage.clear();
});
