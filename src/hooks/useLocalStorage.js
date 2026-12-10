import { useEffect, useState } from "react";

/** useState that survives page reloads. Falls back silently if storage is blocked. */
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initial : JSON.parse(raw);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* private mode or storage full: ignore */
    }
  }, [key, value]);
  return [value, setValue];
}
