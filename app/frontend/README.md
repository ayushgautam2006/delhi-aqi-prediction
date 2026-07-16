# Delhi AQI Forecast Dashboard

A Next.js dashboard for the Delhi weather + NCR AQI merge/forecast project: model
performance, actual-vs-predicted trend, and feature importance, all using the
official CPCB AQI severity color scale as the data-color system.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

For a production build:

```bash
npm run build
npm run start
```

## What's real vs. placeholder right now

- **`modelResults` in `data/dashboard-data.json`** — real. These are your actual
  chronological-split results (Gradient Boosting MAE 5.40 / RMSE 6.65 / R² 0.813, etc.).
- **`dailySeries`** — synthetic placeholder shaped like Delhi's real seasonal AQI
  pattern (winter peak, monsoon dip), *not* your actual daily values.
- **`featureImportance`** — plausible placeholder values, not the real numbers from
  your Random Forest importance chart.

## Plugging in your real data

Run this in your notebook after the model-comparison cell to export everything the
dashboard needs, then copy the output over `data/dashboard-data.json`:

```python
import json

export = {
    "meta": {
        "generated": pd.Timestamp.now().isoformat(),
        "note": "Live export from model2_corrected.ipynb",
        "train_period": [str(model_df['date'].iloc[0].date()), str(model_df['date'].iloc[split_idx-1].date())],
        "test_period": [str(model_df['date'].iloc[split_idx].date()), str(model_df['date'].iloc[-1].date())],
        "best_model": results_df.iloc[0]['Model'],
    },
    "modelResults": [
        {"model": r['Model'], "mae": r['MAE'], "rmse": r['RMSE'], "r2": r['R2']}
        for r in results_df.to_dict(orient='records')
    ],
    "dailySeries": [
        {
            "date": str(row['date'].date()),
            "aqi_actual": round(row[target_col], 1),
            "aqi_predicted": None,
            "split": "train",
        }
        for _, row in model_df.iloc[:split_idx].iterrows()
    ] + [
        {
            "date": str(row['date'].date()),
            "aqi_actual": round(y_test.iloc[i], 1),
            "aqi_predicted": round(float(test_predictions[results_df.iloc[0]['Model']][i]), 1),
            "split": "test",
        }
        for i, (_, row) in enumerate(model_df.iloc[split_idx:].iterrows())
    ],
    "featureImportance": [
        {"feature": name, "importance": float(val)}
        for name, val in importances.items()
    ],
}

with open('dashboard-data.json', 'w') as f:
    json.dump(export, f, indent=2)

print("Exported dashboard-data.json - copy this into the Next.js project's data/ folder")
```

Then in the dashboard project:

```bash
cp /path/to/exported/dashboard-data.json data/dashboard-data.json
npm run dev
```

## Live model inference ("Try it" section)

The dashboard includes a working prediction form (`/` → "04 — Try it") that calls the
**actual trained model** running server-side, not a lookup table or hardcoded formula.

**How it works:** the sklearn Gradient Boosting model is exported to [ONNX](https://onnx.ai/)
format, checked into `model/aqi_model.onnx`, and loaded by a Next.js API route
(`app/api/predict/route.ts`) using [`onnxruntime-node`](https://www.npmjs.com/package/onnxruntime-node) —
so there's no separate Python server to run or keep alive. Gradient Boosting is tree-based,
so no feature scaling is needed at inference time.

The project ships with a **placeholder ONNX model** (a Gradient Boosting model fit on random
data, same shape as the real one) so the form works out of the box for testing the UI. Replace
it with your real model:

1. In your notebook, run the export cell below (after your model-training cell) — requires
   `pip install skl2onnx onnx` once:

   ```python
   from skl2onnx import convert_sklearn
   from skl2onnx.common.data_types import FloatTensorType
   import json

   best_model_obj = models['Gradient Boosting']   # swap key if a different model wins for you

   onnx_model = convert_sklearn(
       best_model_obj,
       initial_types=[('input', FloatTensorType([None, len(feature_cols)]))],
       target_opset=15,
   )
   with open('aqi_model.onnx', 'wb') as f:
       f.write(onnx_model.SerializeToString())

   defaults = X[feature_cols].median().round(2).to_dict()
   model_config = {
       "feature_cols": feature_cols,
       "target_col": target_col,
       "defaults": defaults,
       "model_name": "Gradient Boosting",
       "test_r2": float(results_df.iloc[0]['R2']),
       "test_mae": float(results_df.iloc[0]['MAE']),
   }
   with open('model_config.json', 'w') as f:
       json.dump(model_config, f, indent=2)

   print("Exported aqi_model.onnx and model_config.json")
   ```

2. Copy both output files into this project's `model/` folder, overwriting the placeholders.
3. `npm run dev` and open the "Try it" section — predictions now come from your real model.

**Note:** `onnxruntime-node` downloads a native binary from NuGet during `npm install`. This
requires normal internet access; it will not work behind a fully locked-down network.

If you'd rather predict `aqi_weather` or use a different model than Gradient Boosting, change
`best_model_obj` and `target_col` in the export cell — the app reads everything else
(feature names, labels, defaults) from `model_config.json` automatically.



```
app/            Next.js App Router pages, layout, global styles
components/     Hero, KPI cards, charts (Recharts), severity ribbon
data/           dashboard-data.json - the single data source for the whole page
lib/aqi.ts      CPCB severity band definitions + formatting helpers
```

## Notes

- Charts use [Recharts](https://recharts.org/).
- Fonts (Fraunces / Inter / JetBrains Mono) load via Google Fonts `<link>` tags in
  `app/layout.tsx` — requires internet access at runtime (not build time).
- If deploying this publicly rather than running it locally, run `npm audit` and
  update Next.js to the latest patch release first.
