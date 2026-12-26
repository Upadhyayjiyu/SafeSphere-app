from datetime import datetime
import enum
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, Date, Time, Text, Enum, ForeignKey, JSON
)
from sqlalchemy.orm import relationship as orm_relationship, declarative_base
from app.database.session import Base

class UserRole(str, enum.Enum):
    USER = "USER"
    ADMIN = "ADMIN"

class IncidentSeverity(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class IncidentStatus(str, enum.Enum):
    PENDING = "PENDING"
    VERIFIED = "VERIFIED"
    REJECTED = "REJECTED"

class RiskLevel(str, enum.Enum):
    LOW = "LOW"
    MODERATE = "MODERATE"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class AlertSeverity(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

# 1. Users Table
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), default=UserRole.USER.value, index=True, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    emergency_contacts = orm_relationship("EmergencyContact", back_populates="user", cascade="all, delete-orphan")
    incidents = orm_relationship("Incident", foreign_keys="Incident.reported_by", back_populates="reporter")
    risk_predictions = orm_relationship("RiskPrediction", back_populates="user")
    alerts = orm_relationship("Alert", back_populates="user", cascade="all, delete-orphan")
    routes = orm_relationship("Route", back_populates="user")

# 2. Emergency Contacts Table
class EmergencyContact(Base):
    __tablename__ = "emergency_contacts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    contact_name = Column(String(100), nullable=False)
    phone = Column(String(20), nullable=False)
    relationship = Column(String(50), nullable=False)
    priority = Column(Integer, default=1)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = orm_relationship("User", back_populates="emergency_contacts")

# 3. Incidents Table
class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    reported_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), index=True, nullable=True)
    incident_type = Column(String(50), index=True, nullable=False) # e.g. Theft, Harassment, Assault
    description = Column(Text, nullable=True)
    latitude = Column(Float, index=True, nullable=False)
    longitude = Column(Float, index=True, nullable=False)
    location_name = Column(String(255), nullable=True)
    incident_time = Column(DateTime, nullable=False, default=datetime.utcnow)
    severity = Column(String(20), default=IncidentSeverity.MEDIUM.value, nullable=False)
    status = Column(String(20), default=IncidentStatus.PENDING.value, index=True, nullable=False)
    moderated_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    moderation_note = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    reporter = orm_relationship("User", foreign_keys=[reported_by], back_populates="incidents")
    moderator = orm_relationship("User", foreign_keys=[moderated_by])

# 4. Crime Records Table (Historical Baseline Data)
class CrimeRecord(Base):
    __tablename__ = "crime_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    crime_type = Column(String(50), index=True, nullable=False)
    latitude = Column(Float, index=True, nullable=False)
    longitude = Column(Float, index=True, nullable=False)
    crime_date = Column(Date, index=True, nullable=False)
    crime_time = Column(Time, nullable=False)
    severity = Column(String(20), default=IncidentSeverity.MEDIUM.value, nullable=False)
    source = Column(String(100), default="HISTORICAL_POLICE_DATA")

# 5. Risk Predictions Table
class RiskPrediction(Base):
    __tablename__ = "risk_predictions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), index=True, nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    predicted_time = Column(DateTime, default=datetime.utcnow, nullable=False)
    risk_score = Column(Float, nullable=False) # 0 to 100
    risk_level = Column(String(20), nullable=False)
    model_version = Column(String(50), nullable=False)
    explanation_json = Column(JSON, nullable=False) # XAI contribution breakdown
    created_at = Column(DateTime, default=datetime.utcnow)

    user = orm_relationship("User", back_populates="risk_predictions")

# 6. Location Alerts Table
class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    alert_type = Column(String(50), nullable=False)
    message = Column(Text, nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    severity = Column(String(20), default=AlertSeverity.MEDIUM.value, nullable=False)
    is_read = Column(Boolean, default=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = orm_relationship("User", back_populates="alerts")

# 7. Safety Routes Table
class Route(Base):
    __tablename__ = "routes"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), index=True, nullable=True)
    origin_name = Column(String(255), nullable=False)
    destination_name = Column(String(255), nullable=False)
    origin_lat = Column(Float, nullable=False)
    origin_lng = Column(Float, nullable=False)
    dest_lat = Column(Float, nullable=False)
    dest_lng = Column(Float, nullable=False)
    distance_km = Column(Float, nullable=False)
    duration_min = Column(Float, nullable=False)
    safety_score = Column(Float, nullable=False)
    risk_level = Column(String(20), nullable=False)
    route_details_json = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = orm_relationship("User", back_populates="routes")

# 8. Audit Logs Table
class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    admin_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), index=True, nullable=True)
    action = Column(String(100), nullable=False) # e.g. VERIFY_INCIDENT, REJECT_INCIDENT, UPDATE_USER
    target_type = Column(String(50), nullable=True)
    target_id = Column(Integer, nullable=True)
    details = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
