import * as ort from 'onnxruntime-node';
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

let sessionPromise: Promise<ort.InferenceSession> | null = null;

function getSession() {
  if (!sessionPromise) {
    const modelPath = path.join(process.cwd(), 'model', 'aqi_model.onnx');
    sessionPromise = ort.InferenceSession.create(modelPath);
  }
  return sessionPromise;
}

export function loadModelConfig(): ModelConfig {
  const configPath = path.join(process.cwd(), 'model', 'model_config.json');
  const raw = fs.readFileSync(configPath, 'utf-8');
  return JSON.parse(raw);
}

/**
 * Run the ONNX model on a feature vector (already ordered to match feature_cols).
 * Gradient Boosting is tree-based, so no scaling/standardization is needed here -
 * if you export a linear model instead, you'll need to apply the same StandardScaler
 * transform used in training before calling this.
 */
export async function predictAqi(features: number[]): Promise<number> {
  const session = await getSession();
  const inputName = session.inputNames[0];
  const tensor = new ort.Tensor('float32', Float32Array.from(features), [1, features.length]);
  const results = await session.run({ [inputName]: tensor });
  const outputName = session.outputNames[0];
  const output = results[outputName];
  return (output.data as Float32Array)[0];
}
