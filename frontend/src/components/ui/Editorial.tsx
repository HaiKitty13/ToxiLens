import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CountUp } from '@/components/motion/CountUp';
import { Stagger, StaggerItem } from '@/components/motion/Reveal';
import { REFERENCES } from '@/data/references';

/**
 * Card-free building blocks: content is separated by rules, whitespace and
 * type scale instead of boxes. The key research points use <Callout> and <KeyStats>.
 */

export interface Stat {
  value: number;
  decimals?: number;
  label: string;
  hint?: string;
}

/** A row of big numbers divided by thin vertical rules. */
export function KeyStats({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-2 gap-y-8 border-y py-8 lg:grid-cols-4', className)}>
      {stats.map((s, i) => (
        <div key={s.label} className={cn('px-4 sm:px-6', i % 2 === 1 && 'border-l', i > 0 && 'lg:border-l')}>
          <dt className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{s.label}</dt>
          <dd className="mt-2 font-display text-4xl font-semibold tabular-nums text-brand sm:text-5xl">
            <CountUp value={s.value} decimals={s.decimals ?? 0} />
          </dd>
          {s.hint && <p className="mt-1 text-sm text-muted-foreground">{s.hint}</p>}
        </div>
      ))}
    </dl>
  );
}

/** The one thing to remember from a section: thick teal rule, tinted ground. */
export function Callout({
  label,
  children,
  icon: Icon,
  className,
}: {
  label: string;
  children: ReactNode;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <aside className={cn('border-l-4 border-brand bg-accent/60 px-6 py-6 sm:px-8', className)}>
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-brand">
        {Icon && <Icon className="h-4 w-4" aria-hidden />}
        {label}
      </p>
      <div className="mt-3 font-display text-xl leading-snug text-foreground sm:text-2xl">{children}</div>
    </aside>
  );
}

export interface ListItem {
  title: string;
  body: string;
}

/** Numbered items laid out in columns, each topped by a rule. */
export function NumberedColumns({ items, columns = 'md:grid-cols-3' }: { items: ListItem[]; columns?: string }) {
  return (
    <Stagger className={cn('grid gap-x-8 gap-y-10', columns)}>
      {items.map((item, i) => (
        <StaggerItem key={item.title} className="border-t-2 border-foreground/80 pt-4">
          <span className="font-display text-sm font-semibold tabular-nums text-brand">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

/** Horizontal (desktop) / vertical (mobile) timeline of steps. */
export function Timeline({ steps, columns = 'lg:grid-cols-5' }: { steps: ListItem[]; columns?: string }) {
  return (
    <Stagger className={cn('relative grid gap-8 lg:gap-6', columns)}>
      <span className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px bg-border lg:left-0 lg:top-[7px] lg:h-px lg:w-full" aria-hidden />
      {steps.map((step, i) => (
        <StaggerItem key={step.title} className="relative pl-8 lg:pl-0 lg:pt-8">
          <span className="absolute left-0 top-1 h-[15px] w-[15px] rounded-full border-2 border-brand bg-background lg:top-0" aria-hidden />
          <span className="text-xs font-semibold uppercase tracking-widest text-brand">Step {i + 1}</span>
          <h3 className="mt-1 font-semibold">{step.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

/** Wrapper for booktabs-style tables: heavy top and bottom rules, no box. */
export function RuledTable({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('overflow-x-auto border-y-2 border-foreground/80', className)}>
      <table className="w-full text-left text-sm [&_tbody_tr]:border-t [&_tbody_tr:hover]:bg-muted/40 [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3 [&_th]:font-semibold [&_thead_tr]:border-b">
        {children}
      </table>
    </div>
  );
}

/** APA reference list with hanging indent; ids come from src/data/references.ts. */
export function References({ ids }: { ids: string[] }) {
  const refs = ids
    .map((id) => REFERENCES[id])
    .filter(Boolean)
    .sort((a, b) => a.entry.localeCompare(b.entry));
  return (
    <section aria-labelledby="references-heading" className="border-t-2 border-foreground/80 pt-8">
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-brand">Sources</p>
      <h2 id="references-heading" className="text-2xl font-bold sm:text-3xl">
        References
      </h2>
      <ol className="mt-6 space-y-3 text-sm leading-relaxed text-muted-foreground">
        {refs.map((r) => (
          <li key={r.id} id={`ref-${r.id}`} className="pl-8 -indent-8">
            {r.entry}{' '}
            {r.url && (
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="break-all text-brand hover:underline">
                {r.url}
              </a>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
