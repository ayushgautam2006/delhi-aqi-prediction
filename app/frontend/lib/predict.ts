import path from 'path';
import fs from 'fs';

export type ModelConfig = {
  feature_cols: string[];
  target_col: string;
  defaults: Record<string, number>;
  model_name: string;
  test_r2: number;
  test_mae: number;
};

/**
 * Reads model_config.json from disk (server-side only).
 * Called during Next.js page render to pre-populate the prediction form.
 */
export function loadModelConfig(): ModelConfig {
  const configPath = path.join(process.cwd(), 'model', 'model_config.json');
  const raw = fs.readFileSync(configPath, 'utf-8');
  return JSON.parse(raw);
}

/**
 * NOTE: ONNX inference is intentionally removed.
 * All predictions go through the Next.js /api/predict route → FastAPI backend.
 * onnxruntime-node is not imported here — its native .node binary breaks
 * webpack bundling on Linux / Docker environments.
 */
export async function predictAqi(_features: number[]): Promise<number> {
  throw new Error(
    'Direct ONNX inference is disabled. Use POST /api/predict instead.'
  );
}
