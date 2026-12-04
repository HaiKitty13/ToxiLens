import { AlertTriangle, Check, HelpCircle, Trophy } from 'lucide-react';
import { CountUp } from '@/components/motion/CountUp';
import { RevealSection } from '@/components/motion/Reveal';
import { References, Callout, KeyStats, NumberedColumns, RuledTable, Timeline, type Stat } from '@/components/ui/Editorial';
import { PageHeader, SectionHeading } from '@/components/ui/PageHeader';
import {
  APPROACH_COMPARISON,
  FUTURE_WORK,
  METADATA_MOTIVATION,
  LLM_COMPARISON,
  MINORITY_RESULTS,
  RESEARCH_BACKGROUND,
  RESEARCH_CONTRIBUTIONS,
  RESEARCH_FINDINGS,
  RESEARCH_METHOD_STEPS,
  RESEARCH_OBJECTIVES,
  RESEARCH_PROBLEMS,
  TEXT_LEVEL_RESULTS,
} from '@/data/research';
import { RESEARCH_REFS } from '@/data/references';

const HEADLINE_STATS: Stat[] = [
  { value: 28477, label: 'Texts', hint: 'IndoDiscourse samples' },
  { value: 32, label: 'Annotators', hint: '29 original + 3 re-annotators' },
  { value: 12, label: 'Configurations', hint: '3 strategies × 2 models × 2 stages' },
  { value: 0.67, decimals: 2, label: 'Final F1 (toxic)', hint: 'IndoBERTweet text-only, Stage 1' },
];

const STRATEGY_HEADERS = ['Text-only', 'Selected metadata', 'Full metadata'];

/** Score cells; the best score in the row gets a marker highlight. */
function ScoreCells({ values, decimals = 4 }: { values: number[]; decimals?: number }) {
  const max = Math.max(...values);
  return (
    <>
      {values.map((v, i) => (
        <td key={i} className="tabular-nums">
          <span className={v === max ? 'mark font-semibold text-foreground' : 'text-muted-foreground'}>
            <CountUp value={v} decimals={decimals} />
          </span>
        </td>
      ))}
    </>
  );
}

function StrategyHead({ first }: { first: string[] }) {
  return (
    <thead>
      <tr>
        {first.map((h) => (
          <th key={h}>{h}</th>
        ))}
        {STRATEGY_HEADERS.map((h) => (
          <th key={h}>{h}</th>
        ))}
      </tr>
    </thead>
  );
}

