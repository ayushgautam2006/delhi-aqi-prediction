'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

type Row = { feature: string; importance: number };

const LAG_COLOR = '#7A1E3C';
const WEATHER_COLOR = '#F28C28';
const DATE_COLOR = '#4A544C';

function colorFor(feature: string) {
  if (feature.includes('lag') || feature.includes('rolling')) return LAG_COLOR;
  if (feature.includes('month') || feature.includes('season') || feature.includes('day')) return DATE_COLOR;
  return WEATHER_COLOR;
}

export default function FeatureImportanceChart({ data }: { data: Row[] }) {
  const sorted = [...data].sort((a, b) => b.importance - a.importance);

  return (
    <div>
      <ResponsiveContainer width="100%" height={340}>
        <BarChart data={sorted} layout="vertical" margin={{ top: 4, right: 24, left: 8, bottom: 4 }}>
          <CartesianGrid strokeDasharray="2 6" stroke="#1C231F" strokeOpacity={0.12} horizontal={false} />
          <XAxis
            type="number"
            tickFormatter={(v: number) => `${(v * 100).toFixed(0)}%`}
            tick={{ fontSize: 11, fill: '#4A544C', fontFamily: 'var(--font-jbmono)' }}
            axisLine={{ stroke: '#1C231F', strokeOpacity: 0.15 }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="feature"
            width={150}
            tick={{ fontSize: 11, fill: '#1C231F', fontFamily: 'var(--font-jbmono)' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value: number) => `${(value * 100).toFixed(1)}%`}
            contentStyle={{
              background: '#1C231F',
              border: 'none',
              borderRadius: 8,
              fontFamily: 'var(--font-jbmono)',
              fontSize: 12,
            }}
            labelStyle={{ color: '#E8EAE1' }}
            itemStyle={{ color: '#E8EAE1' }}
          />
          <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
            {sorted.map((d) => (
              <Cell key={d.feature} fill={colorFor(d.feature)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex gap-5 mt-2 font-mono text-[10px] uppercase tracking-wide text-ink-faint">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: LAG_COLOR }} /> AQI momentum
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: WEATHER_COLOR }} /> weather
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: DATE_COLOR }} /> calendar
        </span>
      </div>
    </div>
  );
}
