import pandas as pd
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import CrimeRecord, Incident, Route, User
from app.schemas.schemas import RouteRequest, RouteAnalysisResponse
from app.services.route_service import analyze_safety_routes
from app.core.dependencies import get_optional_user

router = APIRouter(prefix="/routes", tags=["Safe Route Recommendation"])

@router.post("/analyze", response_model=RouteAnalysisResponse)
def analyze_route(
    req: RouteRequest,
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    crimes = db.query(CrimeRecord).all()
    incidents = db.query(Incident).filter(Incident.status == "VERIFIED").all()

    records = []
    for c in crimes:
        records.append({"latitude": c.latitude, "longitude": c.longitude, "severity": c.severity, "crime_type": c.crime_type})
    for i in incidents:
        records.append({"latitude": i.latitude, "longitude": i.longitude, "severity": i.severity, "crime_type": i.incident_type})

    df = pd.DataFrame(records) if records else None

    result = analyze_safety_routes(
        origin_name=req.origin_name,
        destination_name=req.destination_name,
        origin_lat=req.origin_lat,
        origin_lng=req.origin_lng,
        dest_lat=req.dest_lat,
        dest_lng=req.dest_lng,
        incidents_df=df
    )

    # Save recommended route to history if user is logged in
    rec_route = next((r for r in result["routes"] if r["is_recommended"]), result["routes"][0])
    db_route = Route(
        user_id=user.id if user else None,
        origin_name=req.origin_name,
        destination_name=req.destination_name,
        origin_lat=req.origin_lat,
        origin_lng=req.origin_lng,
        dest_lat=req.dest_lat,
        dest_lng=req.dest_lng,
        distance_km=rec_route["distance_km"],
        duration_min=rec_route["duration_min"],
        safety_score=rec_route["safety_score"],
        risk_level=rec_route["risk_level"],
        route_details_json=result
    )
    db.add(db_route)
    db.commit()

    return result

@router.get("/history")
def get_route_history(
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    if not user:
        routes = db.query(Route).order_by(Route.created_at.desc()).limit(10).all()
    else:
        routes = db.query(Route).filter(Route.user_id == user.id).order_by(Route.created_at.desc()).limit(15).all()

    return [
        {
            "id": r.id,
            "origin_name": r.origin_name,
            "destination_name": r.destination_name,
            "distance_km": r.distance_km,
            "duration_min": r.duration_min,
            "safety_score": r.safety_score,
            "risk_level": r.risk_level,
            "created_at": r.created_at
        }
        for r in routes
    ]
