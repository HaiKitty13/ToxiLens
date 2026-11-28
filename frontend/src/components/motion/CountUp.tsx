import { useEffect, useRef } from 'react';
import { useInView } from 'motion/react';
import { animate } from 'animejs';

/** Number that counts up from 0 when scrolled into view (anime.js). */
export function CountUp({ value, decimals = 0, duration = 1400 }: { value: number; decimals?: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const format = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = format(value);
      return;
    }
    const counter = { n: 0 };
    const anim = animate(counter, {
      n: value,
      duration,
      ease: 'outExpo',
      onUpdate: () => {
        el.textContent = format(counter.n);
      },
    });
    return () => {
      anim.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value, decimals, duration]);

  return <span ref={ref}>{format(inView ? 0 : value)}</span>;
}
