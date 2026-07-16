export type Severity =
  | 'Good'
  | 'Satisfactory'
  | 'Moderate'
  | 'Poor'
  | 'Very Poor'
  | 'Severe';

export const SEVERITY_BANDS: { max: number; label: Severity; color: string }[] = [
  { max: 50, label: 'Good', color: '#3FA34D' },
  { max: 100, label: 'Satisfactory', color: '#A3C853' },
  { max: 200, label: 'Moderate', color: '#F5C518' },
  { max: 300, label: 'Poor', color: '#F28C28' },
  { max: 400, label: 'Very Poor', color: '#E2333F' },
  { max: Infinity, label: 'Severe', color: '#7A1E3C' },
];

export function severityFor(aqi: number) {
  return SEVERITY_BANDS.find((b) => aqi <= b.max) ?? SEVERITY_BANDS[SEVERITY_BANDS.length - 1];
}

export function fmt(n: number, digits = 1) {
  return n.toLocaleString('en-IN', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
