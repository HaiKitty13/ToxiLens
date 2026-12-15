import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Eraser, History, Sparkles, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MAX_TEXT_LENGTH } from '@/config/api';
import { ACTIVE_MODEL, EXAMPLE_TEXTS } from '@/config/modes';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { usePrediction } from '@/hooks/usePrediction';
import { usePredictionHistory, type HistoryItem } from '@/hooks/usePredictionHistory';
import { cn, formatPercent } from '@/lib/utils';
import { hasErrors, validatePrediction } from '@/lib/validation';
import { resultForVote, VOTE_OPTIONS, voteOption, type VoteChoice } from '@/lib/votes';
import { ResultPanel } from './ResultPanel';

/** Example chips, numbered in order; the label does not hint at the expected verdict. */
const EXAMPLES = EXAMPLE_TEXTS.map((text, i) => ({ text, n: i + 1 }));

/** How many recent predictions are listed (more are kept in storage for instant reuse). */
const MAX_HISTORY_SHOWN = 5;

export function PredictionWorkbench() {
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [analyzedText, setAnalyzedText] = useState<string | null>(null);
  // Kept in memory only: never stored and never sent (the API scores every group).
  const [vote, setVote] = useState<VoteChoice>('none');
  const model = ACTIVE_MODEL;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const prediction = usePrediction();
  const history = usePredictionHistory();

  const errors = useMemo(() => validatePrediction(text), [text]);
  const loading = prediction.status === 'loading';
  const overLimit = text.length > MAX_TEXT_LENGTH;
  const nearLimit = text.length > MAX_TEXT_LENGTH * 0.9;
  const showTextError = (submitted || overLimit) && errors.text;
  const stale = prediction.status === 'success' && analyzedText !== null && text.trim() !== analyzedText;

  // Persist finished predictions (localStorage, newest first, no duplicates).
  const addToHistory = history.add;
  useEffect(() => {
    if (prediction.status !== 'success' || !prediction.result || analyzedText === null) return;
    addToHistory(analyzedText, prediction.result);
  }, [prediction.status, prediction.result, analyzedText, addToHistory]);

  /**
   * Analyze `value`. A text that was already predicted is answered from history
   * instantly, without calling the API; `force` always asks the API (retry).
   */
  const runOn = (value: string, force = false) => {
    const trimmed = value.trim();
    setAnalyzedText(trimmed);
    const cached = force ? null : history.find(trimmed);
    if (cached?.result.groups) prediction.show(cached.result);
    else void prediction.submit(trimmed);
    // Below lg the results sit under the form; bring them into view (also closes the mobile keyboard).
    if (!window.matchMedia('(min-width: 1024px)').matches) {
      textareaRef.current?.blur();
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  };

  const run = () => {
    setSubmitted(true);
    if (hasErrors(errors)) {
      textareaRef.current?.focus();
      return;
    }
    runOn(text);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    run();
  };

  const loadText = (value: string, autoRun = false) => {
    setText(value);
    setSubmitted(false);
    if (autoRun) runOn(value);
    else textareaRef.current?.focus();
  };

  const handleClear = () => {
    prediction.reset();
    setAnalyzedText(null);
    loadText('');
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
      {/* Input */}
      <div className="min-w-0 space-y-4 lg:sticky lg:top-20">
        <Card className="border-t-4 border-t-brand bg-background p-4 shadow-lift sm:p-5">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="input-text" className="text-sm font-semibold">
                Text to analyze
              </label>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground"
                title={model.description}
              >
                <model.icon className="h-3.5 w-3.5 text-brand" aria-hidden />
                {model.label}
              </span>
            </div>

            <div className="relative">
              <textarea
                id="input-text"
                ref={textareaRef}
                value={text}
                rows={5}
                disabled={loading}
                onChange={(e) => setText(e.target.value)}
                placeholder="Tulis kalimat atau tweet berbahasa Indonesia di sini…"
                aria-invalid={Boolean(showTextError)}
                aria-describedby="input-text-help"
                className={cn(
                  'w-full resize-y rounded-xl border bg-background px-4 pb-8 pt-3 text-sm leading-6 transition-colors',
                  'placeholder:text-muted-foreground/70 hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60',
                  showTextError ? 'border-destructive' : 'border-input',
                )}
              />
              <span
                className={cn(
                  'pointer-events-none absolute bottom-2.5 right-3 text-xs tabular-nums',
                  overLimit ? 'font-semibold text-destructive' : nearLimit ? 'text-warning' : 'text-muted-foreground',
                )}
              >
                {text.length} / {MAX_TEXT_LENGTH}
              </span>
            </div>

            <AnimatePresence initial={false}>
              {showTextError && (
                <motion.p
                  id="input-text-help"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="-mt-2 text-xs font-medium text-destructive"
                  role="alert"
                >
                  {showTextError}
                </motion.p>
              )}
            </AnimatePresence>

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium text-muted-foreground">Your 2024 presidential vote</legend>
              <div className="flex flex-wrap gap-1.5" role="radiogroup">
                {VOTE_OPTIONS.map((o) => {
                  const active = vote === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setVote(o.value)}
                      title={o.detail}
                      className={cn(
                        'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
                        active ? 'border-brand bg-brand text-brand-foreground' : 'bg-background hover:border-foreground/30 hover:bg-accent',
                      )}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground">
                {vote === 'none' ? (
                  'Optional. Pick a candidate pair to see how annotators who voted the same way would label the text; otherwise the result averages all four groups.'
                ) : (
                  <>
                    <span className="font-medium text-foreground">{voteOption(vote).detail}</span>. Your choice stays in this
                    browser and can be changed after a prediction.
                  </>
                )}
              </p>
            </fieldset>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">Try an example</p>
              <div className="flex flex-wrap gap-1.5">
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex.text}
                    type="button"
                    disabled={loading}
                    onClick={() => loadText(ex.text, true)}
                    title={ex.text}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border bg-background px-2.5 py-1 text-xs font-medium transition-colors',
                      'hover:border-foreground/30 hover:bg-accent disabled:opacity-50',
                    )}
                  >
                    Example {ex.n}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button type="submit" size="lg" className="flex-1" loading={loading} disabled={loading}>
                {!loading && <Sparkles className="h-4 w-4" aria-hidden />}
                {loading ? 'Analyzing…' : 'Predict toxicity'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleClear}
                disabled={loading || (text.length === 0 && prediction.status === 'idle')}
                aria-label="Clear text and result"
                title="Clear text and result"
              >
                <Eraser className="h-4 w-4" aria-hidden />
              </Button>
            </div>
          </form>
        </Card>

        {history.items.length > 0 && (
          <RecentList
            items={history.items.slice(0, MAX_HISTORY_SHOWN)}
            vote={vote}
            disabled={loading}
            onPick={(t) => loadText(t, true)}
            onClear={history.clear}
          />
        )}
      </div>

      {/* Results */}
      <div ref={resultsRef} className="min-w-0 scroll-mt-20">
        <ResultPanel
          status={prediction.status}
          result={prediction.result}
          error={prediction.error}
          vote={vote}
          stale={stale}
          onRetry={() => runOn(stale ? text : analyzedText ?? text, !stale)}
        />
      </div>
    </div>
  );
}

