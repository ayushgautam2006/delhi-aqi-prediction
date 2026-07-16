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
 * Run inference via the FastAPI backend (http://localhost:8000/api/predict).
 * The ONNX path below is kept for reference but is NOT used — all predictions
 * go through the /api/predict Next.js route which proxies to FastAPI.
 *
 * onnxruntime-node is imported dynamically so it never loads at build time
 * (avoids native binary errors on Alpine Linux / CI environments).
 */
export async function predictAqi(features: number[]): Promise<number> {
  // Dynamic import — only resolves when this function is actually called.
  const ort = await import('onnxruntime-node');
  const modelPath = path.join(process.cwd(), 'model', 'aqi_model.onnx');
  const session = await ort.InferenceSession.create(modelPath);
  const inputName = session.inputNames[0];
  const tensor = new ort.Tensor('float32', Float32Array.from(features), [1, features.length]);
  const results = await session.run({ [inputName]: tensor });
  const outputName = session.outputNames[0];
  const output = results[outputName];
  return (output.data as Float32Array)[0];
}
