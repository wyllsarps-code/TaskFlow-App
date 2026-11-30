import { useCallback, useRef, useState } from 'react';

const identity = (value) => value;

function readStoredValue(key, initialValue, deserialize) {
  let raw;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return initialValue; // storage blocked (some private modes)
  }
  if (raw === null) return initialValue;

  try {
    return deserialize(JSON.parse(raw));
  } catch {
    // Corrupted JSON. Keep a backup copy before it gets overwritten,
    // so the data could still be recovered by hand.
    try {
      window.localStorage.setItem(`${key}:corrupted`, raw);
    } catch {
      // Nothing more we can do; carry on with the initial value.
    }
    return initialValue;
  }
}

/**
 * Like useState, but the value survives page reloads.
 *
 * Options:
 * - serialize(value): turns state into something JSON-friendly before saving
 * - deserialize(stored): checks/repairs what was loaded (bad data in, safe data out)
 *   Pass functions defined outside your component so they stay the same every render.
 *
 * Returns [value, setValue, error]. setValue accepts a value or an updater function,
 * just like useState. `error` is set when saving fails (for example storage is full),
 * so the UI can tell the user.
 */
export function useLocalStorage(
  key,
  initialValue,
  { serialize = identity, deserialize = identity } = {},
) {
  // Passing a function to useState means localStorage is read once, on the first
  // render, instead of on every render.
  const [value, setValue] = useState(() => readStoredValue(key, initialValue, deserialize));
  const [error, setError] = useState(null);

  // Always holds the latest value, so two updates in a row (e.g. add then toggle in
  // one click) each build on the previous one instead of on a stale render.
  const latestValue = useRef(value);

  // We save inside the setter instead of in a useEffect. Saving happens *because*
  // something changed, so it belongs with the change, and nothing is written on
  // first load or re-written on every render.
  const setStoredValue = useCallback(
    (update) => {
      const next = typeof update === 'function' ? update(latestValue.current) : update;
      latestValue.current = next;
      setValue(next);
      try {
        window.localStorage.setItem(key, JSON.stringify(serialize(next)));
        setError(null);
      } catch (err) {
        setError(err);
      }
    },
    [key, serialize],
  );

  return [value, setStoredValue, error];
}
