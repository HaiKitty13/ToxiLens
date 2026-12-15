import { AlertTriangle, Check, HelpCircle, Trophy } from 'lucide-react';
import { CountUp } from '@/components/motion/CountUp';
import { RevealSection } from '@/components/motion/Reveal';
import { References, Callout, KeyStats, NumberedColumns, RuledTable, Timeline, type Stat } from '@/components/ui/Editorial';
import { PageHeader, SectionHeading } from '@/components/ui/PageHeader';
import {
  ANNOTATOR_LEVEL_RESULTS,
  APPROACH_COMPARISON,
  ATTRIBUTE_SIGNIFICANCE,
  FUTURE_WORK,
  GROUP_LEVEL_RESULTS,
  ICC_RESULTS,
  LIMITATIONS,
  METADATA_MOTIVATION,
  LLM_COMPARISON,
  NEW_ANNOTATOR_RESULTS,
  RESEARCH_BACKGROUND,
  RESEARCH_CONTRIBUTIONS,
  RESEARCH_FINDINGS,
  RESEARCH_HYPOTHESES,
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
  { value: 0.68, decimals: 2, label: 'Best F1 (toxic)', hint: 'IndoBERTweet selected metadata, Stage 1' },
];

const STRATEGY_HEADERS = ['Text-only', 'Selected metadata', 'Full metadata'];

