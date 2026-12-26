import pandas as pd
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import Incident, CrimeRecord, RiskPrediction, User
from app.schemas.schemas import RiskPredictionRequest, RiskPredictionResponse, TimeSeriesRiskResponse
from app.services.ml_service import ml_service
from app.core.dependencies import get_optional_user

router = APIRouter(prefix="/risk", tags=["Risk Prediction & AI"])

def _get_combined_incidents_df(db: Session):
    # Fetch database crime records and verified user incidents
    crimes = db.query(CrimeRecord).all()
    incidents = db.query(Incident).filter(Incident.status == "VERIFIED").all()

    records = []
    for c in crimes:
        records.append({
            "latitude": c.latitude,
            "longitude": c.longitude,
            "severity": c.severity,
            "crime_type": c.crime_type
        })
    for i in incidents:
        records.append({
            "latitude": i.latitude,
            "longitude": i.longitude,
            "severity": i.severity,
            "crime_type": i.incident_type
        })

    if records:
        return pd.DataFrame(records)
    return pd.DataFrame(columns=["latitude", "longitude", "severity", "crime_type"])

@router.post("/predict", response_model=RiskPredictionResponse)
def predict_risk(
    req: RiskPredictionRequest,
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    target_dt = req.time if req.time else datetime.now()
    incidents_df = _get_combined_incidents_df(db)

    result = ml_service.predict_location_risk(req.latitude, req.longitude, target_dt, incidents_df)

    # Record prediction in DB if user is authenticated
    db_pred = RiskPrediction(
        user_id=user.id if user else None,
        latitude=req.latitude,
        longitude=req.longitude,
        predicted_time=target_dt,
        risk_score=result["risk_score"],
        risk_level=result["risk_level"],
        model_version=result["model_version"],
        explanation_json=result["explanations"]
    )
    db.add(db_pred)
    db.commit()

    return result

@router.get("/time-series", response_model=TimeSeriesRiskResponse)
def get_time_series_risk(
    lat: float = Query(..., description="Latitude"),
    lng: float = Query(..., description="Longitude"),
    db: Session = Depends(get_db)
):
    incidents_df = _get_combined_incidents_df(db)
    hourly_curve = ml_service.get_24h_time_series(lat, lng, incidents_df)

    return {
        "latitude": lat,
        "longitude": lng,
        "hourly_forecast": hourly_curve
    }

@router.get("/history")
def get_user_risk_history(
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    if not user:
        # Return recent system predictions for demo
        preds = db.query(RiskPrediction).order_by(RiskPrediction.created_at.desc()).limit(15).all()
    else:
        preds = db.query(RiskPrediction).filter(RiskPrediction.user_id == user.id).order_by(RiskPrediction.created_at.desc()).limit(20).all()

    return [
        {
            "id": p.id,
            "latitude": p.latitude,
            "longitude": p.longitude,
            "risk_score": p.risk_score,
            "safety_score": round(100.0 - p.risk_score, 1),
            "risk_level": p.risk_level,
            "model_version": p.model_version,
            "created_at": p.created_at
        }
        for p in preds
    ]
