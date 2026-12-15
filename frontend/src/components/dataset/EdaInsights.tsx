import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { tooltipStyle } from '@/components/charts/ChartCard';
import { RevealSection } from '@/components/motion/Reveal';
import { PlaceholderBadge } from '@/components/ui/Badge';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SectionHeading } from '@/components/ui/PageHeader';
import { API_BASE_URL, EDA_TIMEOUT_MS, withRetry } from '@/config/api';
import { cn, humanize } from '@/lib/utils';

/* -------------------------------------------------------------------------- */
/* Data                                                                       */
/* -------------------------------------------------------------------------- */

interface WordItem {
  word: string;
  count: number;
  log_odds?: number;
}

interface TopWordsResponse {
  toxic: WordItem[];
  non_toxic: WordItem[];
  toxic_distinctive?: WordItem[];
  non_toxic_distinctive?: WordItem[];
}

interface LengthStats {
  mean: number;
  median: number;
  p95: number;
  max: number;
}

interface LengthBlock {
  stats: LengthStats;
  histogram: { range: string; count: number }[];
}

interface TextLengthResponse {
  overall: LengthBlock;
  by_label: { toxic: LengthBlock; non_toxic: LengthBlock };
}

interface TopicRow {
  topic: string;
  total_tweets: number;
  toxic_tweets: number;
  non_toxic_tweets: number;
  toxic_rate: number | null;
}

interface TopicsResponse {
  tweet_level: TopicRow[];
}

interface AgreementRow {
  total_multi_annotated_tweets: number;
  unanimous_percentage: number;
  tie_percentage: number;
  krippendorff_alpha: number | null;
  alpha_interpretation: string;
}

interface AgreementResponse {
  agreement: Record<string, AgreementRow>;
}

interface GroupRow {
  group: string;
  unique_annotators: number;
  total_votes: number;
  toxic_rate: number;
  peer_diff: number | null;
  low_support: boolean;
}

interface GroupToxicityResponse {
  available: boolean;
  overall_toxic_rate?: number;
  groups?: GroupRow[];
}

interface Insights {
  words: TopWordsResponse | null;
  length: TextLengthResponse | null;
  topics: TopicsResponse | null;
  agreement: AgreementResponse | null;
  political: GroupToxicityResponse | null;
}

const SOURCES = {
  words: '/api/eda/top-words?top_n=45',
  length: '/api/eda/text-length?bins=15',
  topics: '/api/eda/topics',
  agreement: '/api/eda/agreement',
  political: '/api/eda/demographics/toxicity?field=vote_leaning',
} as const satisfies Record<keyof Insights, string>;

function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  return withRetry(() => getJsonOnce<T>(path, signal), signal);
}

async function getJsonOnce<T>(path: string, signal: AbortSignal): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), EDA_TIMEOUT_MS);
  const forward = () => controller.abort();
  signal.addEventListener('abort', forward);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timer);
    signal.removeEventListener('abort', forward);
  }
}

/** Loads every insight independently: one failing endpoint only hides its own chart. */
function useInsights() {
  const [data, setData] = useState<Insights | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const keys = Object.keys(SOURCES) as (keyof Insights)[];

    Promise.allSettled(keys.map((k) => getJson<unknown>(SOURCES[k], controller.signal))).then((results) => {
      if (controller.signal.aborted) return;
      const next = {} as Record<keyof Insights, unknown>;
      keys.forEach((k, i) => {
        const r = results[i];
        next[k] = r.status === 'fulfilled' ? r.value : null;
      });
      setData(next as unknown as Insights);
    });

    return () => controller.abort();
  }, []);

  return data;
}

/* -------------------------------------------------------------------------- */
/* Shared bits                                                                */
/* -------------------------------------------------------------------------- */

const axisTick = { fill: 'hsl(var(--muted-foreground))', fontSize: 12 };

function Block({ title, description, children, className }: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('min-w-0 border-t-2 border-foreground/80 pt-5', className)}>
      <h3 className="text-base font-bold">{title}</h3>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-5">{children}</div>
    </div>
  );
}