/** Known → new annotator score with the change, as in Tabel 4.12. */
function ShiftCell({ pair }: { pair: [number, number] }) {
  const [known, fresh] = pair;
  const delta = fresh - known;
  return (
    <td className="whitespace-nowrap tabular-nums">
      <span className="text-muted-foreground">{known.toFixed(4)} → </span>
      <span className="font-semibold text-foreground">{fresh.toFixed(4)}</span>
      <span className={`ml-1.5 text-xs ${delta < -0.1 ? 'mark font-semibold text-foreground' : 'text-muted-foreground'}`}>
        ({delta >= 0 ? '+' : ''}
        {delta.toFixed(4)})
      </span>
    </td>
  );
}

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
        description="The academic motivation behind ToxiLens: analyzing which annotator attributes shape toxicity labels, and comparing text-only and annotator-metadata strategies for classifying toxic content in Indonesian, on IndoDiscourse, a dataset of online discourse from the 2024 presidential election period."
      />

      <div className="container space-y-24 py-12 sm:py-16">
        <RevealSection className="space-y-10">
          <KeyStats stats={HEADLINE_STATS} />
          <Callout label="Central question" icon={HelpCircle}>
            Which part of the <span className="mark">annotator’s background</span> shapes toxicity judgments, and does giving it to
            the model improve classification?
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
          <SectionHeading eyebrow="Hypotheses" title="Research hypotheses" />
          <RuledTable>
            <thead>
              <tr>
                <th>Hypothesis</th>
                <th>Statement</th>
                <th>Test</th>
              </tr>
            </thead>
            <tbody>
              {RESEARCH_HYPOTHESES.map((h) => (
                <tr key={h.id} className="align-top">
                  <td className="font-display font-semibold text-brand">{h.id}</td>
                  <td className="min-w-[18rem]">{h.statement}</td>
                  <td className="min-w-[12rem] text-muted-foreground">{h.test}</td>
                </tr>
              ))}
            </tbody>
          </RuledTable>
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

        <RevealSection className="space-y-10">
          <SectionHeading
            eyebrow="Metadata selection"
            title="Which attribute matters most?"
            description="A binomial GLMM per target, fitted on the training data with eight segmented attributes as fixed effects and text and annotator as random effects. Ethnicity and LGBT were left out because most of their categories hold a single annotator; sexually explicit was left out because of quasi-complete separation."
            className="mb-0"
          />
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h3 className="text-xl font-semibold">Where label variance comes from</h3>
              <p className="mb-5 mt-2 text-sm text-muted-foreground">
                ICC of the null model: the share of label variance explained by the text and by the annotator.
              </p>
              <RuledTable>
                <thead>
                  <tr>
                    <th>Target</th>
                    <th className="text-right">Text ICC</th>
                    <th className="text-right">Annotator ICC</th>
                  </tr>
                </thead>
                <tbody>
                  {ICC_RESULTS.map((r) => (
                    <tr key={r.target}>
                      <td className="font-medium">{r.target}</td>
                      <td className="text-right tabular-nums text-muted-foreground">{r.textIcc.toFixed(2)}%</td>
                      <td className="text-right tabular-nums">{r.annotatorIcc.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </RuledTable>
            </div>
            <div>
              <h3 className="text-xl font-semibold">Significant attributes</h3>
              <p className="mb-5 mt-2 text-sm text-muted-foreground">
                Wald Type III test, Benjamini–Hochberg corrected (q &lt; 0.05): number of the five targets where each attribute is
                significant.
              </p>
              <RuledTable>
                <thead>
                  <tr>
                    <th>Attribute</th>
                    <th className="text-right">Targets</th>
                    <th>Significant on</th>
                  </tr>
                </thead>
                <tbody>
                  {ATTRIBUTE_SIGNIFICANCE.map((r, i) => (
                    <tr key={r.attribute}>
                      <td className="font-medium">
                        <span className={i === 0 ? 'mark font-semibold' : undefined}>{r.attribute}</span>
                      </td>
                      <td className="text-right tabular-nums">{r.significantTargets}</td>
                      <td className="text-muted-foreground">{r.targets}</td>
                    </tr>
                  ))}
                </tbody>
              </RuledTable>
            </div>
          </div>
          <Callout label="Selected attribute" icon={Check}>
            <span className="mark">Political preference</span>: significant on the most targets, the strongest Stage 1 evidence (the only
            Stage 1 attribute still significant under Holm), and five to nine annotators in every category, so it describes a group
            rather than an individual.
          </Callout>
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
            <h3 className="text-xl font-semibold">Group and annotator levels</h3>
            <p className="mb-5 mt-2 max-w-2xl text-sm text-muted-foreground">
              The same test set scored against each political-preference group’s label and against each annotator’s own label. Text-only
              reuses its single prediction per text for every group and annotator.
            </p>
            <RuledTable>
              <StrategyHead first={['Level', 'Stage', 'Model', 'Metric']} />
              <tbody>
                {[
                  { level: 'Group', rows: GROUP_LEVEL_RESULTS },
                  { level: 'Annotator', rows: ANNOTATOR_LEVEL_RESULTS },
                ].flatMap(({ level, rows }) =>
                  rows.map((r) => (
                    <tr key={`${level}-${r.stage}-${r.model}-${r.metric}`}>
                      <td className="font-medium">{level}</td>
                      <td>{r.stage}</td>
                      <td>{r.model}</td>
                      <td className="text-muted-foreground">{r.metric}</td>
                      <ScoreCells values={[r.textOnly, r.selected, r.full]} />
                    </tr>
                  )),
                )}
              </tbody>
            </RuledTable>
          </div>

          <div>
            <h3 className="text-xl font-semibold">Robustness on new annotators</h3>
            <p className="mb-5 mt-2 max-w-2xl text-sm text-muted-foreground">
              IndoBERTweet retrained without the labels of seven annotators, then scored on known and new annotators (known → new).
              Full metadata loses its whole Stage 1 lead; selected metadata changes the least of the metadata strategies.
            </p>
            <RuledTable>
              <StrategyHead first={['Stage', 'Level', 'Metric']} />
              <tbody>
                {NEW_ANNOTATOR_RESULTS.map((r) => (
                  <tr key={`${r.stage}-${r.level}-${r.metric}`}>
                    <td className="font-medium">{r.stage}</td>
                    <td>{r.level}</td>
                    <td className="text-muted-foreground">{r.metric}</td>
                    <ShiftCell pair={r.textOnly} />
                    <ShiftCell pair={r.selected} />
                    <ShiftCell pair={r.full} />
                  </tr>
                ))}
              </tbody>
            </RuledTable>
          </div>

          <div>
            <h3 className="text-xl font-semibold">Best model vs. an LLM</h3>
            <p className="mb-5 mt-2 max-w-2xl text-sm text-muted-foreground">
              IndoBERTweet with selected metadata against GPT-6 Luna used zero-shot (no training, no examples, the same metadata in its
              prompt) on the same test texts and labels.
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
            Full metadata wins the main evaluation, but all ten attributes give <span className="mark">every annotator a unique profile</span>.
            The model memorizes individuals instead of learning group patterns, and the gain disappears on annotators it has not seen.
          </Callout>
        </RevealSection>

        <RevealSection className="space-y-10">
          <SectionHeading eyebrow="Findings" title="Conclusions" className="mb-0" />
          <Callout label="Best model" icon={Trophy}>
            <span className="mark">IndoBERTweet, selected metadata (political preference)</span>: toxic-class F1{' '}
            <strong className="font-semibold">0.68</strong> and macro-F1 <strong className="font-semibold">0.77</strong> in Stage 1 and
            macro-F1 <strong className="font-semibold">0.58</strong> in Stage 2 at the group level. This is the model running in ToxiLens.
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
          <SectionHeading eyebrow="Limitations" title="Limitations of this research" className="mb-0" />
          <ul className="divide-y border-y">
            {LIMITATIONS.map((s) => (
              <li key={s} className="py-4 text-muted-foreground">
                {s}
              </li>
            ))}
          </ul>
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
