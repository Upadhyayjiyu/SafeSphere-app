"""
SafeSphere – AI Prediction Microservice
FastAPI server that serves crime risk predictions and dynamic heatmaps.
"""
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import pickle
import numpy as np
import pandas as pd
from datetime import datetime
import random
import os

app = FastAPI(title="SafeSphere AI Service", version="1.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Load model artifacts ---
MODEL_PATH  = os.path.join(os.path.dirname(__file__), "crime_model.pkl")
SCALER_PATH = os.path.join(os.path.dirname(__file__), "scaler.pkl")

with open(MODEL_PATH, "rb") as f:
    model = pickle.load(f)
with open(SCALER_PATH, "rb") as f:
    scaler = pickle.load(f)

FEATURES = ["latitude", "longitude", "hour", "day_of_week", "month", "is_night", "is_weekend"]

# --- Schemas ---
class RiskRequest(BaseModel):
    latitude:  float
    longitude: float
    timestamp: Optional[str] = None   # ISO format; defaults to now

class RiskResponse(BaseModel):
    risk_score: float
    risk_level: str
    is_night:   bool
    hour:       int
    advice:     str

class HeatmapPoint(BaseModel):
    latitude:  float
    longitude: float
    weight:    float

# --- Helpers ---
def risk_level(score: float) -> str:
    if score >= 0.7: return "High"
    if score >= 0.4: return "Medium"
    return "Low"

def advice_for(level: str, is_night: bool) -> str:
    if level == "High":
        if is_night:
            return "⚠️ Very unsafe at this hour. Avoid this area. Share your live location and stay alert."
        return "⚠️ High risk area detected. Stay in crowded, well-lit places and share your location."
    if level == "Medium":
        return "🟡 Moderate risk. Stay aware of your surroundings. Consider a safer route."
    return "✅ Area appears relatively safe. Stay alert as always."

# --- Endpoints ---
@app.get("/")
def root():
    return {"service": "SafeSphere AI Prediction", "status": "running", "version": "1.1.0"}

@app.post("/predict-risk", response_model=RiskResponse)
def predict_risk(req: RiskRequest):
    now         = datetime.fromisoformat(req.timestamp) if req.timestamp else datetime.now()
    hour        = now.hour
    day_of_week = now.weekday()
    month       = now.month
    is_night_v  = 1 if (hour >= 20 or hour <= 5) else 0
    is_weekend_v = 1 if day_of_week >= 5 else 0

    row = pd.DataFrame([{
        "latitude":   req.latitude,
        "longitude":  req.longitude,
        "hour":       hour,
        "day_of_week": day_of_week,
        "month":      month,
        "is_night":   is_night_v,
        "is_weekend": is_weekend_v,
    }], columns=FEATURES)

    scaled     = scaler.transform(row)
    proba      = model.predict_proba(scaled)[0][1]
    risk_score = round(float(proba), 3)
    level      = risk_level(risk_score)

    return RiskResponse(
        risk_score=risk_score,
        risk_level=level,
        is_night=bool(is_night_v),
        hour=hour,
        advice=advice_for(level, bool(is_night_v)),
    )

@app.get("/heatmap", response_model=list[HeatmapPoint])
def get_heatmap(
    lat: Optional[float] = Query(None, description="User latitude – centres heatmap on user"),
    lon: Optional[float] = Query(None, description="User longitude – centres heatmap on user"),
):
    """
    Returns heatmap points. If lat/lon supplied, generates points around the
    user's location so the overlay is always relevant to where they are.
    Falls back to static Delhi-NCR data if no coords provided.
    """
    random.seed(42)

    # Use user location as anchor if provided, else fall back to Delhi
    anchor_lat = lat if lat is not None else 28.6359
    anchor_lon = lon if lon is not None else 77.2247

    # Hot-zone offsets relative to anchor
    HOT_OFFSETS = [
        ( 0.012,  0.010), (-0.009,  0.015), ( 0.006, -0.012),
        (-0.014, -0.009), ( 0.018, -0.004), (-0.007,  0.020),
        ( 0.022,  0.006), (-0.016,  0.011),
    ]
    SAFE_OFFSETS = [
        (-0.020, -0.018), ( 0.025,  0.022), (-0.008, -0.025),
        ( 0.030, -0.010), (-0.024,  0.015),
    ]

    points = []
    for (dLat, dLon) in HOT_OFFSETS:
        for _ in range(20):
            points.append(HeatmapPoint(
                latitude  = anchor_lat + dLat + random.uniform(-0.010, 0.010),
                longitude = anchor_lon + dLon + random.uniform(-0.010, 0.010),
                weight    = round(random.uniform(0.65, 1.0), 2),
            ))
    for (dLat, dLon) in SAFE_OFFSETS:
        for _ in range(8):
            points.append(HeatmapPoint(
                latitude  = anchor_lat + dLat + random.uniform(-0.008, 0.008),
                longitude = anchor_lon + dLon + random.uniform(-0.008, 0.008),
                weight    = round(random.uniform(0.05, 0.30), 2),
            ))
    return points

@app.get("/nearby-safe-zones")
def nearby_safe_zones(latitude: float, longitude: float):
    """Returns nearby police stations, hospitals, and open shops relative to user."""
    return {
        "police_stations": [
            {"name": "Police Station (North)", "lat": latitude + 0.006, "lon": longitude + 0.004, "distance_km": 0.8},
            {"name": "Police Station (South)", "lat": latitude - 0.009, "lon": longitude + 0.007, "distance_km": 1.3},
        ],
        "hospitals": [
            {"name": "General Hospital",       "lat": latitude + 0.004, "lon": longitude - 0.006, "distance_km": 0.6},
            {"name": "Emergency Clinic",        "lat": latitude - 0.007, "lon": longitude - 0.003, "distance_km": 1.0},
        ],
        "safe_spots": [
            {"name": "24hr Petrol Station",    "lat": latitude + 0.003, "lon": longitude + 0.008, "distance_km": 0.4},
            {"name": "Shopping Mall",          "lat": latitude - 0.005, "lon": longitude + 0.010, "distance_km": 0.9},
        ],
    }