function Unavailable({ what }: { what: string }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-6 text-center">
      <PlaceholderBadge>Data Unavailable</PlaceholderBadge>
      <p className="max-w-xs text-sm text-muted-foreground">The {what} could not be loaded from the dataset API.</p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Word cloud                                                                 */
/* -------------------------------------------------------------------------- */

type CloudClass = 'toxic' | 'non_toxic';
type CloudMode = 'distinctive' | 'frequent';

function WordCloud({ data }: { data: TopWordsResponse }) {
  const [cls, setCls] = useState<CloudClass>('toxic');
  const hasDistinctive = Boolean(data.toxic_distinctive?.length);
  const [mode, setMode] = useState<CloudMode>('frequent');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const src = `${API_BASE_URL}/api/eda/wordcloud?label=${cls}&mode=${mode}`;
  const words = mode === 'distinctive'
    ? (cls === 'toxic' ? data.toxic_distinctive : data.non_toxic_distinctive) ?? []
    : cls === 'toxic' ? data.toxic : data.non_toxic;
  const alt = `Word cloud of ${cls === 'toxic' ? 'toxic' : 'non-toxic'} tweets. Top words: ${words
    .slice(0, 15)
    .map((w) => w.word)
    .join(', ')}.`;

  useEffect(() => setStatus('loading'), [src]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          ariaLabel="Class"
          className="w-auto"
          value={cls}
          onChange={(v) => setCls(v as CloudClass)}
          options={[
            { value: 'toxic', label: 'Toxic tweets' },
            { value: 'non_toxic', label: 'Non-toxic tweets' },
          ]}
        />
        {hasDistinctive && (
          <SegmentedControl
            ariaLabel="Word ranking"
            className="w-auto"
            value={mode}
            onChange={(v) => setMode(v as CloudMode)}
            options={[
              { value: 'frequent', label: 'Most frequent' },
              { value: 'distinctive', label: 'Most distinctive' },
            ]}
          />
        )}
      </div>

      <figure className="relative mx-auto aspect-[2/1] w-full max-w-2xl overflow-hidden rounded-xl border bg-white">
        {status !== 'error' && (
          <img
            key={src}
            src={src}
            alt={alt}
            width={1200}
            height={600}
            onLoad={() => setStatus('ready')}
            onError={() => setStatus('error')}
            className={cn(
              'h-full w-full object-contain transition-opacity duration-500',
              status === 'ready' ? 'opacity-100' : 'opacity-0',
            )}
          />
        )}
        {status === 'loading' && (
          <div className="absolute inset-0 animate-pulse bg-muted/40" aria-hidden />
        )}
        {status === 'error' && (
          <div className="absolute inset-0 grid place-items-center p-6">
            <Unavailable what="word cloud" />
          </div>
        )}
      </figure>

      <p className="text-xs text-muted-foreground">
        {mode === 'distinctive'
          ? 'Size shows how much more often a word appears in this class than in the other (smoothed log-odds ratio, words with at least 25 occurrences; spam tweets excluded).'
          : 'Size shows how often a word appears in this class (up to 200 words; spam tweets excluded).'}{' '}
        Common Indonesian stop words are removed. Generated with the Python wordcloud library.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Text length                                                                */
/* -------------------------------------------------------------------------- */

function TextLength({ data }: { data: TextLengthResponse }) {
  const toxic = data.by_label.toxic;
  const non = data.by_label.non_toxic;
  const toxicTotal = toxic.histogram.reduce((s, b) => s + b.count, 0) || 1;
  const nonTotal = non.histogram.reduce((s, b) => s + b.count, 0) || 1;

  const rows = data.overall.histogram.map((b, i) => ({
    range: b.range,
    toxic: Math.round(((toxic.histogram[i]?.count ?? 0) / toxicTotal) * 1000) / 10,
    nonToxic: Math.round(((non.histogram[i]?.count ?? 0) / nonTotal) * 1000) / 10,
  }));

  const stats = [
    { label: 'Median, toxic', value: toxic.stats.median, tone: 'text-toxic' },
    { label: 'Median, non-toxic', value: non.stats.median, tone: 'text-nontoxic' },
    { label: 'Mean, all tweets', value: data.overall.stats.mean, tone: '' },
    { label: '95th percentile', value: data.overall.stats.p95, tone: '' },
  ];

  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="border-l-2 pl-3">
            <dt className="text-xs text-muted-foreground">{s.label}</dt>
            <dd className={cn('font-display text-2xl font-extrabold tabular-nums', s.tone)}>
              {s.value.toFixed(0)} <span className="text-sm font-medium text-muted-foreground">words</span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 4, right: 4, left: -16, bottom: 0 }} barGap={1}>
            <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
            <XAxis dataKey="range" tickLine={false} axisLine={false} tick={{ ...axisTick, fontSize: 11 }} interval="preserveStartEnd" />
            <YAxis tickLine={false} axisLine={false} tick={axisTick} unit="%" />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: 'hsl(var(--muted))' }}
              labelFormatter={(l) => `${l} words`}
              formatter={(v, name) => [`${Number(v).toFixed(1)}% of ${name === 'toxic' ? 'toxic' : 'non-toxic'} tweets`, name === 'toxic' ? 'Toxic' : 'Non-toxic']}
            />
            <Legend formatter={(v) => (v === 'toxic' ? 'Toxic' : 'Non-toxic')} wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="nonToxic" fill="hsl(var(--nontoxic))" radius={[4, 4, 0, 0]} />
            <Bar dataKey="toxic" fill="hsl(var(--toxic))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-muted-foreground">
        Word counts of the original tweets. Each class is shown as a share of its own tweets, so the two shapes can be compared
        despite the class imbalance. The last bin also holds the longest 1% of tweets.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Topics                                                                     */
