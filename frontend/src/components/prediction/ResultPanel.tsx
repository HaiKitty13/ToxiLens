import type { ReactNode } from 'react';
import { AlertTriangle, ArrowRight, CircleSlash, Loader2, RotateCcw, ScanSearch, Users } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from 'recharts';
import { VerdictIcon } from './Verdict';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { CATEGORY_HIGHLIGHT_THRESHOLD } from '@/config/api';
import { useCountUp } from '@/hooks/useCountUp';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn, formatPercent } from '@/lib/utils';
import type { ApiError } from '@/services/api';
import type { GroupPrediction, PredictionResult, RequestStatus } from '@/types/api';
import { resultForVote, voteOption, type VoteChoice } from '@/lib/votes';

/** Short, readable names for the five Stage 2 categories returned by the API. */
const CATEGORY_LABELS: Record<string, string> = {
  insults: 'Insults',
  identity_attack: 'Identity attack',
  threat_incitement_to_violence: 'Threat / violence',
  profanity_obscenity: 'Profanity',
  sexually_explicit: 'Sexually explicit',
};

const fade = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.25, ease: 'easeOut' },
} as const;

interface ResultPanelProps {
  status: RequestStatus;
  result: PredictionResult | null;
  error: ApiError | null;
  /** The user's 2024 presidential vote; 'none' shows the average over all groups. */
  vote: VoteChoice;
  /** True when the textarea no longer matches the text that produced `result`. */
  stale: boolean;
  onRetry: () => void;
}

export function ResultPanel({ status, result: raw, error, vote, stale, onRetry }: ResultPanelProps) {
  const picked = raw ? resultForVote(raw, vote) : null;
  const result = picked?.result ?? null;
  const byGroup = picked?.byGroup ?? false;
  const toxic = result?.label === 'toxic';
  const stage = status === 'loading' ? 1 : status === 'success' ? (toxic ? 3 : 2) : 0;

  return (
    <div className="space-y-4" aria-live="polite">
      <Pipeline stage={stage} toxic={toxic} />

      <AnimatePresence mode="wait" initial={false}>
        {status === 'idle' && (
          <motion.div key="idle" {...fade}>
            <EmptyState />
          </motion.div>
        )}
        {status === 'loading' && (
          <motion.div key="loading" {...fade}>
            <LoadingState />
          </motion.div>
        )}
        {status === 'error' && error && (
          <motion.div key="error" {...fade}>
            <ErrorState error={error} onRetry={onRetry} />
          </motion.div>
        )}
        {status === 'success' && result && (
          <motion.div key={`success-${vote}-${result.label}-${result.confidence}`} {...fade} className="space-y-4">
            {stale && (
              <p className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-xs">
                <span className="min-w-0 flex-1 basis-48">The text has changed since this result. Run the model again to update it.</span>
                <Button variant="outline" size="sm" onClick={onRetry} className="h-7 shrink-0 bg-background">
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                  Re-run
                </Button>
              </p>
            )}
            {vote !== 'none' && !byGroup && (
              <p className="rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-xs">
                The result for {voteOption(vote).group} is unavailable right now, so the average over all groups is shown instead.
              </p>
            )}
            <VerdictCard result={result} source={byGroup ? `As ${voteOption(vote).group}` : 'Average of all groups'} />
            {toxic ? <CategoryCard result={result} /> : <SkippedStage2 />}
            <GroupCard groups={result.groups ?? null} vote={vote} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Pipeline strip: shows where the text is in the two-stage process           */
/* -------------------------------------------------------------------------- */

function Pipeline({ stage, toxic }: { stage: number; toxic: boolean }) {
  // stage: 0 idle, 1 running, 2 done after Stage 1 (non-toxic), 3 done after Stage 2
  const steps = [
    { label: 'Stage 1', hint: 'Toxic or not', state: stage === 1 ? 'active' : stage >= 2 ? 'done' : 'todo' },
    {
      label: 'Stage 2',
      hint: 'Toxicity types',
      state: stage === 1 ? 'todo' : stage === 3 ? 'done' : stage === 2 ? 'skipped' : 'todo',
    },
  ] as const;

  return (
    <ol className="flex items-center gap-2 text-xs" aria-label="Prediction pipeline">
      {steps.map((step, i) => (
        <li key={step.label} className="flex min-w-0 flex-1 items-center gap-2">
          <motion.span
            layout
            className={cn(
              'flex min-w-0 flex-1 items-center gap-2 rounded-full border px-2.5 py-1.5 transition-colors sm:px-3',
              step.state === 'done' && (i === 0 && !toxic ? 'border-nontoxic/40 bg-nontoxic-soft' : 'border-toxic/40 bg-toxic-soft'),
              step.state === 'active' && 'border-brand/50 bg-accent',
              step.state === 'skipped' && 'border-dashed text-muted-foreground',
              step.state === 'todo' && 'bg-background text-muted-foreground',
            )}
          >
            {step.state === 'active' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-brand" aria-hidden />
            ) : step.state === 'skipped' ? (
              <CircleSlash className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  step.state === 'done' ? (i === 0 && !toxic ? 'bg-nontoxic' : 'bg-toxic') : 'bg-muted-foreground/40',
                )}
                aria-hidden
              />
            )}
            <span className="font-semibold">{step.label}</span>
            <span className="hidden truncate text-muted-foreground sm:inline">
              {step.state === 'skipped' ? 'Skipped' : step.hint}
            </span>
          </motion.span>
          {i === 0 && <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />}
        </li>
      ))}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */
/* States                                                                     */
/* -------------------------------------------------------------------------- */

function StatusCard({ icon, title, children, action, tone = 'brand' }: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  action?: ReactNode;
  tone?: 'brand' | 'destructive';
}) {
  return (
    <Card className={cn('flex flex-col gap-3 border-t-4 bg-background p-4 shadow-lift sm:flex-row sm:items-center sm:gap-4 sm:p-5', tone === 'brand' ? 'border-t-brand' : 'border-t-destructive')}>
      <span
        className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
          tone === 'brand' ? 'bg-brand text-brand-foreground' : 'bg-destructive/10 text-destructive',
        )}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-bold">{title}</h3>
        <div className="text-sm text-muted-foreground">{children}</div>
      </div>
      {action}
    </Card>
  );
}

