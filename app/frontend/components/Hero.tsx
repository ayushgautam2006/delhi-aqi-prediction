import { severityFor, fmt } from '@/lib/aqi';
import SeverityRibbon from './SeverityRibbon';

export default function Hero({
  latestAqi,
  latestDate,
  bestModel,
  bestR2,
}: {
  latestAqi: number;
  latestDate: string;
  bestModel: string;
  bestR2: number;
}) {
  const sev = severityFor(latestAqi);

  return (
    <header className="relative overflow-hidden border-b border-ink/10">
      {/* haze density reflects the latest reading - denser haze, worse air */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: `radial-gradient(ellipse 90% 60% at 50% -10%, ${sev.color}22, transparent 70%)`,
        }}
      />
      <div className="max-w-6xl mx-auto px-6 md:px-10 pt-14 pb-10">
        <p className="eyebrow mb-4">Delhi NCR · Weather-AQI Forecast Model</p>

        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
          <div>
            <h1 className="font-display text-[2.75rem] md:text-[4rem] leading-[0.95] tracking-tight">
              Today's air reads
              <br />
              <span style={{ color: sev.color }}>{sev.label}</span>
              <span className="font-mono text-2xl md:text-3xl text-ink-soft align-top ml-3">
                {fmt(latestAqi, 0)} AQI
              </span>
            </h1>
            <p className="mt-4 text-ink-soft max-w-lg text-[15px] leading-relaxed">
              Merged from hourly weather-station and NCR ground-monitor readings,
              aggregated to daily values, and forecast one day ahead using a
              gradient-boosted regression model.
            </p>
          </div>

          <div className="shrink-0 font-mono text-sm text-ink-soft border-l border-ink/15 pl-6">
            <div className="mb-1">
              <span className="text-ink-faint">as of</span> {latestDate}
            </div>
            <div className="mb-1">
              <span className="text-ink-faint">best model</span> {bestModel}
            </div>
            <div>
              <span className="text-ink-faint">test R²</span> {fmt(bestR2, 3)}
            </div>
          </div>
        </div>

        <div className="mt-10">
          <SeverityRibbon />
        </div>
      </div>
    </header>
  );
}
