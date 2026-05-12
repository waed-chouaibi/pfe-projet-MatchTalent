// src/hooks/useOnClickOutside.js
import { useEffect } from 'react';

/**
 * Fires `handler` when a click/touch occurs outside of `ref`.
 * Safe to use with multiple refs — pass an array to exclude several elements.
 */
export const useOnClickOutside = (ref, handler, enabled = true) => {
  useEffect(() => {
    if (!enabled) return;
    const listener = (e) => {
      const refs = Array.isArray(ref) ? ref : [ref];
      if (refs.some(r => r.current && r.current.contains(e.target))) return;
      handler(e);
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler, enabled]);
};

/**
 * Fires `handler` when the Escape key is pressed.
 */
export const useEscapeKey = (handler, enabled = true) => {
  useEffect(() => {
    if (!enabled) return;
    const listener = (e) => {
      if (e.key === 'Escape') handler(e);
    };
    document.addEventListener('keydown', listener);
    return () => document.removeEventListener('keydown', listener);
  }, [handler, enabled]);
};