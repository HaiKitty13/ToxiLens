
import { BarChartCard } from '@/components/charts/BarChartCard';
import { DonutChartCard } from '@/components/charts/DonutChartCard';
import { Card } from '@/components/ui/Card';
import { PlaceholderBadge } from '@/components/ui/Badge';
import { SectionHeading } from '@/components/ui/PageHeader';

import { useDatasetVisualizations } from '@/hooks/useDatasetVisualization';
import { humanize } from '@/lib/utils';
import { RevealSection } from '@/components/motion/Reveal';

function LoadingCards() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {[1, 2].map((item) => (
        <Card
          key={item}
          className="h-80 animate-pulse bg-muted/40"
        />
      ))}
    </div>
  );
}

function EmptyChart({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center border-y border-dashed p-6 text-center">
      <PlaceholderBadge>Data Unavailable</PlaceholderBadge>

      <h3 className="mt-3 font-semibold">{title}</h3>

      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

function ErrorState({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) {
  return (
    <div className="border-t-2 border-foreground/80 pt-5">
      <PlaceholderBadge>Connection Error</PlaceholderBadge>

      <h3 className="mt-3 font-semibold">
        Unable to load dataset visualizations
      </h3>

      <p className="mt-2 text-sm text-muted-foreground">
        {error}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
      >
        Try Again
      </button>
    </div>
  );
}

export default function DatasetVisualizations() {
  const { data, loading, error, refetch } =
    useDatasetVisualizations();

  if (loading) {
    return (
      <RevealSection className="space-y-6">
        <SectionHeading
          eyebrow="Dataset Analytics"
          title="Label distribution"
          description="Distribution of toxicity labels based on majority voting."
        />

        <LoadingCards />
      </RevealSection>
    );
  }

  if (error || !data) {
    return (
      <RevealSection className="space-y-6">
        <SectionHeading
          eyebrow="Dataset Analytics"
          title="Label distribution"
          description="Distribution of toxicity labels based on majority voting."
        />

        <ErrorState
          error={error ?? 'Dataset data is unavailable.'}
          onRetry={refetch}
        />
      </RevealSection>
    );
  }

  // Stage 1: Binary classification using tweet-level majority vote.
  const toxicityData = data.toxicity.tweet_level.distribution.map(
    (item) => ({
      name: humanize(item.label),
      value: item.count,
    }),
  );

  const toxicItem =
    data.toxicity.tweet_level.distribution.find(
      (item) => item.value === 1,
    );

  const nonToxicItem =
    data.toxicity.tweet_level.distribution.find(
      (item) => item.value === 0,
    );

  const totalValidTweets =
    data.toxicity.tweet_level.distribution.reduce(
      (total, item) => total + item.count,
      0,
    );

  const totalToxicTweets = toxicItem?.count ?? 0;

  // Stage 2: Multi-label categories among toxic tweets only.
  const categoryData = data.categories.categories.map(
    (item) => ({
      name: humanize(item.category),
      value: item.tweet_level.positive,
      total: item.tweet_level.total,
      percentage: item.tweet_level.percentage,
    }),
  );

  return (
    <div className="space-y-12">
      <RevealSection className="space-y-6">
        <SectionHeading
          eyebrow="Stage 1 & Stage 2"
          title="Label distribution"
          description="Stage 1: toxic vs. non-toxic tweets by final majority vote. Stage 2: toxicity categories among the toxic tweets."
        />

        <div className="grid items-start gap-x-10 gap-y-12 lg:grid-cols-2">
          {/* Stage 1 */}
          {toxicityData.length > 0 ? (
            <DonutChartCard
              title="Stage 1 · Toxic vs. Non-Toxic"
              description={`${totalValidTweets.toLocaleString()} tweets with valid majority-vote labels.`}
              data={toxicityData}
            />
          ) : (
            <EmptyChart
              title="Toxicity distribution"
              description="No tweet-level toxicity distribution is available."
            />
          )}

          {/* Stage 2 */}
          {categoryData.length > 0 ? (
            <div className="space-y-4">
              <BarChartCard
                title="Stage 2 · Toxicity Categories"
                description="Number of toxic tweets assigned to each category based on majority voting."
                data={categoryData}
                horizontal
              />

              <p className="text-xs text-muted-foreground">
                Stage 2 covers toxic tweets only. It is multi-label, so one tweet may belong to several categories and the
                counts may overlap.
              </p>
            </div>
          ) : (
            <EmptyChart
              title="Toxicity category distribution"
              description="No tweet-level toxicity category distribution is available."
            />
          )}
        </div>
      </RevealSection>
    </div>
  );
}