function EmptyState() {
  return (
    <StatusCard icon={<ScanSearch className="h-5 w-5" aria-hidden />} title="No prediction yet">
      Type or paste an Indonesian sentence, then press <strong>Predict toxicity</strong>.
    </StatusCard>
  );
}

function LoadingState() {
  return (
    <Card className="space-y-4 border-t-4 border-t-brand bg-background p-5 shadow-lift" role="status">
      <span className="sr-only">Analyzing text…</span>
      <div className="flex items-center gap-4" aria-hidden>
        <div className="h-24 w-24 shrink-0 animate-pulse rounded-full border-[10px] border-muted" />
        <div className="flex-1 space-y-2.5">
          <div className="h-3 w-24 animate-pulse rounded-full bg-muted" />
          <div className="h-7 w-40 animate-pulse rounded-lg bg-muted" />
          <div className="h-3 w-56 max-w-full animate-pulse rounded-full bg-muted" />
        </div>
      </div>
    </Card>
  );
}

function ErrorState({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  return (
    <StatusCard
      tone="destructive"
      icon={<AlertTriangle className="h-5 w-5" aria-hidden />}
      title={error.kind === 'network' || error.kind === 'timeout' ? 'Connection problem' : 'Prediction failed'}
      action={
        <Button variant="outline" size="sm" onClick={onRetry} className="shrink-0 self-start sm:self-auto">
          <RotateCcw className="h-4 w-4" aria-hidden />
          Try again
        </Button>
      }
    >
      <span role="alert">{error.friendlyMessage}</span>
    </StatusCard>
  );
}

/* -------------------------------------------------------------------------- */
/* Stage 1: verdict with a radial confidence gauge                            */
/* -------------------------------------------------------------------------- */

function VerdictCard({ result, source }: { result: PredictionResult; source: string }) {
  const toxic = result.label === 'toxic';
  const confidence = result.confidence ?? 0;
  const countRef = useCountUp<HTMLSpanElement>(confidence * 100, (n) => `${n.toFixed(0)}%`);
  const config = {
    confidence: { label: 'Confidence', color: toxic ? 'hsl(var(--toxic))' : 'hsl(var(--nontoxic))' },
  } satisfies ChartConfig;

  return (
    <Card
      className={cn(
        'flex items-center gap-4 border-t-4 p-4 shadow-lift sm:gap-5 sm:p-5',
        toxic ? 'border-toxic/40 border-t-toxic bg-toxic-soft' : 'border-nontoxic/40 border-t-nontoxic bg-nontoxic-soft',
      )}
    >
      {result.confidence !== null && (
        <div className="relative h-28 w-28 shrink-0 sm:h-32 sm:w-32">
          <ChartContainer config={config} className="aspect-square h-full w-full">
            <RadialBarChart
              data={[{ key: 'confidence', value: confidence * 100, fill: 'var(--color-confidence)' }]}
              margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
              startAngle={90}
              endAngle={-270}
              innerRadius="84%"
              outerRadius="100%"
            >
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} axisLine={false} />
              <RadialBar dataKey="value" background cornerRadius={8} isAnimationActive animationDuration={900} />
            </RadialBarChart>
          </ChartContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span ref={countRef} className="font-display text-xl font-extrabold tabular-nums leading-none sm:text-2xl">
              {formatPercent(confidence, 0)}
            </span>
            <span className="mt-1 text-[10px] font-medium leading-none text-muted-foreground sm:text-xs">confidence</span>
          </div>
        </div>
      )}

      <div className="min-w-0 flex-1 space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Stage 1 · Verdict · {source}</span>
        <div className="flex items-center gap-2.5 sm:gap-3">
          <VerdictIcon verdict={toxic ? 'toxic' : 'nontoxic'} size="sm" />
          <p className={cn('font-display text-2xl font-extrabold leading-none sm:text-3xl', toxic ? 'text-toxic' : 'text-nontoxic')}>
            {toxic ? 'Toxic' : 'Non-Toxic'}
          </p>
        </div>
        <p className="hidden text-sm text-muted-foreground min-[400px]:block">
          {toxic
            ? 'The model found harmful language. The categories below show which kinds.'
            : 'The model found no harmful language in this text.'}
        </p>
        {result.stage1Probabilities.length > 0 && (
          <p className="flex flex-wrap gap-x-4 text-xs text-muted-foreground">
            {result.stage1Probabilities.map((p) => (
              <span key={p.key}>
                {p.label} <span className="font-semibold tabular-nums text-foreground">{formatPercent(p.score)}</span>
              </span>
            ))}
          </p>
        )}
      </div>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Stage 2: toxicity categories as a horizontal bar chart                     */
/* -------------------------------------------------------------------------- */

const categoryConfig = {
  score: { label: 'Probability', color: 'hsl(var(--toxic))' },
} satisfies ChartConfig;

function CategoryCard({ result }: { result: PredictionResult }) {
  const data = result.categories.map((c) => ({
    key: c.key,
    label: CATEGORY_LABELS[c.key] ?? c.label,
    score: Math.round(c.score * 1000) / 10,
    // Use the API's own `predictions` list; falls back to the threshold when the API omits it.
    detected: c.detected,
  }));
  const detected = data.filter((d) => d.detected);
  const threshold = CATEGORY_HIGHLIGHT_THRESHOLD * 100;
  const wide = useMediaQuery('(min-width: 640px)');

  return (
    <Card className="space-y-4 bg-background p-4 shadow-lift sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Stage 2 · Toxicity categories</span>
          <p className="mt-1 text-sm">
            {detected.length === 0 ? (
              <span className="text-muted-foreground">No category passed the {threshold}% threshold.</span>
            ) : (
              <>
                <span className="font-semibold">{detected.length}</span>{' '}
                <span className="text-muted-foreground">{detected.length === 1 ? 'category' : 'categories'} detected</span>
              </>
            )}
          </p>
        </div>
        <ul className="flex flex-wrap gap-1.5">
          {detected.map((d, i) => (
            <motion.li
              key={d.key}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + i * 0.08, type: 'spring', stiffness: 400, damping: 20 }}
              className="rounded-full bg-toxic px-2.5 py-0.5 text-xs font-semibold text-white"
            >
              {d.label}
            </motion.li>
          ))}
        </ul>
      </div>

      {data.length === 0 ? (
        <p className="text-sm text-muted-foreground">The API did not return category scores for this text.</p>
      ) : (
        <ChartContainer config={categoryConfig} className="aspect-auto h-[190px] w-full sm:h-[210px]">
          <BarChart data={data} layout="vertical" margin={{ left: 0, right: wide ? 44 : 38, top: 14, bottom: 0 }} barCategoryGap={6}>
            <XAxis type="number" domain={[0, 100]} hide />
            <YAxis
              type="category"
              dataKey="label"
              width={wide ? 118 : 96}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: wide ? 12 : 11 }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  hideIndicator
                  formatter={(value, _name, item) => (
                    <div className="flex w-full justify-between gap-4">
                      <span className="text-muted-foreground">{item.payload.detected ? 'Detected' : 'Below threshold'}</span>
                      <span className="font-mono font-medium tabular-nums">{Number(value).toFixed(1)}%</span>
                    </div>
                  )}
                />
              }
            />
            <ReferenceLine
              x={threshold}
              stroke="hsl(var(--muted-foreground))"
              strokeDasharray="4 4"
              label={{ value: `${threshold}%`, position: 'top', fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
            />
            <Bar dataKey="score" radius={4} background={{ fill: 'hsl(var(--muted))', radius: 4 }} animationDuration={700}>
              {data.map((d) => (
                <Cell key={d.key} fill={d.detected ? 'var(--color-score)' : 'hsl(var(--muted-foreground) / 0.35)'} />
              ))}
              <LabelList
                dataKey="score"
                position="right"
                offset={8}
                formatter={(v: number) => `${v.toFixed(0)}%`}
                className="fill-foreground text-xs font-medium tabular-nums"
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      )}

      <p className="text-xs text-muted-foreground">
        A category counts as detected when its probability is at least {threshold}% (dashed line). Hover or tap a bar for the exact value.
      </p>
    </Card>
  );
}

