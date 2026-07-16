import dashboardData from '@/data/dashboard-data.json';
import Hero from '@/components/Hero';
import Section from '@/components/Section';
import KpiRow from '@/components/KpiRow';
import TrendChart from '@/components/TrendChart';
import ModelComparisonChart from '@/components/ModelComparisonChart';
import FeatureImportanceChart from '@/components/FeatureImportanceChart';
import SeverityRibbon from '@/components/SeverityRibbon';
import PredictForm from '@/components/PredictForm';
import { loadModelConfig } from '@/lib/predict';

export default function Home() {
  const { meta, modelResults, dailySeries, featureImportance } = dashboardData;
  const modelConfig = loadModelConfig();

  const best = modelResults.find((m) => m.model === meta.best_model)!;
  const trainDays = dailySeries.filter((d) => d.split === 'train').length;
  const testDays = dailySeries.filter((d) => d.split === 'test').length;
  const latest = dailySeries[dailySeries.length - 1];
  const splitDate = meta.test_period[0];

  return (
    <main>
      <Hero
        latestAqi={latest.aqi_predicted ?? latest.aqi_actual}
        latestDate={latest.date}
        bestModel={best.model}
        bestR2={best.r2}
      />

      <Section
        eyebrow="01 — Model performance"
        title="Chronological hold-out, no shortcuts"
        description="Trained on the first 80% of 2025 by date, tested on the last 20% — genuinely unseen future days, with same-day pollutant readings excluded from the feature set to prevent leakage."
      >
        <KpiRow mae={best.mae} rmse={best.rmse} r2={best.r2} trainDays={trainDays} testDays={testDays} />
        <div className="mt-8">
          <ModelComparisonChart data={modelResults} />
        </div>
        <p className="text-xs text-ink-faint mt-3 max-w-xl">
          Negative R² on the linear models is a real finding, not a bug — the winter test period pushes
          AQI beyond the range those models saw in training, and correlated lag features destabilize
          their coefficients. Tree ensembles cap extrapolation and hold up far better here.
        </p>
      </Section>

      <Section
        eyebrow="02 — Forecast vs. reality"
        title="Actual AQI against the model's forecast"
        description="Solid line is the observed daily AQI. The dashed line is the model's prediction on the test window only — everything left of the split, the model has already seen."
      >
        <TrendChart data={dailySeries as any} splitDate={splitDate} />
        <div className="mt-4">
          <SeverityRibbon compact />
        </div>
      </Section>

      <Section
        eyebrow="03 — What the model is actually using"
        title="Feature importance"
        description="Yesterday's AQI and its 3-day trend dominate — the model is largely a momentum forecaster, with weather conditions and the calendar contributing the rest."
      >
        <FeatureImportanceChart data={featureImportance} />
      </Section>

      <Section
        eyebrow="04 — Try it"
        title="Run the model live"
        description="This calls the actual trained model (running as ONNX in a Next.js API route) — not a lookup table."
      >
        <PredictForm
          featureCols={modelConfig.feature_cols}
          defaults={modelConfig.defaults}
          modelName={modelConfig.model_name}
        />
      </Section>

      <footer className="max-w-6xl mx-auto px-6 md:px-10 py-10 border-t border-ink/10">
        <p className="text-xs text-ink-faint max-w-2xl leading-relaxed">
          {meta.note}
        </p>
      </footer>
    </main>
  );
}
