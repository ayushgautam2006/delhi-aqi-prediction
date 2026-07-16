'use client';

import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { SEVERITY_BANDS } from '@/lib/aqi';

type Row = {
  date: string;
  aqi_actual: number;
  aqi_predicted: number | null;
  split: 'train' | 'test';
};

export default function TrendChart({ data, splitDate }: { data: Row[]; splitDate: string }) {
  // thin the x-axis ticks so labels don't collide
  const tickEvery = Math.ceil(data.length / 8);

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={340}>
        <ComposedChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="actualFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1C231F" stopOpacity={0.12} />
              <stop offset="100%" stopColor="#1C231F" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="2 6" stroke="#1C231F" strokeOpacity={0.12} vertical={false} />

          {/* severity bands as background reference */}
          {SEVERITY_BANDS.map((b, i) => {
            const prevMax = i === 0 ? 0 : SEVERITY_BANDS[i - 1].max;
            if (prevMax > 500) return null;
            return (
              <ReferenceLine
                key={b.label}
                y={b.max === Infinity ? 500 : b.max}
                stroke={b.color}
                strokeOpacity={0.25}
                strokeDasharray="3 3"
              />
            );
          })}

          <XAxis
            dataKey="date"
            tickFormatter={(d: string) => d.slice(5)}
            interval={tickEvery}
            tick={{ fontSize: 11, fill: '#4A544C', fontFamily: 'var(--font-jbmono)' }}
            axisLine={{ stroke: '#1C231F', strokeOpacity: 0.15 }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 500]}
            tick={{ fontSize: 11, fill: '#4A544C', fontFamily: 'var(--font-jbmono)' }}
            axisLine={false}
            tickLine={false}
            width={36}
          />
          <Tooltip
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

          <ReferenceLine
            x={splitDate}
            stroke="#1C231F"
            strokeOpacity={0.5}
            label={{ value: 'train / test split', position: 'insideTopLeft', fontSize: 10, fill: '#4A544C' }}
          />

          <Area type="monotone" dataKey="aqi_actual" stroke="none" fill="url(#actualFill)" />
          <Line
            type="monotone"
            dataKey="aqi_actual"
            name="Actual AQI"
            stroke="#1C231F"
            strokeWidth={1.75}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="aqi_predicted"
            name="Predicted (test)"
            stroke="#7A1E3C"
            strokeWidth={2}
            strokeDasharray="5 3"
            dot={false}
            connectNulls
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
