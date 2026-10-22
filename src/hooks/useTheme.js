import { useCallback, useState } from 'react';

/* ============================================================
   A custom hook. Any function starting with `use` that calls other
   hooks is one -- it is just a way to bundle a piece of stateful
   logic so a component can reuse it in a single line.

   Subtlety worth knowing: the <body> class is applied EAGERLY here
   rather than inside a useEffect. The canvas reads its colours from
   CSS custom properties with getComputedStyle, and child effects run
   BEFORE parent effects in React -- so an effect in App would set the
   class after Graph had already read the old palette. Applying it
   synchronously sidesteps the ordering question entirely.
   ============================================================ */

function readStored() {
  // localStorage throws on some origins, so never trust it.
  try {
    return localStorage.getItem('theme') === 'day' ? 'day' : 'night';
  } catch {
    return 'night';
  }
}

function applyToDocument(theme) {
  document.body.classList.toggle('theme-day', theme === 'day');
  document.body.classList.toggle('theme-night', theme === 'night');
}

/* Called from main.jsx BEFORE React renders, so the very first paint
   already has the right palette on <body>. */
export function initTheme() {
  applyToDocument(readStored());
}

export function useTheme() {
  const [theme, setThemeState] = useState(readStored);

  const setTheme = useCallback((next) => {
    applyToDocument(next);                                   // synchronous
    try { localStorage.setItem('theme', next); } catch { /* not fatal */ }
    setThemeState(next);                                     // then re-render
  }, []);

  return [theme, setTheme];
}
