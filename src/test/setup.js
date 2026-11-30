// Adds DOM matchers like toBeInTheDocument() to Vitest's expect.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom (our fake browser) doesn't implement <dialog>'s methods yet.
// These stand-ins do just enough for tests: toggle `open` and fire `close`.
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
}

// Unmount rendered components and clear storage so tests never leak into each other.
afterEach(() => {
  cleanup();
  localStorage.clear();
});
