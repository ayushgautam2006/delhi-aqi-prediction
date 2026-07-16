'use client';

import { useState, useEffect } from 'react';

interface PredictFormProps {
  featureCols: string[];
  defaults: Record<string, number>;
  modelName: string;
}

/* ── AQI severity helper ─────────────────────────────────────────────────── */
function severityFor(aqi: number) {
  if (aqi <= 50)  return { label: 'Good',       color: '#3FA34D', bg: '#f0faf1' };
  if (aqi <= 100) return { label: 'Satisfactory', color: '#7CB518', bg: '#f6faed' };
  if (aqi <= 200) return { label: 'Moderate',    color: '#D4A017', bg: '#fffbeb' };
  if (aqi <= 300) return { label: 'Poor',        color: '#E07000', bg: '#fff7ed' };
  if (aqi <= 400) return { label: 'Very Poor',   color: '#C0392B', bg: '#fff1f0' };
  return           { label: 'Severe',            color: '#7A1E3C', bg: '#fdf2f8' };
}

/* ── Derive all 17 backend features from 7 simple inputs ─────────────────── */
function buildFeatures(inputs: SimpleInputs): Record<string, number> {
  const d = new Date(inputs.date);
  const month     = d.getMonth() + 1;           // 1–12
  const dow       = d.getDay();                  // 0 Sun … 6 Sat
  const is_weekend = dow === 0 || dow === 6 ? 1 : 0;
  const month_sin = Math.sin((2 * Math.PI * month) / 12);
  const month_cos = Math.cos((2 * Math.PI * month) / 12);

  // NCR values are typically close to weather; apply a small realistic offset
  const t_ncr = inputs.temperature - 1;
  const h_ncr = Math.min(100, inputs.humidity + 2);
  const w_ncr = Math.max(0, inputs.windSpeed - 0.5);

  // All four lag/rolling AQI features derived from yesterday's AQI
  const lag = inputs.yesterdayAqi;

  return {
    temperature_weather:   inputs.temperature,
    humidity_weather:      inputs.humidity,
    wind_speed_weather:    inputs.windSpeed,
    pressure_mb:           inputs.pressure,
    temperature_ncr:       t_ncr,
    humidity_ncr:          h_ncr,
    wind_speed_ncr:        w_ncr,
    visibility:            inputs.visibility,
    month,
    day_of_week:           dow,
    is_weekend,
    month_sin,
    month_cos,
    aqi_weather_lag_1:     lag,
    aqi_weather_rolling_3: lag,
    aqi_ncr_lag_1:         lag,
    aqi_ncr_rolling_3:     lag,
  };
}

interface SimpleInputs {
  date:         string;
  temperature:  number;
  humidity:     number;
  windSpeed:    number;
  pressure:     number;
  visibility:   number;
  yesterdayAqi: number;
}

