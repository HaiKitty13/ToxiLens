import { useEffect, useRef } from 'react';
import { animate } from 'animejs';

/**
 * Animates a number into a text node with anime.js whenever `value` changes.
 * Returns a ref for the element that shows the number. Respects reduced motion.
 */
export function useCountUp<T extends HTMLElement>(
  value: number,
  format: (n: number) => string,
  duration = 900,
) {
  const ref = useRef<T>(null);
  const formatRef = useRef(format);
  formatRef.current = format;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = formatRef.current(value);
      return;
    }
    const counter = { n: 0 };
    const anim = animate(counter, {
      n: value,
      duration,
      ease: 'outExpo',
      onUpdate: () => {
        el.textContent = formatRef.current(counter.n);
      },
    });
    return () => {
      anim.pause();
    };
  }, [value, duration]);

  return ref;
}
