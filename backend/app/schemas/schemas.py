from datetime import datetime, date, time
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, EmailStr, Field

# --- AUTH SCHEMAS ---
class UserCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: Optional[str] = "USER"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class TokenData(BaseModel):
    sub: Optional[str] = None
    role: Optional[str] = None

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

# --- EMERGENCY CONTACT SCHEMAS ---
class EmergencyContactCreate(BaseModel):
    contact_name: str = Field(..., min_length=2, max_length=100)
    phone: str = Field(..., min_length=7, max_length=20)
    relationship: str = Field(..., min_length=2, max_length=50)
    priority: int = 1

class EmergencyContactUpdate(BaseModel):
    contact_name: Optional[str] = None
    phone: Optional[str] = None
    relationship: Optional[str] = None
    priority: Optional[int] = None

class EmergencyContactOut(BaseModel):
    id: int
    user_id: int
    contact_name: str
    phone: str
    relationship: str
    priority: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- INCIDENT SCHEMAS ---
class IncidentCreate(BaseModel):
    incident_type: str = Field(..., example="Theft")
    description: Optional[str] = None
    latitude: float
    longitude: float
    location_name: Optional[str] = None
    incident_time: Optional[datetime] = None
    severity: str = "MEDIUM" # LOW, MEDIUM, HIGH, CRITICAL

class IncidentModeration(BaseModel):
    status: str # VERIFIED or REJECTED
    severity: Optional[str] = None
    moderation_note: Optional[str] = None

class IncidentOut(BaseModel):
    id: int
    reported_by: Optional[int]
    incident_type: str
    description: Optional[str]
    latitude: float
    longitude: float
    location_name: Optional[str]
    incident_time: datetime
    severity: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- RISK PREDICTION SCHEMAS ---
class RiskPredictionRequest(BaseModel):
    latitude: float
    longitude: float
    time: Optional[datetime] = None

class ExplanationItem(BaseModel):
    factor: str
    impact: str # "+" (increases risk) or "-" (decreases risk)
    weight_pct: float
    description: str

class RiskPredictionResponse(BaseModel):
    latitude: float
    longitude: float
    predicted_time: datetime
    risk_score: float # 0 to 100
    safety_score: float # 100 - risk_score
    risk_level: str # LOW, MODERATE, HIGH, CRITICAL
    model_version: str
    explanations: List[ExplanationItem]
    nearby_incident_count_500m: int
    nearby_incident_count_1km: int

class HourlyRiskPoint(BaseModel):
    hour: int
    formatted_time: str
    risk_score: float
    risk_level: str

class TimeSeriesRiskResponse(BaseModel):
    latitude: float
    longitude: float
    hourly_forecast: List[HourlyRiskPoint]

# --- DBSCAN HOTSPOT SCHEMAS ---
class HotspotCluster(BaseModel):
    cluster_id: int
    center_latitude: float
    center_longitude: float
    radius_km: float
    incident_count: int
    risk_level: str
    dominant_crime_type: str
    incidents_sample: List[Dict[str, Any]]

# --- ROUTE SCHEMAS ---
class RouteRequest(BaseModel):
    origin_name: str
    destination_name: str
    origin_lat: float
    origin_lng: float
    dest_lat: float
    dest_lng: float

class RouteWaypoint(BaseModel):
    lat: float
    lng: float

class RouteOption(BaseModel):
    route_id: str
    name: str
    distance_km: float
    duration_min: float
    safety_score: float
    risk_level: str
    waypoints: List[RouteWaypoint]
    hazard_zones_crossed: int
    is_recommended: bool
    summary: str

class RouteAnalysisResponse(BaseModel):
    origin_name: str
    destination_name: str
    routes: List[RouteOption]
    scoring_formula: str

# --- ALERT SCHEMAS ---
class AlertOut(BaseModel):
    id: int
    user_id: int
    alert_type: str
    message: str
    latitude: Optional[float]
    longitude: Optional[float]
    severity: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

# --- AUDIT LOG SCHEMAS ---
class AuditLogOut(BaseModel):
    id: int
    admin_id: Optional[int]
    action: str
    target_type: Optional[str]
    target_id: Optional[int]
    details: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

# --- ADMIN DASHBOARD STATS ---
class AdminDashboardStats(BaseModel):
    total_users: int
    total_incidents: int
    verified_incidents: int
    pending_incidents: int
    high_risk_clusters: int
    incidents_by_category: Dict[str, int]
    incidents_by_month: Dict[str, int]
    risk_distribution: Dict[str, int]
