import { SEVERITY_BANDS } from '@/lib/aqi';

/**
 * The signature element: a ribbon of the six official CPCB AQI severity
 * bands. It reappears (in miniature) as the tick reference for every chart
 * on the page, so the same color always means the same thing throughout.
 */
export default function SeverityRibbon({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full">
      <div className="flex w-full h-2.5 rounded-full overflow-hidden shadow-sm">
        {SEVERITY_BANDS.map((b) => (
          <div key={b.label} style={{ backgroundColor: b.color, flex: 1 }} />
        ))}
      </div>
      {!compact && (
        <div className="flex justify-between mt-2 font-mono text-[10px] uppercase tracking-wide text-ink-faint">
          {SEVERITY_BANDS.map((b) => (
            <span key={b.label}>{b.label}</span>
          ))}
        </div>
      )}
    </div>
  );
}
