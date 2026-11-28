import { Fragment, useLayoutEffect, useRef } from 'react';
import { animate, stagger, utils } from 'animejs';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Heading whose words rise in one by one (anime.js). */
export function AnimatedTitle({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    const words = ref.current.querySelectorAll('[data-word]');
    utils.set(words, { opacity: 0, translateY: 28 });
    const anim = animate(words, {
      opacity: 1,
      translateY: 0,
      duration: 800,
      delay: stagger(70, { start: 100 }),
      ease: 'outExpo',
    });
    return () => {
      anim.revert();
    };
  }, [text]);

  return (
    <h1 ref={ref} className={className} aria-label={text}>
      {text.split(' ').map((word, i) => (
        <Fragment key={i}>
          <span aria-hidden data-word className="inline-block">
            {word}
          </span>{' '}
        </Fragment>
      ))}
    </h1>
  );
}
