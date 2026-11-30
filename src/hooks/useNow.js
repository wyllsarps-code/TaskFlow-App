import { useEffect, useState } from 'react';

/**
 * The current time, refreshed every `intervalMs` (default: one minute).
 *
 * Why? "Overdue" depends on the clock, but React only re-renders when state
 * changes. Without this, a task due at 3:00 PM would still look on time at
 * 3:30 PM until you clicked something.
 */
export function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    // Cleanup: stop the timer when the component unmounts or the interval changes.
    // Forgetting this is a classic memory leak.
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}
