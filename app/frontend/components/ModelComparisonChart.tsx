'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer, ReferenceLine } from 'recharts';

type ModelResult = { model: string; mae: number; rmse: number; r2: number };

export default function ModelComparisonChart({ data }: { data: ModelResult[] }) {
  const sorted = [...data].sort((a, b) => b.r2 - a.r2);

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={sorted} layout="vertical" margin={{ top: 4, right: 24, left: 8, bottom: 4 }}>
        <CartesianGrid strokeDasharray="2 6" stroke="#1C231F" strokeOpacity={0.12} horizontal={false} />
        <XAxis
          type="number"
          domain={[-15, 1]}
          tick={{ fontSize: 11, fill: '#4A544C', fontFamily: 'var(--font-jbmono)' }}
          axisLine={{ stroke: '#1C231F', strokeOpacity: 0.15 }}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="model"
          width={130}
          tick={{ fontSize: 12, fill: '#1C231F', fontFamily: 'var(--font-inter)' }}
          axisLine={false}
          tickLine={false}
        />
        <ReferenceLine x={0} stroke="#1C231F" strokeOpacity={0.4} />
        <Tooltip
          formatter={(value: number, name: string) => [value.toFixed(3), name]}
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
        <Bar dataKey="r2" name="R² (test)" radius={[0, 4, 4, 0]}>
          {sorted.map((d) => (
            <Cell key={d.model} fill={d.r2 > 0.5 ? '#3FA34D' : d.r2 > 0 ? '#F5C518' : '#7A1E3C'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
