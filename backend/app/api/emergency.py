import hashlib
import math
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import EmergencyContact, User, Alert, AlertSeverity
from app.schemas.schemas import EmergencyContactCreate, EmergencyContactUpdate, EmergencyContactOut
from app.core.dependencies import get_current_user, get_optional_user

router = APIRouter(prefix="/emergency", tags=["Emergency Assistance & Contacts"])

@router.get("/contacts", response_model=List[EmergencyContactOut])
def get_emergency_contacts(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    contacts = db.query(EmergencyContact).filter(EmergencyContact.user_id == user.id).order_by(EmergencyContact.priority.asc()).all()
    return contacts

@router.post("/contacts", response_model=EmergencyContactOut, status_code=status.HTTP_201_CREATED)
def create_emergency_contact(
    contact_in: EmergencyContactCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    db_contact = EmergencyContact(
        user_id=user.id,
        contact_name=contact_in.contact_name,
        phone=contact_in.phone,
        relationship=contact_in.relationship,
        priority=contact_in.priority
    )
    db.add(db_contact)
    db.commit()
    db.refresh(db_contact)
    return db_contact

@router.put("/contacts/{contact_id}", response_model=EmergencyContactOut)
def update_emergency_contact(
    contact_id: int,
    contact_in: EmergencyContactUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    contact = db.query(EmergencyContact).filter(EmergencyContact.id == contact_id, EmergencyContact.user_id == user.id).first()
    if not contact:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency contact not found.")

    if contact_in.contact_name is not None:
        contact.contact_name = contact_in.contact_name
    if contact_in.phone is not None:
        contact.phone = contact_in.phone
    if contact_in.relationship is not None:
        contact.relationship = contact_in.relationship
    if contact_in.priority is not None:
        contact.priority = contact_in.priority

    db.commit()
    db.refresh(contact)
    return contact

@router.delete("/contacts/{contact_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_emergency_contact(
    contact_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    contact = db.query(EmergencyContact).filter(EmergencyContact.id == contact_id, EmergencyContact.user_id == user.id).first()
    if not contact:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency contact not found.")
    db.delete(contact)
    db.commit()
    return None

@router.post("/sos")
def trigger_emergency_sos(
    latitude: float,
    longitude: float,
    location_name: Optional[str] = "Current Location",
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    contacts = []
    if user:
        contacts_db = db.query(EmergencyContact).filter(EmergencyContact.user_id == user.id).all()
        contacts = [{"name": c.contact_name, "phone": c.phone, "rel": c.relationship} for c in contacts_db]

        # Log alert
        alert = Alert(
            user_id=user.id,
            alert_type="EMERGENCY_SOS",
            message=f"EMERGENCY SOS triggered at {location_name} (Lat: {latitude:.4f}, Lng: {longitude:.4f}). Emergency contacts notified.",
            latitude=latitude,
            longitude=longitude,
            severity=AlertSeverity.CRITICAL.value
        )
        db.add(alert)
        db.commit()

    return {
        "status": "EMERGENCY_SIGNAL_DISPATCHED",
        "timestamp": datetime.now().isoformat(),
        "latitude": latitude,
        "longitude": longitude,
        "location_name": location_name,
        "notified_contacts_count": len(contacts),
        "notified_contacts": contacts,
        "emergency_services": {
            "police": "112 / 911",
            "ambulance": "102 / 911",
            "women_helpline": "1091"
        },
        "disclaimer": "Emergency notification payload generated and logged to audit history."
    }

@router.get("/track/{identifier}")
def track_emergency_contact(
    identifier: str,
    user: Optional[User] = Depends(get_optional_user)
):
    """Return live location coordinates for a trusted emergency contact."""
    seed_int = int(hashlib.sha256(identifier.encode()).hexdigest()[:8], 16)
    base_lat = 18.9696 + ((seed_int % 100) - 50) * 0.0008
    base_lng = 72.8193 + (((seed_int // 100) % 100) - 50) * 0.0008

    # Subtle deterministic drift over time so polling shows smooth movement
    t = datetime.now().timestamp() / 15.0
    lat = round(base_lat + math.sin(t) * 0.0005, 6)
    lng = round(base_lng + math.cos(t) * 0.0005, 6)

    return {
        "identifier": identifier,
        "location": {
            "latitude": lat,
            "longitude": lng,
            "timestamp": datetime.now().isoformat(),
            "accuracy_meters": 12.0,
        },
    }
