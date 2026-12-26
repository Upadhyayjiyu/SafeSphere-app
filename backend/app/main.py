import os
import pandas as pd
from datetime import datetime, timedelta
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.database.session import engine, Base, SessionLocal
from app.models.models import User, UserRole, CrimeRecord, Incident, EmergencyContact, Alert, AlertSeverity
from app.core.security import get_password_hash

# Routers
from app.api.auth import router as auth_router
from app.api.risk import router as risk_router
from app.api.incidents import router as incidents_router
from app.api.hotspots import router as hotspots_router
from app.api.routes import router as routes_router
from app.api.alerts import router as alerts_router
from app.api.emergency import router as emergency_router
from app.api.privacy import router as privacy_router
from contextlib import asynccontextmanager
from app.api.admin import router as admin_router

def startup_db_init():
    print("🚀 Initializing Database Tables & Seed Data...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # 1. Seed Admin User
        admin_email = "admin@safesphere.org"
        admin_user = db.query(User).filter(User.email == admin_email).first()
        if not admin_user:
            admin_user = User(
                name="SafeSphere System Admin",
                email=admin_email,
                password_hash=get_password_hash("admin123"),
                role=UserRole.ADMIN.value
            )
            db.add(admin_user)
            db.commit()
            print("🔑 Default Admin created (email: admin@safesphere.org, pass: admin123)")

        # 2. Seed Demo User
        demo_email = "user@safesphere.org"
        demo_user = db.query(User).filter(User.email == demo_email).first()
        if not demo_user:
            demo_user = User(
                name="Sarah Jenkins (Demo User)",
                email=demo_email,
                password_hash=get_password_hash("user123"),
                role=UserRole.USER.value
            )
            db.add(demo_user)
            db.commit()
            db.refresh(demo_user)

            # Seed Emergency Contacts for Demo User
            contacts = [
                EmergencyContact(user_id=demo_user.id, contact_name="Mark Jenkins", phone="+1 (555) 234-5678", relationship="Spouse", priority=1),
                EmergencyContact(user_id=demo_user.id, contact_name="Elena Jenkins", phone="+1 (555) 876-5432", relationship="Sister", priority=2),
            ]
            db.add_all(contacts)

            # Seed Sample Alerts for Demo User
            alerts = [
                Alert(
                    user_id=demo_user.id,
                    alert_type="GEO_FENCE_WARNING",
                    message="Caution: Entering high historical crime density zone near Downtown Commercial Center.",
                    latitude=40.7128,
                    longitude=-74.0060,
                    severity=AlertSeverity.HIGH.value
                ),
                Alert(
                    user_id=demo_user.id,
                    alert_type="NIGHT_SAFETY_ADVISORY",
                    message="Advisory: Historical incident frequency increases significantly after 10:00 PM in this area.",
                    latitude=40.7128,
                    longitude=-74.0060,
                    severity=AlertSeverity.MEDIUM.value
                )
            ]
            db.add_all(alerts)
            db.commit()
            print("👤 Default Demo User created (email: user@safesphere.org, pass: user123)")

        # 3. Seed Historical Crime Records from CSV if available and table is empty
        crime_count = db.query(CrimeRecord).count()
        if crime_count == 0:
            csv_path = os.path.join(os.path.dirname(__file__), "../../../ml/data/crime_records.csv")
            if os.path.exists(csv_path):
                print(f"📥 Seeding Crime Records from {csv_path}...")
                df = pd.read_csv(csv_path)
                records = []
                for _, row in df.head(1500).iterrows():
                    rec = CrimeRecord(
                        crime_type=row.get("crime_type", "Theft"),
                        latitude=float(row.get("latitude", 40.7128)),
                        longitude=float(row.get("longitude", -74.0060)),
                        crime_date=datetime.strptime(str(row.get("date", "2024-01-01")), "%Y-%m-%d").date() if "date" in row else datetime.now().date(),
                        crime_time=datetime.strptime(str(row.get("time", "12:00:00")), "%H:%M:%S").time() if "time" in row else datetime.now().time(),
                        severity=row.get("severity", "MEDIUM"),
                        source="PUBLIC_DATASET"
                    )
                    records.append(rec)
                db.bulk_save_objects(records)
                db.commit()
                print(f"✅ Successfully seeded {len(records)} Crime Records into database.")
    except Exception as e:
        print(f"⚠️ Error during database initialization: {e}")
        db.rollback()
    finally:
        db.close()

@asynccontextmanager
async def lifespan(app: FastAPI):
    startup_db_init()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="SafeSphere — AI-Powered Personal Safety & Location Risk Prediction Platform REST API",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs",
    redoc_url=f"{settings.API_V1_STR}/redoc",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(risk_router, prefix=settings.API_V1_STR)
app.include_router(incidents_router, prefix=settings.API_V1_STR)
app.include_router(hotspots_router, prefix=settings.API_V1_STR)
app.include_router(routes_router, prefix=settings.API_V1_STR)
app.include_router(alerts_router, prefix=settings.API_V1_STR)
app.include_router(emergency_router, prefix=settings.API_V1_STR)
app.include_router(privacy_router, prefix=settings.API_V1_STR)
app.include_router(admin_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "ONLINE",
        "docs": f"{settings.API_V1_STR}/docs"
    }
