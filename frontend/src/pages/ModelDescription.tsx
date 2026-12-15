import { Check, Minus, Trophy } from 'lucide-react';
import { RevealSection, Stagger, StaggerItem } from '@/components/motion/Reveal';
import { References, Callout, RuledTable, Timeline } from '@/components/ui/Editorial';
import { PageHeader, SectionHeading } from '@/components/ui/PageHeader';
import {
  ARCHITECTURE_CARDS,
  ENCODER_STEPS,
  BEST_MODEL_PARAMS,
  BEST_MODEL_STAGE1,
  BEST_MODEL_STAGE2,
  HYPERPARAMETER_SPACE,
  METADATA_INCORPORATION,
  PIPELINE,
  STAGES,
  SYSTEM_OVERVIEW,
  TRAINING_NOTES,
  VARIANTS,
} from '@/data/model';
import { MODEL_REFS } from '@/data/references';

/** How a metadata-strategy input looks once tokenized: two segments joined by [SEP]. */
const INPUT_TOKENS = [
  { text: '[CLS]', kind: 'special' },
  { text: 'Preferensi politik: 2.', kind: 'meta' },
  { text: '[SEP]', kind: 'special' },
  { text: 'teks yang akan diklasifikasikan…', kind: 'text' },
  { text: '[SEP]', kind: 'special' },
] as const;

const TOKEN_STYLE = {
  special: 'border-border font-mono text-xs text-muted-foreground',
  meta: 'border-highlight bg-highlight/25 text-foreground',
  text: 'border-brand/40 bg-accent text-accent-foreground',
};

