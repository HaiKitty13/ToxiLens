import { Biohazard, ShieldCheck, Scale } from 'lucide-react';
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

/** One-line summary above the two result cards. */
export function VerdictSummary({ verdicts }: { verdicts: Verdict[] }) {
  if (verdicts.length < 2) return null;
  const agree = verdicts[0] === verdicts[1];
  const v = verdicts[0];
  return (
    <motion.div
      key={verdicts.join('-')}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex items-center gap-3 rounded-xl border-l-4 bg-background px-4 py-3 shadow-soft',
        !agree ? 'border-brand' : v === 'toxic' ? 'border-toxic' : 'border-nontoxic',
      )}
      role="status"
    >
      {agree ? (
        <VerdictIcon verdict={v} size="sm" />
      ) : (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground">
          <Scale className="h-5 w-5" aria-hidden />
        </span>
      )}
      <p className="text-sm">
        {agree ? (
          <>
            Both models classify this text as{' '}
            <strong className={v === 'toxic' ? 'text-toxic' : 'text-nontoxic'}>{v === 'toxic' ? 'Toxic' : 'Non-Toxic'}</strong>.
          </>
        ) : (
          <>
            <strong>The models disagree</strong>: IndoBERTweet says{' '}
            <strong className={verdicts[0] === 'toxic' ? 'text-toxic' : 'text-nontoxic'}>{verdicts[0] === 'toxic' ? 'Toxic' : 'Non-Toxic'}</strong>, NusaBERT says{' '}
            <strong className={verdicts[1] === 'toxic' ? 'text-toxic' : 'text-nontoxic'}>{verdicts[1] === 'toxic' ? 'Toxic' : 'Non-Toxic'}</strong>.
          </>
        )}
      </p>
    </motion.div>
  );
}
