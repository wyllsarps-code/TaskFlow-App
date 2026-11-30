import { useEffect, useRef } from 'react';

/**
 * When the focused element disappears (you deleted a task, or completed one in a
 * view that hides completed tasks), the browser drops focus to <body>. A keyboard
 * or screen reader user is then "lost" at the top of the page.
 *
 * This hook watches `trigger` (the visible task list). When it changes and focus
 * has fallen to <body>, it moves focus to `targetRef` instead.
 */
export function useFocusFallback(targetRef, trigger) {
  const previousTrigger = useRef(trigger);

  useEffect(() => {
    // Skip the first run (and StrictMode's repeat run): nothing was removed yet,
    // and stealing focus on page load would be annoying.
    if (previousTrigger.current === trigger) return;
    previousTrigger.current = trigger;

    if (document.activeElement === document.body || document.activeElement === null) {
      targetRef.current?.focus();
    }
  }, [targetRef, trigger]);
}
