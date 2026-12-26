from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, EmergencyContact, Incident, RiskPrediction, Route, Alert
from app.core.dependencies import get_current_user

router = APIRouter(prefix="/privacy", tags=["User Privacy & Data Controls"])

@router.post("/export")
def export_user_data(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    contacts = db.query(EmergencyContact).filter(EmergencyContact.user_id == user.id).all()
    incidents = db.query(Incident).filter(Incident.reported_by == user.id).all()
    predictions = db.query(RiskPrediction).filter(RiskPrediction.user_id == user.id).all()
    routes = db.query(Route).filter(Route.user_id == user.id).all()
    alerts = db.query(Alert).filter(Alert.user_id == user.id).all()

    return {
        "user_profile": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "created_at": user.created_at.isoformat() if user.created_at else None
        },
        "emergency_contacts": [
            {"name": c.contact_name, "phone": c.phone, "relationship": c.relationship, "priority": c.priority}
            for c in contacts
        ],
        "incident_reports": [
            {"type": i.incident_type, "desc": i.description, "lat": i.latitude, "lng": i.longitude, "status": i.status, "date": i.created_at.isoformat()}
            for i in incidents
        ],
        "risk_prediction_history": [
            {"lat": p.latitude, "lng": p.longitude, "risk_score": p.risk_score, "risk_level": p.risk_level, "date": p.created_at.isoformat()}
            for p in predictions
        ],
        "route_planner_history": [
            {"origin": r.origin_name, "dest": r.destination_name, "safety_score": r.safety_score, "date": r.created_at.isoformat()}
            for r in routes
        ],
        "alerts_history": [
            {"type": a.alert_type, "message": a.message, "severity": a.severity, "date": a.created_at.isoformat()}
            for a in alerts
        ]
    }

@router.delete("/account", status_code=status.HTTP_200_OK)
def delete_user_account(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    # Anonymize user incident reports
    db.query(Incident).filter(Incident.reported_by == user.id).update({"reported_by": None})
    db.query(RiskPrediction).filter(RiskPrediction.user_id == user.id).update({"user_id": None})
    db.query(Route).filter(Route.user_id == user.id).update({"user_id": None})
    
    # Delete user profile, contacts, and alerts
    db.delete(user)
    db.commit()

    return {
        "message": "Account successfully deleted and user data anonymized.",
        "status": "DELETED"
    }

@router.delete("/history", status_code=status.HTTP_200_OK)
def clear_user_history(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    cleared_predictions = db.query(RiskPrediction).filter(RiskPrediction.user_id == user.id).delete()
    cleared_routes = db.query(Route).filter(Route.user_id == user.id).delete()
    db.commit()

    return {
        "message": "Location and route history cleared.",
        "cleared_predictions": cleared_predictions,
        "cleared_routes": cleared_routes,
        "status": "CLEARED"
    }