/* ── Slider row ──────────────────────────────────────────────────────────── */
function SliderRow({
  label, unit, value, min, max, step = 1,
  onChange,
}: {
  label: string; unit: string; value: number;
  min: number; max: number; step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="slider-row">
      <div className="slider-header">
        <span className="slider-label">{label}</span>
        <span className="slider-value">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min} max={max} step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="slider-input"
      />
      <div className="slider-ticks">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function PredictForm({ modelName }: PredictFormProps) {
  const today = new Date().toISOString().split('T')[0];

  const [inputs, setInputs] = useState<SimpleInputs>({
    date:         today,
    temperature:  25,
    humidity:     60,
    windSpeed:    10,
    pressure:     1013,
    visibility:   5,
    yesterdayAqi: 150,
  });

  const [prediction, setPrediction] = useState<number | null>(null);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  const set = (key: keyof SimpleInputs) => (val: number | string) =>
    setInputs(prev => ({ ...prev, [key]: typeof val === 'string' ? val : val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPrediction(null);

    try {
      const features = buildFeatures(inputs);
      const res = await fetch('/api/predict', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ features }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? 'Prediction failed');
      setPrediction(data.prediction);
    } catch (err: any) {
      setError(err.message || 'Failed to predict');
    } finally {
      setLoading(false);
    }
  };

  const severity = prediction !== null ? severityFor(prediction) : null;

  return (
    <>
      <style>{`
        .pf-card{background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:16px;overflow:hidden}
        .pf-body{padding:28px 32px}
        .pf-grid{display:grid;grid-template-columns:1fr 1fr;gap:24px 32px}
        @media(max-width:640px){.pf-grid{grid-template-columns:1fr}}
        .pf-section-title{font-size:.7rem;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#9ca3af;margin:0 0 14px}
        .pf-date-group{display:flex;flex-direction:column;gap:6px}
        .pf-date-label{font-size:.7rem;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#9ca3af}
        .pf-date-input{border:1.5px solid #e5e7eb;border-radius:10px;padding:10px 14px;font-size:.95rem;color:#111;outline:none;transition:border-color .15s;width:100%;box-sizing:border-box}
        .pf-date-input:focus{border-color:#111}
        .pf-divider{height:1px;background:rgba(0,0,0,.06);margin:24px 0}
        .slider-row{display:flex;flex-direction:column;gap:4px}
        .slider-header{display:flex;justify-content:space-between;align-items:baseline}
        .slider-label{font-size:.82rem;color:#374151;font-weight:500}
        .slider-value{font-size:.82rem;font-weight:600;color:#111;font-variant-numeric:tabular-nums}
        .slider-input{width:100%;accent-color:#111;cursor:pointer;height:4px}
        .slider-ticks{display:flex;justify-content:space-between;font-size:.68rem;color:#9ca3af;margin-top:1px}
        .pf-footer{padding:20px 32px 28px;display:flex;align-items:center;gap:16px;border-top:1px solid rgba(0,0,0,.06)}
        .pf-btn{background:#111;color:#fff;border:none;border-radius:999px;padding:11px 28px;font-size:.9rem;font-weight:600;cursor:pointer;transition:opacity .15s;letter-spacing:.01em}
        .pf-btn:disabled{opacity:.45;cursor:default}
        .pf-btn:not(:disabled):hover{opacity:.8}
        .pf-result{display:flex;align-items:center;gap:14px;padding:14px 20px;border-radius:12px;animation:fadeUp .3s ease}
        @keyframes fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
        .pf-result-aqi{font-size:2rem;font-weight:700;line-height:1}
        .pf-result-label{font-size:.78rem;font-weight:500;opacity:.7;margin-top:3px}
        .pf-error{padding:12px 16px;background:#fff1f0;border:1px solid #fecaca;border-radius:10px;color:#b91c1c;font-size:.85rem}
      `}</style>

      <form onSubmit={handleSubmit} className="pf-card">
        <div className="pf-body">

          {/* Date */}
          <div style={{ marginBottom: 24 }}>
            <div className="pf-date-group">
              <label className="pf-date-label">Forecast date</label>
              <input
                type="date"
                value={inputs.date}
                onChange={e => set('date')(e.target.value)}
                className="pf-date-input"
                style={{ maxWidth: 220 }}
              />
            </div>
          </div>

          <div className="pf-divider" />

          {/* Weather sliders */}
          <p className="pf-section-title">Weather conditions</p>
          <div className="pf-grid">
            <SliderRow label="Temperature"  unit="°C" value={inputs.temperature}  min={0}   max={48}   step={0.5} onChange={v => setInputs(p=>({...p,temperature:v}))} />
            <SliderRow label="Humidity"     unit="%"  value={inputs.humidity}     min={10}  max={100}  step={1}   onChange={v => setInputs(p=>({...p,humidity:v}))} />
            <SliderRow label="Wind speed"   unit=" km/h" value={inputs.windSpeed} min={0}   max={60}   step={0.5} onChange={v => setInputs(p=>({...p,windSpeed:v}))} />
            <SliderRow label="Pressure"     unit=" hPa"  value={inputs.pressure}  min={990} max={1040} step={0.5} onChange={v => setInputs(p=>({...p,pressure:v}))} />
          </div>

          <div className="pf-divider" />

          {/* Visibility + Yesterday AQI */}
          <p className="pf-section-title">Visibility &amp; recent AQI</p>
          <div className="pf-grid">
            <SliderRow label="Visibility"      unit=" km"  value={inputs.visibility}   min={0}   max={20}  step={0.5} onChange={v => setInputs(p=>({...p,visibility:v}))} />
            <SliderRow label="Yesterday's AQI" unit=""     value={inputs.yesterdayAqi} min={0}   max={500} step={1}   onChange={v => setInputs(p=>({...p,yesterdayAqi:v}))} />
          </div>
        </div>

        <div className="pf-footer">
          <button type="submit" disabled={loading} className="pf-btn">
            {loading ? 'Predicting…' : `Predict AQI`}
          </button>

          {error && <p className="pf-error">{error}</p>}

          {prediction !== null && severity && (
            <div
              className="pf-result"
              style={{ background: severity.bg, border: `1px solid ${severity.color}22` }}
            >
              <div
                className="pf-result-aqi"
                style={{ color: severity.color }}
              >
                {prediction.toFixed(0)}
              </div>
              <div>
                <div className="pf-result-label" style={{ color: severity.color }}>
                  AQI — {severity.label}
                </div>
              </div>
            </div>
          )}
        </div>
      </form>
    </>
  );
}
