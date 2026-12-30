import { useCallback, useEffect, useState } from "react";

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

export const clearAllDrafts = () =>
  Object.keys(localStorage)
    .filter((key) => key.startsWith("draft:"))
    .forEach((key) => localStorage.removeItem(key));

// Form values that survive a refresh, a crash or an expired login.
export const useDraft = (key, saved) => {
  const [initial] = useState(saved);
  const [stored] = useState(() => read(key));
  const [values, setValues] = useState(() => ({ ...initial, ...stored }));
  const [restored, setRestored] = useState(Boolean(stored));
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;
    if (JSON.stringify(values) === JSON.stringify(initial)) {
      localStorage.removeItem(key);
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(values));
    } catch {
      // Storage full or blocked: writing still works, only without a draft.
    }
  }, [key, values, initial, done]);

  const clearDraft = useCallback(() => {
    setDone(true);
    localStorage.removeItem(key);
  }, [key]);

  const discardDraft = () => {
    setValues(initial);
    setRestored(false);
  };

  return [values, setValues, { restored, clearDraft, discardDraft }];
};
