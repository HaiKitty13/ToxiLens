import { ArrowDown, ArrowRight, Check, Lightbulb } from 'lucide-react';
import { Fragment } from 'react';
import { Card } from '@/components/ui/Card';
import { PageHeader, SectionHeading } from '@/components/ui/PageHeader';
import {
  APPROACH_COMPARISON,
  FUTURE_WORK,
  METADATA_MOTIVATION,
  MINORITY_RESULTS,
  RESEARCH_BACKGROUND,
  RESEARCH_CONTRIBUTIONS,
  RESEARCH_FINDINGS,
  RESEARCH_METHOD_STEPS,
  RESEARCH_OBJECTIVES,
  RESEARCH_PROBLEMS,
  TEXT_LEVEL_RESULTS,
  type ResearchItem,
} from '@/data/research';

function NumberedCards({ items, columns = 'md:grid-cols-3' }: { items: ResearchItem[]; columns?: string }) {
  return (
    <div className={`grid gap-4 ${columns}`}>
      {items.map((item, i) => (
        <Card key={item.title} className="p-6">
          <span className="font-display text-3xl font-extrabold text-primary/40">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="mt-3 font-bold">{item.title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
        </Card>
      ))}
    </div>
  );
}

const STRATEGY_HEADERS = ['Text-only', 'Selected metadata', 'Full metadata'];

const fmt = (n: number) => n.toFixed(4);

/** Highlights the highest value in a row of strategy scores. */
function ScoreCells({ values }: { values: number[] }) {
  const max = Math.max(...values);
  return (
    <>
      {values.map((v, i) => (
        <td key={i} className={`px-4 py-3 tabular-nums ${v === max ? 'font-semibold text-primary' : 'text-muted-foreground'}`}>
          {fmt(v)}
        </td>
      ))}
    </>
  );
}

export default function ResearchDescription() {
  return (
    <>
      <PageHeader
        eyebrow="Research Description"
        title="Why annotator perspective matters."
        description="The academic motivation behind ToxiLens: comparing text-only and annotator-metadata strategies for classifying toxic content in Indonesian on the IndoDiscourse dataset."
      />

      <div className="container space-y-20 py-12 sm:py-16">

        <section>
          <SectionHeading eyebrow="Background" title="Research background" />
          <div className="grid gap-4 md:grid-cols-2">
            {RESEARCH_BACKGROUND.map((p) => (
              <Card key={p} className="p-6">
                <p className="text-muted-foreground">{p}</p>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <SectionHeading eyebrow="Problems" title="Research questions" />
          <NumberedCards items={RESEARCH_PROBLEMS} />
        </section>

        <section>
          <SectionHeading eyebrow="Objectives" title="Research objectives" />
          <NumberedCards items={RESEARCH_OBJECTIVES} />
        </section>

        <section>
          <SectionHeading eyebrow="Methodology" title="Research methodology" />
          <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch">
            {RESEARCH_METHOD_STEPS.map((step, i) => (
              <Fragment key={step.title}>
                <Card className="flex-1 p-5">
                  <span className="text-xs font-semibold text-primary">Step {i + 1}</span>
                  <h3 className="mt-1 font-bold">{step.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{step.body}</p>
                </Card>
                {i < RESEARCH_METHOD_STEPS.length - 1 && (
                  <>
                    <ArrowDown className="mx-auto h-5 w-5 shrink-0 text-muted-foreground lg:hidden" aria-hidden />
                    <ArrowRight className="hidden h-5 w-5 shrink-0 self-center text-muted-foreground lg:block" aria-hidden />
                  </>
                )}
              </Fragment>
            ))}
          </div>
        </section>

        <section>
          <SectionHeading eyebrow="Motivation" title="Why include annotator metadata?" />
          <Card className="p-6">
            <ul className="space-y-3">
              {METADATA_MOTIVATION.map((m) => (
                <li key={m} className="flex gap-3">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />
                  <span className="text-muted-foreground">{m}</span>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        <section>
          <SectionHeading
            eyebrow="Strategies"
            title="Three modeling strategies"
            description="The strategies differ in what one data row represents, which label is used for training, and what the model receives as input."
          />
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Aspect</th>
                  {STRATEGY_HEADERS.map((h) => (
                    <th key={h} className="px-4 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {APPROACH_COMPARISON.map((row) => (
                  <tr key={row.aspect}>
                    <td className="px-4 py-3 font-medium">{row.aspect}</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.textOnly}</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.selected}</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.full}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </section>

        <section>
          <SectionHeading eyebrow="Contributions" title="Research contributions" />
          <NumberedCards items={RESEARCH_CONTRIBUTIONS} columns="sm:grid-cols-2 lg:grid-cols-4" />
        </section>

        <section>
          <SectionHeading
            eyebrow="Results"
            title="Performance at the text level"
            description="Test-set scores for every strategy. Stage 1 reports the toxic-class F1 and macro-F1; Stage 2 reports macro-F1 over the five toxicity types. The highest score in each row is highlighted."
          />
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Stage</th>
                  <th className="px-4 py-3 font-medium">Model</th>
                  <th className="px-4 py-3 font-medium">Metric</th>
                  {STRATEGY_HEADERS.map((h) => (
                    <th key={h} className="px-4 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {TEXT_LEVEL_RESULTS.map((r) => (
                  <tr key={`${r.stage}-${r.model}-${r.metric}`}>
                    <td className="px-4 py-3 font-medium">{r.stage}</td>
                    <td className="px-4 py-3">{r.model}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.metric}</td>
                    <ScoreCells values={[r.textOnly, r.selected, r.full]} />
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <h3 className="mb-3 mt-10 text-lg font-bold">Minority-judgment subset</h3>
          <p className="mb-4 max-w-2xl text-sm text-muted-foreground">
            Stage 1 accuracy on judgments that differ from a text’s majority label: the most direct test of whether metadata helps the model predict views the majority vote hides.
          </p>
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Evaluation level</th>
                  <th className="px-4 py-3 font-medium">Model</th>
                  {STRATEGY_HEADERS.map((h) => (
                    <th key={h} className="px-4 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {MINORITY_RESULTS.map((r) => (
                  <tr key={`${r.level}-${r.model}`}>
                    <td className="px-4 py-3 font-medium">{r.level}</td>
                    <td className="px-4 py-3">{r.model}</td>
                    <ScoreCells values={[r.textOnly, r.selected, r.full]} />
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </section>

        <section>
          <SectionHeading eyebrow="Findings" title="Conclusions" />
          <Card className="p-6">
            <ul className="space-y-3">
              {RESEARCH_FINDINGS.map((f) => (
                <li key={f} className="flex gap-3">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />
                  <span className="text-muted-foreground">{f}</span>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        <section>
          <SectionHeading eyebrow="Future work" title="Suggestions for further research" />
          <div className="grid gap-4 md:grid-cols-3">
            {FUTURE_WORK.map((s) => (
              <Card key={s} className="p-6">
                <Lightbulb className="h-5 w-5 text-primary" aria-hidden />
                <p className="mt-3 text-sm text-muted-foreground">{s}</p>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
