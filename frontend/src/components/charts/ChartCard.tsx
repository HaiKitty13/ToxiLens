
import type { ReactNode } from 'react';

import { PlaceholderBadge } from '@/components/ui/Badge';

export interface ChartDatum {
  name: string;
  value: number | null;
  total?: number;
  percentage?: number;
}

/** Colors for chart series — all theme tokens, so charts follow light/dark mode. */
export const CHART_COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--brand))',
  'hsl(var(--muted-foreground))',
  'hsl(var(--warning))',
  'hsl(var(--toxic))',
  'hsl(var(--nontoxic))',
];

/** Toxic / non-toxic always get their own colors; other series use the palette. */
export function colorFor(name: string, index: number): string {
  const key = name.toLowerCase().replace(/[\s_-]/g, '');
  if (key === 'nontoxic') return 'hsl(var(--nontoxic))';
  if (key === 'toxic') return 'hsl(var(--toxic))';
  return CHART_COLORS[index % CHART_COLORS.length];
}

export const tooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 12,
  color: 'hsl(var(--foreground))',
  fontSize: 12,
  boxShadow: 'none',
} as const;

/** True only when every datum has a real numeric value. */
export function hasAllValues(
  data: ChartDatum[],
): data is Array<ChartDatum & { value: number }> {
  return (
    data.length > 0 &&
    data.every(
      (item) =>
        item.value !== null &&
        Number.isFinite(item.value),
    )
  );
}

interface ChartCardProps {
  title: string;
  description?: string;
  placeholder: boolean;
  children: ReactNode;
}

export function ChartCard({
  title,
  description,
  placeholder,
  children,
}: ChartCardProps) {
  return (
    <div className="border-t-2 border-foreground/80 pt-5">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold">{title}</h3>

          {description && (
            <p className="mt-1 text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        {placeholder && (
          <PlaceholderBadge>Awaiting data</PlaceholderBadge>
        )}
      </div>

      {children}
    </div>
  );
}

/** Neutral empty visual shown when the API has no chart data. */
export function ChartPlaceholder({
  labels,
}: {
  labels: string[];
}) {
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-4 rounded-xl border border-dashed bg-muted/40 p-4 text-center">
      <div
        className="flex w-full max-w-xs items-end justify-center gap-2"
        aria-hidden
      >
        {labels.map((label) => (
          <div
            key={label}
            className="h-10 flex-1 rounded-md bg-muted"
          />
        ))}
      </div>

      <p className="max-w-xs text-sm text-muted-foreground">
        No chart data is currently available from the dataset API.
      </p>
    </div>
  );
}