export default function ModelDescription() {
  return (
    <>
      <PageHeader
        eyebrow="Model Description"
        title="How ToxiLens classifies toxic language."
        description="A two-stage hierarchical pipeline on IndoBERTweet and NusaBERT, trained with text-only and annotator-metadata strategies."
      />

      <div className="container space-y-24 py-12 sm:py-16">
        {/* Overview + pipeline */}
        <RevealSection>
          <SectionHeading eyebrow="System overview" title="One pipeline, two stages" description={SYSTEM_OVERVIEW} />
          <Stagger className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <span className="absolute left-0 top-6 hidden h-px w-full bg-border lg:block" aria-hidden />
            {PIPELINE.map((node) => (
              <StaggerItem key={node.id} className="relative">
                <span className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-brand bg-background text-brand">
                  <node.icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{node.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{node.detail}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </RevealSection>

        {/* Stages */}
        <RevealSection>
          <SectionHeading eyebrow="Architecture" title="Two-stage classification" />
          <div className="grid border-y-2 border-foreground/80 md:grid-cols-2 md:divide-x">
            {STAGES.map((s, i) => (
              <div key={s.stage} className={i === 0 ? 'py-8 md:pr-10' : 'border-t py-8 md:border-t-0 md:pl-10'}>
                <p className="text-xs font-semibold uppercase tracking-widest text-brand">{s.stage}</p>
                <h3 className="mt-2 text-2xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-muted-foreground">{s.task}</p>
                <p className="mt-5 text-sm">
                  <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Output · </span>
                  <span className="mark font-medium">{s.output}</span>
                </p>
                <ul className="mt-5 space-y-2 text-sm">
                  {s.points.map((p) => (
                    <li key={p} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
                      <span className="text-muted-foreground">{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </RevealSection>

        {/* Variants */}
        <RevealSection className="space-y-10">
          <SectionHeading
            eyebrow="Model variants"
            title="Text-only vs. metadata-aware"
            description="All variants share the same two-stage design. They differ in what information goes in and which labels they are trained on."
            className="mb-0"
          />
          <RuledTable>
            <thead>
              <tr>
                <th>Variant</th>
                <th>Annotator metadata</th>
                <th>How it is trained</th>
              </tr>
            </thead>
            <tbody>
              {VARIANTS.map((v) => (
                <tr key={v.id} className="align-top">
                  <td className="whitespace-nowrap font-medium">
                    <span className="inline-flex items-center gap-2">
                      <v.icon className="h-4 w-4 text-brand" aria-hidden />
                      {v.title}
                    </span>
                  </td>
                  <td className="whitespace-nowrap">
                    {v.metadata === 'None' ? (
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <Minus className="h-4 w-4" aria-hidden /> None
                      </span>
                    ) : (
                      v.metadata
                    )}
                  </td>
                  <td className="min-w-[18rem] text-muted-foreground">{v.summary}</td>
                </tr>
              ))}
            </tbody>
          </RuledTable>
          <Callout label="Used in ToxiLens" icon={Trophy}>
            <span className="mark">IndoBERTweet, selected metadata</span>: the research’s best model. It runs once for each 2024
            presidential-vote group; when no group is chosen, the four predictions are averaged.
          </Callout>
        </RevealSection>

        {/* Metadata incorporation */}
        <RevealSection>
          <SectionHeading eyebrow="Annotator metadata" title="How metadata enters the prediction" description={METADATA_INCORPORATION.intro} />
          <div className="flex flex-wrap items-center gap-2 border-y py-8" aria-label="Example model input">
            {INPUT_TOKENS.map((t, i) => (
              <span key={i} className={`rounded-md border px-3 py-1.5 text-sm ${TOKEN_STYLE[t.kind]}`}>
                {t.text}
              </span>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-6 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm border border-highlight bg-highlight/25" aria-hidden /> Segment 1: annotator metadata
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm border border-brand/40 bg-accent" aria-hidden /> Segment 2: text
            </span>
          </div>
          <ol className="mt-10 grid gap-x-8 gap-y-6 md:grid-cols-3">
            {METADATA_INCORPORATION.steps.map((step, i) => (
              <li key={step} className="border-t-2 border-foreground/80 pt-4">
                <span className="font-display text-sm font-semibold text-brand">0{i + 1}</span>
                <p className="mt-2 text-sm">{step}</p>
              </li>
            ))}
          </ol>
        </RevealSection>

        {/* Encoder */}
        <RevealSection className="space-y-14">
          <SectionHeading
            eyebrow="Model architecture"
            title="IndoBERTweet and NusaBERT"
            description="Both are transformer encoders in the BERT family, specialised for Indonesian."
            className="mb-0"
          />
          <div className="grid gap-10 md:grid-cols-2 md:divide-x">
            {ARCHITECTURE_CARDS.map((c, i) => (
              <article key={c.title} className={i === 1 ? 'md:pl-10' : 'md:pr-10'}>
                <h3 className="text-2xl font-semibold">{c.title}</h3>
                <code className="mt-2 inline-block break-all font-mono text-xs text-brand">{c.checkpoint}</code>
                <p className="mt-4 leading-relaxed text-muted-foreground">{c.body}</p>
              </article>
            ))}
          </div>

          <div>
            <h3 className="mb-8 text-xl font-semibold">Inside the encoder</h3>
            <Timeline columns="lg:grid-cols-4" steps={ENCODER_STEPS.map((s) => ({ title: s.title, body: s.detail }))} />
          </div>
        </RevealSection>

        {/* Training configuration */}
        <RevealSection>
          <SectionHeading
            eyebrow="Training"
            title="Training configuration"
            description="How the twelve model configurations were fine-tuned and tuned."
          />
          <div className="grid gap-12 lg:grid-cols-2">
            <ul className="divide-y border-y">
              {TRAINING_NOTES.map((n) => (
                <li key={n} className="flex gap-3 py-4 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
                  <span className="text-muted-foreground">{n}</span>
                </li>
              ))}
            </ul>
            <RuledTable>
              <thead>
                <tr>
                  <th>Hyperparameter</th>
                  <th>Search range</th>
                </tr>
              </thead>
              <tbody>
                {HYPERPARAMETER_SPACE.map((h) => (
                  <tr key={h.name}>
                    <td className="font-medium">{h.name}</td>
                    <td className="tabular-nums text-muted-foreground">{h.range}</td>
                  </tr>
                ))}
              </tbody>
            </RuledTable>
          </div>
        </RevealSection>

        {/* Deployed model */}
        <RevealSection className="space-y-10">
          <SectionHeading
            eyebrow="Deployed model"
            title="IndoBERTweet, selected metadata"
            description="The model running in ToxiLens: its tuned hyperparameters and its test-set results, scored per text and political-preference group."
            className="mb-0"
          />
          <div className="grid gap-12 lg:grid-cols-2">
            <RuledTable>
              <thead>
                <tr>
                  <th>Hyperparameter</th>
                  <th>Stage 1</th>
                  <th>Stage 2</th>
                </tr>
              </thead>
              <tbody>
                {BEST_MODEL_PARAMS.map((h) => (
                  <tr key={h.name}>
                    <td className="font-medium">{h.name}</td>
                    <td className="tabular-nums text-muted-foreground">{h.stage1}</td>
                    <td className="tabular-nums text-muted-foreground">{h.stage2}</td>
                  </tr>
                ))}
              </tbody>
            </RuledTable>
            <div className="space-y-8">
              {[
                { title: 'Stage 1 · Classification report', rows: BEST_MODEL_STAGE1 },
                { title: 'Stage 2 · Classification report', rows: BEST_MODEL_STAGE2 },
              ].map((t) => (
                <div key={t.title}>
                  <h3 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted-foreground">{t.title}</h3>
                  <RuledTable>
                    <thead>
                      <tr>
                        <th>Label</th>
                        <th className="text-right">Precision</th>
                        <th className="text-right">Recall</th>
                        <th className="text-right">F1</th>
                        <th className="text-right">Support</th>
                      </tr>
                    </thead>
                    <tbody>
                      {t.rows.map((r) => (
                        <tr key={r.label} className={r.label === 'Macro average' ? 'font-semibold' : undefined}>
                          <td className={r.label === 'Macro average' ? undefined : 'font-medium'}>{r.label}</td>
                          <td className="text-right tabular-nums">{r.precision.toFixed(2)}</td>
                          <td className="text-right tabular-nums">{r.recall.toFixed(2)}</td>
                          <td className="text-right tabular-nums">{r.f1.toFixed(2)}</td>
                          <td className="text-right tabular-nums text-muted-foreground">{r.support.toLocaleString('en-US')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </RuledTable>
                </div>
              ))}
            </div>
          </div>
        </RevealSection>

        <References ids={MODEL_REFS} />
      </div>
    </>
  );
}
