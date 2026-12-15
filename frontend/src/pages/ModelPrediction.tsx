import { ApiStatus } from '@/components/prediction/ApiStatus';
import { PredictionWorkbench } from '@/components/prediction/PredictionWorkbench';
import { PageHeader } from '@/components/ui/PageHeader';

export default function ModelPrediction() {
  return (
    <>
      <PageHeader
        compact
        eyebrow="Model Prediction"
        title="Detect toxicity in Indonesian text."
        description="Trained on Indonesian tweets from the 2024 presidential election period. The best model of the research, IndoBERTweet with selected metadata, first decides whether a text is toxic, then names the types of toxicity it contains. Pick your own 2024 vote to see how annotators who voted the same way would judge it."
      >
        <ApiStatus />
      </PageHeader>
      <section className="container py-8 sm:py-10">
        <PredictionWorkbench />
      </section>
    </>
  );
}
