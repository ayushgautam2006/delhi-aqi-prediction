import { fmt } from '@/lib/aqi';

function Kpi({ label, value, suffix, note }: { label: string; value: string; suffix?: string; note?: string }) {
  return (
    <div className="border border-ink/10 bg-white/40 backdrop-blur-sm rounded-xl px-5 py-4">
      <p className="eyebrow mb-2">{label}</p>
      <p className="font-mono text-2xl md:text-3xl text-ink">
        {value}
        {suffix && <span className="text-base text-ink-faint ml-1">{suffix}</span>}
      </p>
      {note && <p className="text-xs text-ink-faint mt-1">{note}</p>}
    </div>
  );
}

export default function KpiRow({
  mae,
  rmse,
  r2,
  trainDays,
  testDays,
}: {
  mae: number;
  rmse: number;
  r2: number;
  trainDays: number;
  testDays: number;
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Kpi label="Test MAE" value={fmt(mae, 2)} suffix="AQI pts" note="avg. absolute error" />
      <Kpi label="Test RMSE" value={fmt(rmse, 2)} suffix="AQI pts" note="penalizes big misses" />
      <Kpi label="Test R²" value={fmt(r2, 3)} note="variance explained" />
      <Kpi label="Split" value={`${trainDays} / ${testDays}`} suffix="days" note="train / test, chronological" />
    </div>
  );
}
