"""
AQI Forecasting API — FastAPI backend
Serves the trained Gradient Boosting model via REST endpoints.
"""

from __future__ import annotations

import json
import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, Dict

import joblib
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, model_validator

# ── Paths ──────────────────────────────────────────────────────────────────────
BASE_DIR = Path(__file__).parent
MODEL_PATH = BASE_DIR / "model" / "aqi_model.pkl"
CONFIG_PATH = BASE_DIR / "model" / "model_config.json"

# ── Globals (populated at startup) ─────────────────────────────────────────────
model = None
model_config: Dict[str, Any] = {}


# ── Lifespan (startup / shutdown) ──────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    global model, model_config

    # Load model config
    with open(CONFIG_PATH, "r", encoding="utf-8") as f:
        model_config = json.load(f)

    # Load trained model
    model = joblib.load(MODEL_PATH)
    print(f"[OK] Model loaded: {model_config['model_name']} | features: {len(model_config['feature_cols'])}", flush=True)

    yield  # Server is running

    print("[DOWN] Shutting down -- model unloaded.", flush=True)


# ── App ────────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="AQI Forecasting API",
    description="Gradient Boosting Regressor for Delhi AQI prediction",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow the Next.js dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request / Response schemas ─────────────────────────────────────────────────
class PredictRequest(BaseModel):
    features: Dict[str, float]

    @model_validator(mode="after")
    def validate_features(self) -> "PredictRequest":
        expected = model_config.get("feature_cols", [])
        missing = []
        non_numeric = []

        for feat in expected:
            val = self.features.get(feat)
            if val is None:
                missing.append(feat)
            elif not isinstance(val, (int, float)):
                non_numeric.append(feat)

        errors: list[str] = []
        if missing:
            errors.append(f"Missing features: {', '.join(missing)}")
        if non_numeric:
            errors.append(f"Non-numeric values for: {', '.join(non_numeric)}")

        if errors:
            raise ValueError("; ".join(errors))

        return self


class PredictResponse(BaseModel):
    prediction: float
    model: str


class ModelInfoResponse(BaseModel):
    model_name: str
    feature_cols: list[str]
    defaults: Dict[str, float]


# ── Endpoints ──────────────────────────────────────────────────────────────────
@app.get("/", tags=["health"])
def root():
    """Health check."""
    return {"status": "ok", "service": "AQI Forecasting API"}


@app.get("/api/model-info", response_model=ModelInfoResponse, tags=["model"])
def get_model_info():
    """
    Returns the model name, ordered feature list, and default values for each
    feature — used by the frontend to pre-populate the prediction form.
    """
    return ModelInfoResponse(
        model_name=model_config["model_name"],
        feature_cols=model_config["feature_cols"],
        defaults=model_config["defaults"],
    )


@app.post("/api/predict", response_model=PredictResponse, tags=["model"])
def predict(request: PredictRequest):
    """
    Accepts a JSON body of { features: { <feature_name>: <float> } } and
    returns the model's AQI prediction.

    Returns 400 if any expected feature is missing or non-numeric.
    """
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded yet — try again shortly.")

    feature_cols: list[str] = model_config["feature_cols"]

    # Build the input vector in the exact order the model was trained on
    try:
        X = np.array([[request.features[feat] for feat in feature_cols]], dtype=np.float64)
    except KeyError as exc:
        raise HTTPException(status_code=400, detail=f"Missing feature in request: {exc}")

    prediction: float = float(model.predict(X)[0])

    # Clamp to a reasonable AQI range (0–500)
    prediction = max(0.0, min(500.0, prediction))

    return PredictResponse(prediction=round(prediction, 2), model=model_config["model_name"])
