from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import Incident, IncidentStatus, User
from app.schemas.schemas import IncidentCreate, IncidentOut
from app.core.dependencies import get_current_user, get_optional_user

router = APIRouter(prefix="/incidents", tags=["Incident Reporting"])

@router.get("", response_model=List[IncidentOut])
def list_incidents(
    status_filter: Optional[str] = Query("VERIFIED", description="Filter by status: VERIFIED, PENDING, REJECTED, ALL"),
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    radius_km: Optional[float] = Query(10.0, description="Spatial radius search in km"),
    limit: int = 100,
    db: Session = Depends(get_db)
):
    query = db.query(Incident)
    
    if status_filter and status_filter.upper() != "ALL":
        query = query.filter(Incident.status == status_filter.upper())
        
    incidents = query.order_by(Incident.created_at.desc()).all()

    if lat is not None and lng is not None:
        # Spatial filtering
        filtered = []
        for inc in incidents:
            # Approximate bounding box for speed
            dlat = abs(inc.latitude - lat)
            dlng = abs(inc.longitude - lng)
            if dlat <= (radius_km / 111.0) and dlng <= (radius_km / (111.0 * 0.7)):
                filtered.append(inc)
        return filtered[:limit]

    return incidents[:limit]

@router.post("", response_model=IncidentOut, status_code=status.HTTP_201_CREATED)
def submit_incident(
    incident_in: IncidentCreate,
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    db_incident = Incident(
        reported_by=user.id if user else None,
        incident_type=incident_in.incident_type,
        description=incident_in.description,
        latitude=incident_in.latitude,
        longitude=incident_in.longitude,
        location_name=incident_in.location_name or f"Lat: {incident_in.latitude:.4f}, Lng: {incident_in.longitude:.4f}",
        incident_time=incident_in.incident_time or datetime.now(),
        severity=incident_in.severity.upper(),
        status=IncidentStatus.PENDING.value
    )
    db.add(db_incident)
    db.commit()
    db.refresh(db_incident)
    return db_incident

@router.get("/{incident_id}", response_model=IncidentOut)
def get_incident_by_id(incident_id: int, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident not found.")
    return incident
