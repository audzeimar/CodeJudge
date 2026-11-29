import { useCallback, useState } from 'react';

function readValue<T>(key: string, initialValue: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? initialValue : (JSON.parse(raw) as T);
  } catch {
    // fallback to the initial value if localStorage is corrupted or blocked
    return initialValue;
  }
}

// works like useState, but the value survives page reloads
export function useLocalStorage<T>(key: string, initialValue: T) {
  // remember which key the value belongs to
  const [state, setState] = useState(() => ({ key, value: readValue(key, initialValue) }));

  // key changed (e.g. user opened a different problem) -> load that key's value
  let current = state;
  if (state.key !== key) {
    current = { key, value: readValue(key, initialValue) };
    setState(current);
  }

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      setState((prev) => {
        const resolved = next instanceof Function ? next(prev.value) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // storage full or private mode, keep the value in memory anyway
        }
        return { key, value: resolved };
      });
    },
    [key],
  );

  return [current.value, setValue] as const;
}