interface RecentListProps {
  items: HistoryItem[];
  vote: VoteChoice;
  disabled: boolean;
  onPick: (text: string) => void;
  onClear: () => void;
}

function RecentList({ items, vote, disabled, onPick, onClear }: RecentListProps) {
  return (
    <Card className="min-w-0 bg-background p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <History className="h-3.5 w-3.5" aria-hidden />
          Recent
        </p>
        <button
          type="button"
          disabled={disabled}
          onClick={onClear}
          title="Clear history"
          aria-label="Clear history"
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
        >
          <Trash2 className="h-3 w-3" aria-hidden />
          Clear
        </button>
      </div>
      <ul className="space-y-1">
        <AnimatePresence initial={false}>
          {items.map((item) => {
            const shown = resultForVote(item.result, vote).result;
            return (
            <motion.li key={item.text} layout className="min-w-0" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onPick(item.text)}
                title="Show this result again"
                className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm sm:py-1.5 transition-colors hover:bg-accent disabled:opacity-50"
              >
                <span className={cn('h-2 w-2 shrink-0 rounded-full', shown.label === 'toxic' ? 'bg-toxic' : 'bg-nontoxic')} aria-hidden />
                <span className="min-w-0 flex-1 truncate">{item.text}</span>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                  {shown.label === 'toxic' ? 'Toxic' : 'Non-toxic'}
                  {shown.confidence !== null && ` · ${formatPercent(shown.confidence, 0)}`}
                </span>
              </button>
            </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </Card>
  );
}