function SkippedStage2() {
  return (
    <Card className="flex items-center gap-3 border-dashed bg-background/60 p-4 text-sm text-muted-foreground">
      <CircleSlash className="h-4 w-4 shrink-0" aria-hidden />
      Stage 2 was skipped: category analysis only runs on texts classified as toxic.
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Best model: one prediction per political-preference group                  */
/* -------------------------------------------------------------------------- */

function GroupCard({ groups, vote }: { groups: GroupPrediction[] | null; vote: VoteChoice }) {
  const toxicCount = groups?.filter((g) => g.label === 'toxic').length ?? 0;
  const total = groups?.length ?? 0;

  return (
    <Card className="space-y-4 bg-background p-4 shadow-lift sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Users className="h-3.5 w-3.5" aria-hidden />
            By 2024 presidential vote
          </span>
          <p className="mt-1 text-sm text-muted-foreground">
            {vote === 'none'
              ? 'IndoBERTweet with selected metadata predicts how annotators from each 2024 presidential-vote group would label this text.'
              : `Your group is highlighted. Compare it with how annotators who voted differently would label the same text.`}
          </p>
        </div>
        {groups && total > 0 && (
          <span
            className={cn(
              'shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
              toxicCount === 0 || toxicCount === total ? 'bg-accent text-accent-foreground' : 'border-warning/50 bg-warning/10',
            )}
          >
            {toxicCount === 0 ? 'All groups: non-toxic' : toxicCount === total ? 'All groups: toxic' : `Groups disagree · ${toxicCount} of ${total} toxic`}
          </span>
        )}
      </div>

      {groups === null || total === 0 ? (
        <p className="rounded-lg border border-dashed px-3 py-2 text-sm text-muted-foreground">
          The per-group view is unavailable right now.
        </p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {groups.map((g, i) => {
            const toxic = g.label === 'toxic';
            const detected = g.categories.filter((c) => c.detected);
            const mine = g.group === vote;
            const name = voteOption(g.group as VoteChoice).group;
            return (
              <motion.li
                key={g.group}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.06 }}
                className={cn(
                  'min-w-0 rounded-xl border p-3',
                  toxic ? 'border-toxic/40 bg-toxic-soft' : 'border-nontoxic/40 bg-nontoxic-soft',
                  mine && 'ring-2 ring-brand ring-offset-2 ring-offset-background',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="flex min-w-0 items-center gap-1.5 text-sm font-semibold">
                    <span className="truncate">{name}</span>
                    {mine && <span className="shrink-0 rounded-full bg-brand px-1.5 py-px text-[10px] font-bold text-brand-foreground">You</span>}
                  </p>
                  <span className={cn('shrink-0 text-xs font-bold', toxic ? 'text-toxic' : 'text-nontoxic')}>
                    {toxic ? 'Toxic' : 'Non-Toxic'}
                  </span>
                </div>
                <div
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
                  role="meter"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(g.toxicProbability * 100)}
                  aria-label={`Toxic probability for ${name}`}
                >
                  <motion.div
                    className={cn('h-full rounded-full', toxic ? 'bg-toxic' : 'bg-nontoxic')}
                    initial={{ width: 0 }}
                    animate={{ width: `${g.toxicProbability * 100}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Toxic probability <span className="font-semibold tabular-nums text-foreground">{formatPercent(g.toxicProbability)}</span>
                </p>
                {toxic && (
                  <p className="mt-1.5 flex flex-wrap gap-1">
                    {detected.length === 0 ? (
                      <span className="text-xs text-muted-foreground">No category above {CATEGORY_HIGHLIGHT_THRESHOLD * 100}%</span>
                    ) : (
                      detected.map((c) => (
                        <span key={c.key} className="rounded-full bg-toxic px-2 py-0.5 text-[11px] font-semibold text-white">
                          {CATEGORY_LABELS[c.key] ?? c.label}
                        </span>
                      ))
                    )}
                  </p>
                )}
              </motion.li>
            );
          })}
        </ul>
      )}

      <p className="text-xs text-muted-foreground">
        Groups reflect the 2024 presidential vote of the 32 IndoDiscourse annotators, five to nine per group. A result shows the pattern
        the model learned from those annotators, not the view of every voter in that group.
      </p>
    </Card>
  );
}