/* -------------------------------------------------------------------------- */

const MIN_TOPIC_TWEETS = 50;

function Topics({ data }: { data: TopicsResponse }) {
  const rows = data.tweet_level
    .filter((t) => t.toxic_rate !== null && t.total_tweets >= MIN_TOPIC_TWEETS && t.topic.toUpperCase() !== 'UNKNOWN')
    .sort((a, b) => (b.toxic_rate ?? 0) - (a.toxic_rate ?? 0))
    .slice(0, 12)
    .map((t) => ({ ...t, name: humanize(t.topic) }));

  if (rows.length === 0) return <Unavailable what="topic breakdown" />;

  return (
    <div className="space-y-3">
      <div style={{ height: rows.length * 30 + 20 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 40, left: 0, bottom: 0 }} barCategoryGap={6}>
            <XAxis type="number" hide domain={[0, 'dataMax']} />
            <YAxis type="category" dataKey="name" width={130} tickLine={false} axisLine={false} tick={{ ...axisTick, fontSize: 11 }} />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: 'hsl(var(--muted))' }}
              formatter={(v, _n, item) => {
                const r = item.payload as TopicRow;
                return [`${Number(v).toFixed(1)}% (${r.toxic_tweets.toLocaleString()} of ${r.total_tweets.toLocaleString()} tweets)`, 'Toxic rate'];
              }}
            />
            <Bar dataKey="toxic_rate" radius={4} fill="hsl(var(--toxic))" label={{ position: 'right', fontSize: 11, fill: 'hsl(var(--foreground))', formatter: (v: number) => `${v.toFixed(0)}%` }} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-muted-foreground">
        Share of tweets labeled toxic by majority vote, for topics with at least {MIN_TOPIC_TWEETS} tweets (top 12). Topics are
        multi-label, so a tweet can count toward several topics.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Political preference                                                       */
/* -------------------------------------------------------------------------- */

const GROUP_NAMES: Record<string, string> = {
  'Paslon 1': 'Paslon 1',
  'Paslon 2': 'Paslon 2',
  'Paslon 3': 'Paslon 3',
  'Tidak Memilih': 'Did not vote',
};

