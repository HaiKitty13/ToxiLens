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
        description="IndoBERTweet first decides whether a text is toxic, then names the types of toxicity it contains."
      >
        <ApiStatus />
      </PageHeader>
      <section className="container py-8 sm:py-10">
        <PredictionWorkbench />
      </section>
    </>
  );
}
