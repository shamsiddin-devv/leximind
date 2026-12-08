import { useCallback, useRef, useState } from 'react';

export function readCheckpoint<T>(key: string | undefined): T | undefined {
  if (!key) return;
  try {
    const value = localStorage.getItem(key);
    return value === null ? undefined : JSON.parse(value) as T;
  } catch { return undefined; }
}

export function writeCheckpoint<T>(key: string | undefined, value?: T) {
  if (!key) return;
  try {
    if (value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch { /* Keep the current draft usable when browser storage is unavailable. */ }
}

export function useCheckpoint<T>(key: string | undefined, initial: () => T) {
  const [value, setValue] = useState(initial);
  const current = useRef(value);
  const update = useCallback((change: (previous: T) => T) => {
    const next = change(current.current);
    current.current = next;
    writeCheckpoint(key, next);
    setValue(next);
  }, [key]);
  return [value, update] as const;
}