function PoliticalGroups({ data }: { data: GroupToxicityResponse }) {
  if (!data.available || !data.groups?.length) return <Unavailable what="political-preference breakdown" />;

  const overall = data.overall_toxic_rate ?? 0;
  const rows = [...data.groups]
    .sort((a, b) => a.group.localeCompare(b.group))
    .map((g) => ({ ...g, name: GROUP_NAMES[g.group] ?? g.group }));

  return (
    <div className="space-y-4">
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 16, right: 4, left: -16, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
            <XAxis dataKey="name" tickLine={false} axisLine={false} tick={axisTick} />
            <YAxis tickLine={false} axisLine={false} tick={axisTick} unit="%" />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: 'hsl(var(--muted))' }}
              formatter={(v, _n, item) => {
                const g = item.payload as GroupRow;
                return [`${Number(v).toFixed(1)}% of ${g.total_votes.toLocaleString()} votes · ${g.unique_annotators} annotators`, 'Toxic votes'];
              }}
            />
            <ReferenceLine
              y={overall}
              stroke="hsl(var(--muted-foreground))"
              strokeDasharray="4 4"
              label={{ value: `All annotators ${overall.toFixed(1)}%`, position: 'insideTopRight', fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
            />
            <Bar dataKey="toxic_rate" radius={[6, 6, 0, 0]}>
              {rows.map((g) => (
                <Cell key={g.group} fill={g.toxic_rate >= overall ? 'hsl(var(--toxic))' : 'hsl(var(--nontoxic))'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="grid gap-2 text-sm sm:grid-cols-2">
        {rows.map((g) => (
          <li key={g.group} className="flex items-baseline justify-between gap-3 border-b py-1.5">
            <span className="font-medium">{g.name}</span>
            <span className="text-xs text-muted-foreground">
              {g.peer_diff === null
                ? '–'
                : `${g.peer_diff > 0 ? '+' : ''}${g.peer_diff.toFixed(1)} pts vs. co-annotators`}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        Share of each group’s votes that are toxic. “vs. co-annotators” compares a group with the other annotators of the same
        tweets, which is fairer because groups were assigned different tweets. This attribute was selected for the
        selected-metadata strategy by the GLMM analysis on the Research page.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Agreement                                                                  */
/* -------------------------------------------------------------------------- */

const ALPHA_EN: Record<string, string> = {
  'di bawah kebetulan': 'below chance',
  'sangat rendah': 'very low',
  rendah: 'low',
  sedang: 'moderate',
  baik: 'good',
  'sangat baik': 'very good',
  'tidak dapat dihitung': 'n/a',
};

const AGREEMENT_ORDER = [
  'toxicity',
  'insults',
  'identity_attack',
  'threat_incitement_to_violence',
  'profanity_obscenity',
  'sexually_explicit',
];

function Agreement({ data }: { data: AgreementResponse }) {
  const rows = AGREEMENT_ORDER.filter((k) => data.agreement[k]).map((k) => ({ key: k, ...data.agreement[k] }));
  if (rows.length === 0) return <Unavailable what="agreement statistics" />;

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead>
            <tr className="border-b text-xs uppercase tracking-wider text-muted-foreground">
              <th className="py-2 pr-3 font-semibold">Label</th>
              <th className="py-2 pr-3 text-right font-semibold">Krippendorff’s α</th>
              <th className="py-2 pr-3 font-semibold">Level</th>
              <th className="py-2 pr-3 font-semibold">Unanimous tweets</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((r) => (
              <tr key={r.key}>
                <td className="py-2.5 pr-3 font-medium">{humanize(r.key)}</td>
                <td className="py-2.5 pr-3 text-right tabular-nums">{r.krippendorff_alpha?.toFixed(3) ?? '–'}</td>
                <td className="py-2.5 pr-3 text-muted-foreground">{ALPHA_EN[r.alpha_interpretation] ?? r.alpha_interpretation}</td>
                <td className="py-2.5 pr-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-brand" style={{ width: `${r.unanimous_percentage}%` }} />
                    </div>
                    <span className="tabular-nums text-muted-foreground">{r.unanimous_percentage.toFixed(1)}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        Computed on tweets with at least two annotators. Low α values mean annotators often disagree: the subjectivity that
        motivates using annotator metadata.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Section                                                                    */
/* -------------------------------------------------------------------------- */

export default function EdaInsights() {
  const data = useInsights();

  return (
    <RevealSection className="space-y-12">
      <SectionHeading
        eyebrow="Exploratory Data Analysis"
        title="What the tweets and annotators look like"
        description="Word use, text length, topics, annotator agreement, and labeling differences between political-preference groups, computed live from the dataset."
        className="mb-0"
      />

      {data === null ? (
        <div className="grid gap-6 md:grid-cols-2" role="status">
          <span className="sr-only">Loading analysis…</span>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-72 animate-pulse rounded-xl bg-muted/40" />
          ))}
        </div>
      ) : (
        <>
          <Block
            title="Word cloud"
            description="Which words characterize toxic and non-toxic tweets (LLM-normalized text, majority-vote labels)."
          >
            {data.words ? <WordCloud data={data.words} /> : <Unavailable what="word list" />}
          </Block>

          <div className="grid gap-12 lg:grid-cols-2">
            <Block title="Text length" description="How long tweets are, in words, for each class.">
              {data.length ? <TextLength data={data.length} /> : <Unavailable what="text length distribution" />}
            </Block>
            <Block title="Toxicity by topic" description="Which discussion topics attract the most toxic tweets.">
              {data.topics ? <Topics data={data.topics} /> : <Unavailable what="topic breakdown" />}
            </Block>
          </div>

          <div className="grid gap-12 lg:grid-cols-2">
            <Block title="Toxic votes by political preference" description="How often annotators who voted for each 2024 candidate pair label a tweet toxic.">
              {data.political ? <PoliticalGroups data={data.political} /> : <Unavailable what="political-preference breakdown" />}
            </Block>
            <Block title="Annotator agreement" description="How consistently annotators label each target.">
              {data.agreement ? <Agreement data={data.agreement} /> : <Unavailable what="agreement statistics" />}
            </Block>
          </div>
        </>
      )}
    </RevealSection>
  );
}
