'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';

type Options<T extends string> = {
  storageKey: string;
  /** Attribute stamped on `<html>`, e.g. `data-theme`. */
  attribute: string;
  /**
   * Cycle order. The first entry is the default and is represented by the
   * attribute being *absent*, so CSS can treat "unset" as the base case.
   */
  values: readonly T[];
};

/**
 * Builds a hook for one appearance preference kept on `<html>` and remembered
 * in localStorage.
 *
 * Two things make this worth sharing rather than writing per preference. The
 * stored value is external state — another tab can change it — so it is read
 * through `useSyncExternalStore` instead of being copied into React state by
 * an effect. And the value has to reach the document before first paint, or a
 * reload flashes the default; the returned script does that, and pairing it
 * with the reader here keeps the two from drifting apart.
 */
export function createHtmlPreference<T extends string>({
  storageKey,
  attribute,
  values,
}: Options<T>) {
  const changeEvent = `rt-preference:${storageKey}`;
  const fallback = values[0];

  const read = (): T => {
    const stored = window.localStorage.getItem(storageKey);
    return (values as readonly string[]).includes(stored ?? '')
      ? (stored as T)
      : fallback;
  };

  const subscribe = (onChange: () => void) => {
    window.addEventListener('storage', onChange);
    window.addEventListener(changeEvent, onChange);
    return () => {
      window.removeEventListener('storage', onChange);
      window.removeEventListener(changeEvent, onChange);
    };
  };

  const usePreference = () => {
    const value = useSyncExternalStore(subscribe, read, () => fallback);

    // Writing to the document is a side effect on an external system, which is
    // what an effect is actually for.
    useEffect(() => {
      const root = document.documentElement;
      if (value === fallback) {
        root.removeAttribute(attribute);
      } else {
        root.setAttribute(attribute, value);
      }
    }, [value]);

    const set = useCallback((next: T) => {
      window.localStorage.setItem(storageKey, next);
      // `storage` only fires in other tabs, so this one is told directly.
      window.dispatchEvent(new Event(changeEvent));
    }, []);

    const cycle = useCallback(() => {
      const index = values.indexOf(read());
      set(values[(index + 1) % values.length]);
    }, [set]);

    return { value, set, cycle };
  };

  /** Inlined into the document head; runs before the first paint. */
  const bootstrapScript = `
try {
  var v = localStorage.getItem(${JSON.stringify(storageKey)});
  if (v && v !== ${JSON.stringify(fallback)} && ${JSON.stringify(values)}.indexOf(v) > -1) {
    document.documentElement.setAttribute(${JSON.stringify(attribute)}, v);
  }
} catch (e) {}
`;

  return { usePreference, bootstrapScript };
}