export default function ResearchDescription() {
  const [lead, ...rest] = RESEARCH_BACKGROUND;

  return (
    <>
      <PageHeader
        eyebrow="Research Description"
        title="Why annotator perspective matters."
        description="The academic motivation behind ToxiLens: comparing text-only and annotator-metadata strategies for classifying toxic content in Indonesian on the IndoDiscourse dataset."
      />

      <div className="container space-y-24 py-12 sm:py-16">
        <RevealSection className="space-y-10">
          <KeyStats stats={HEADLINE_STATS} />
          <Callout label="Central question" icon={HelpCircle}>
            Does giving a model the <span className="mark">annotator’s background</span> help it capture minority judgments that
            majority voting hides?
          </Callout>
        </RevealSection>

        <RevealSection>
          <SectionHeading eyebrow="Background" title="Research background" />
          <p className="max-w-3xl font-display text-xl leading-relaxed sm:text-2xl">{lead}</p>
          <div className="mt-8 gap-10 text-muted-foreground md:columns-2 [&>p]:mb-5 [&>p]:break-inside-avoid [&>p]:leading-relaxed">
            {rest.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </RevealSection>

        <RevealSection>
          <SectionHeading eyebrow="Problems" title="Research questions" />
          <NumberedColumns items={RESEARCH_PROBLEMS} columns="sm:grid-cols-2 lg:grid-cols-4" />
        </RevealSection>

        <RevealSection>
          <SectionHeading eyebrow="Objectives" title="Research objectives" />
          <NumberedColumns items={RESEARCH_OBJECTIVES} columns="sm:grid-cols-2 lg:grid-cols-4" />
        </RevealSection>

        <RevealSection>
          <SectionHeading eyebrow="Methodology" title="Research methodology" />
          <Timeline steps={RESEARCH_METHOD_STEPS} />
        </RevealSection>

        <RevealSection className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading eyebrow="Motivation" title="Why include annotator metadata?" className="mb-0" />
          <ul className="divide-y border-y">
            {METADATA_MOTIVATION.map((m) => (
              <li key={m} className="flex gap-3 py-4">
                <Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden />
                <span className="text-muted-foreground">{m}</span>
              </li>
            ))}
          </ul>
        </RevealSection>

        <RevealSection>
          <SectionHeading
            eyebrow="Strategies"
            title="Three modeling strategies"
            description="The strategies differ in what one data row represents, which label is used for training, and what the model receives as input."
          />
          <RuledTable>
            <StrategyHead first={['Aspect']} />
            <tbody>
              {APPROACH_COMPARISON.map((row) => (
                <tr key={row.aspect}>
                  <td className="font-medium">{row.aspect}</td>
                  <td className="text-muted-foreground">{row.textOnly}</td>
                  <td className="text-muted-foreground">{row.selected}</td>
                  <td className="text-muted-foreground">{row.full}</td>
                </tr>
              ))}
            </tbody>
          </RuledTable>
        </RevealSection>

        <RevealSection className="space-y-12">
          <SectionHeading
            eyebrow="Results"
            title="Performance at the text level"
            description="Test-set scores for every strategy. Stage 1 reports the toxic-class F1 and macro-F1; Stage 2 reports macro-F1 over the five toxicity types. The best score in each row is highlighted."
            className="mb-0"
          />
          <RuledTable>
            <StrategyHead first={['Stage', 'Model', 'Metric']} />
            <tbody>
              {TEXT_LEVEL_RESULTS.map((r) => (
                <tr key={`${r.stage}-${r.model}-${r.metric}`}>
                  <td className="font-medium">{r.stage}</td>
                  <td>{r.model}</td>
                  <td className="text-muted-foreground">{r.metric}</td>
                  <ScoreCells values={[r.textOnly, r.selected, r.full]} />
                </tr>
              ))}
            </tbody>
          </RuledTable>

          <div>
            <h3 className="text-xl font-semibold">Minority-judgment subset</h3>
            <p className="mb-5 mt-2 max-w-2xl text-sm text-muted-foreground">
              Stage 1 accuracy on judgments that differ from a text’s majority label: the most direct test of whether metadata helps the
              model predict views the majority vote hides.
            </p>
            <RuledTable>
              <StrategyHead first={['Evaluation level', 'Model']} />
              <tbody>
                {MINORITY_RESULTS.map((r) => (
                  <tr key={`${r.level}-${r.model}`}>
                    <td className="font-medium">{r.level}</td>
                    <td>{r.model}</td>
                    <ScoreCells values={[r.textOnly, r.selected, r.full]} />
                  </tr>
                ))}
              </tbody>
            </RuledTable>
          </div>

          <div>
            <h3 className="text-xl font-semibold">Best model vs. an LLM</h3>
            <p className="mb-5 mt-2 max-w-2xl text-sm text-muted-foreground">
              IndoBERTweet text-only against GPT-6 Luna used zero-shot (no training, no examples) on the same test texts and labels.
            </p>
            <RuledTable>
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>Metric</th>
                  <th>IndoBERTweet</th>
                  <th>GPT-6 Luna</th>
                </tr>
              </thead>
              <tbody>
                {LLM_COMPARISON.map((r) => (
                  <tr key={`${r.stage}-${r.metric}`}>
                    <td className="font-medium">{r.stage}</td>
                    <td className="text-muted-foreground">{r.metric}</td>
                    <ScoreCells values={[r.indobertweet, r.llm]} decimals={2} />
                  </tr>
                ))}
              </tbody>
            </RuledTable>
          </div>

          <Callout label="Read with care" icon={AlertTriangle}>
            Full metadata wins, but all ten attributes give <span className="mark">every annotator a unique profile</span>. The model can
            memorize individuals instead of learning group patterns, so the gain may not carry over to new annotators.
          </Callout>
        </RevealSection>

        <RevealSection className="space-y-10">
          <SectionHeading eyebrow="Findings" title="Conclusions" className="mb-0" />
          <Callout label="Final model" icon={Trophy}>
            <span className="mark">IndoBERTweet, text-only</span>: toxic-class F1 <strong className="font-semibold">0.67</strong> in Stage 1
            and macro-F1 <strong className="font-semibold">0.54</strong> in Stage 2, and it classifies new text with no annotator
            information.
          </Callout>
          <ol className="grid gap-x-10 md:grid-cols-2">
            {RESEARCH_FINDINGS.map((f, i) => (
              <li key={f} className="flex gap-4 border-t py-5">
                <span className="font-display text-sm font-semibold tabular-nums text-brand">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-muted-foreground">{f}</span>
              </li>
            ))}
          </ol>
        </RevealSection>

        <RevealSection>
          <SectionHeading eyebrow="Contributions" title="Research contributions" />
          <NumberedColumns items={RESEARCH_CONTRIBUTIONS} columns="sm:grid-cols-2 lg:grid-cols-4" />
        </RevealSection>

        <RevealSection className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading eyebrow="Future work" title="Suggestions for further research" className="mb-0" />
          <ul className="divide-y border-y">
            {FUTURE_WORK.map((s) => (
              <li key={s} className="py-4 text-muted-foreground">
                {s}
              </li>
            ))}
          </ul>
        </RevealSection>

        <References ids={RESEARCH_REFS} />
      </div>
    </>
  );
}
