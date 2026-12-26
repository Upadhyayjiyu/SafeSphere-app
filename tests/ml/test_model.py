import os
import joblib
import json
import pytest
import numpy as np
from datetime import datetime

ML_MODELS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../ml/models"))

def test_ml_artifacts_exist():
    model_path = os.path.join(ML_MODELS_DIR, "best_model.joblib")
    scaler_path = os.path.join(ML_MODELS_DIR, "feature_scaler.joblib")
    metadata_path = os.path.join(ML_MODELS_DIR, "model_metadata.json")

    assert os.path.exists(model_path), "Trained model joblib artifact missing"
    assert os.path.exists(scaler_path), "Feature scaler joblib artifact missing"
    assert os.path.exists(metadata_path), "Model metadata json artifact missing"

    with open(metadata_path, "r") as f:
        meta = json.load(f)
        assert "feature_columns" in meta
        assert "metrics" in meta
        assert meta["metrics"]["r2_score"] > 0.8

def test_model_inference_pipeline():
    from app.services.ml_service import ml_service

    assert ml_service.model is not None
    assert ml_service.scaler is not None

    now = datetime.now()
    pred = ml_service.predict_location_risk(latitude=18.9696, longitude=72.8193, target_datetime=now)

    assert "risk_score" in pred
    assert "safety_score" in pred
    assert "risk_level" in pred
    assert "explanations" in pred

    assert 0.0 <= pred["risk_score"] <= 100.0
    assert 0.0 <= pred["safety_score"] <= 100.0
    assert round(pred["risk_score"] + pred["safety_score"], 1) == 100.0
    assert len(pred["explanations"]) > 0
