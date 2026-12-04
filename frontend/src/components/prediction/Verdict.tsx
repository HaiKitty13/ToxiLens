import { Biohazard, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export type Verdict = 'toxic' | 'nontoxic';

/** Toxic = biohazard, non-toxic = shield with check; pops in with a pulse ring. */
export function VerdictIcon({ verdict, size = 'lg' }: { verdict: Verdict; size?: 'sm' | 'lg' }) {
  const Icon = verdict === 'toxic' ? Biohazard : ShieldCheck;
  const box = size === 'lg' ? 'h-14 w-14 rounded-2xl' : 'h-9 w-9 rounded-xl';
  // Set inline (with the palette hex as fallback) so the icon never ends up white-on-white.
  const fill = { backgroundColor: verdict === 'toxic' ? 'hsl(var(--toxic, 0 64% 55%))' : 'hsl(var(--nontoxic, 146 50% 36%))' };
  return (
    <span className={cn('relative inline-flex shrink-0', box)}>
      <span
        className={cn('absolute inset-0 animate-ping opacity-30 [animation-iteration-count:2]', box)}
        style={fill}
        aria-hidden
      />
      <motion.span
        key={verdict}
        initial={{ scale: 0.6, rotate: verdict === 'toxic' ? -30 : 30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 16 }}
        className={cn('relative flex items-center justify-center shadow-soft', box)}
        style={{ ...fill, color: '#FFFFFF' }}
      >
        <Icon className={size === 'lg' ? 'h-7 w-7' : 'h-5 w-5'} aria-hidden />
      </motion.span>
    </span>
  );
}
