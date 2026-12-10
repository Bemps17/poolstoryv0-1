import { useEffect, useRef } from 'react';

/**
 * Android back button. Components register a handler while they are "open"
 * (a sheet, a screen); the most recent one handles the press. When none is
 * registered, the app exits. Wired to the Capacitor backButton event in App.tsx.
 */
const stack: { current: () => void }[] = [];

export function useBackHandler(active: boolean, handler: () => void) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  }, [handler]);

  useEffect(() => {
    if (!active) return;
    const entry = { get current() { return ref.current; } };
    stack.push(entry);
    return () => {
      const i = stack.lastIndexOf(entry);
      if (i >= 0) stack.splice(i, 1);
    };
  }, [active]);
}

/** Runs the topmost handler. Returns false when nothing handled the press. */
export function handleBack(): boolean {
  const top = stack[stack.length - 1];
  if (!top) return false;
  top.current();
  return true;
}
