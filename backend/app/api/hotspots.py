import pandas as pd
from typing import List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import CrimeRecord, Incident
from app.schemas.schemas import HotspotCluster
from app.services.hotspot_service import compute_dbscan_hotspots

router = APIRouter(prefix="/hotspots", tags=["Crime Hotspots (DBSCAN)"])

@router.get("", response_model=List[HotspotCluster])
def get_dbscan_hotspots(
    eps_km: float = Query(0.5, description="DBSCAN epsilon spatial radius in km"),
    min_samples: int = Query(5, description="Minimum incident points to form cluster"),
    db: Session = Depends(get_db)
):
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

    df = pd.DataFrame(records) if records else pd.DataFrame(columns=["latitude", "longitude", "severity", "crime_type"])
    
    hotspots = compute_dbscan_hotspots(df, eps_km=eps_km, min_samples=min_samples)
    return hotspots
