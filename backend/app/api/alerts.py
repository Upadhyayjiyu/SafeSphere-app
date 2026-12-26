from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import Alert, User
from app.schemas.schemas import AlertOut
from app.core.dependencies import get_current_user, get_optional_user

router = APIRouter(prefix="/alerts", tags=["Location Safety Alerts"])

@router.get("", response_model=List[AlertOut])
def list_user_alerts(
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    if not user:
        alerts = db.query(Alert).order_by(Alert.created_at.desc()).limit(10).all()
    else:
        alerts = db.query(Alert).filter(Alert.user_id == user.id).order_by(Alert.created_at.desc()).all()
    return alerts

@router.patch("/{alert_id}/read", response_model=AlertOut)
def mark_alert_read(
    alert_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    alert = db.query(Alert).filter(Alert.id == alert_id, Alert.user_id == user.id).first()
    if not alert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alert not found.")
    alert.is_read = True
    db.commit()
    db.refresh(alert)
    return alert
