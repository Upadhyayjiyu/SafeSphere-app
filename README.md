# SafeSphere 🛡️ — AI-Powered Personal Safety & Risk Prediction Mobile Application

SafeSphere is a mobile-first personal safety platform built with **React Native (Expo SDK 55)** and powered by a **Python FastAPI + scikit-learn ML backend**.

The app helps users make safer travel and mobility decisions by analyzing real-time GPS locations, historical crime density, time-of-day risk patterns, and incident reports to deliver:
- **Real-Time Safety Scores (0–100)** with color-coded risk levels.
- **Explainable AI (XAI)** attributing why a prediction was made.
- **Dynamic Safe Route Alternatives** balancing travel time against verified safety.
- **Interactive Safety Map** featuring DBSCAN crime hotspot clustering, incident filters, and verified 24/7 safe havens.
- **1-Tap Emergency SOS** with a 5-second confirmation countdown, haptic vibration, user-initiated direct dialing, and SMS location sharing.
- **Emergency Contacts Network** with priority dispatch ordering.
- **Community Incident Reporting** with automated GPS tagging and PENDING moderation.
- **Privacy & Security Controls** with on-device location history clearing and account erasure.

---

## 📱 Mobile Screen Architecture

SafeSphere features a mobile-first navigation structure optimized for **Android & iOS**:

### 1. Bottom Navigation Tabs
```text
┌────────────────────────────────────────────────────────┐
│                     SafeSphere                     │
├────────────────────────────────────────────────────────┤
│                                                        │
│                  MOBILE SCREEN CONTENT                 │
│                                                        │
├────────────────────────────────────────────────────────┤
│   Home   │   Map   │   Route   │   Alerts   │ Profile  │
└────────────────────────────────────────────────────────┘
```

1. **Home (`HomeScreen.js`)**: Dynamic time greeting, current location badge, Safety Score gauge (e.g. 78/100, LOW RISK), Explainable AI summary, `[ Check Current Risk ]`, `[ Plan Safe Route ]`, prominent `🚨 EMERGENCY SOS` banner, demo location switcher, recent alerts, and nearby incidents.
2. **Safety Map (`HomeMapScreen.js`)**: Full-screen `MapView` with GPS positioning, DBSCAN crime hotspots (rendered with interactive radius circles and cluster pins), crime type and severity filter chips, safe haven markers (police stations, hospitals, 24/7 spots), and floating quick-action controls.
3. **Route Planner (`SafeRouteScreen.js`)**: Multi-route alternatives comparison (e.g. Route 1 Safest Perimeter vs Route 2 Direct Main Street), highlighting the optimal safety/time trade-off, color-coded polylines, and turn-by-turn simulation with hazard vibration.
4. **Alerts (`AlertsScreen.js`)**: In-app safety notices with severity filtering (ALL, UNREAD, HIGH), mark-as-read toggles, and pull-to-refresh.
5. **Profile (`ProfileScreen.js`)**: User details, safety statistics, quick links to safety tools, notification preferences, and sign out.

### 2. Authentication & Onboarding Screens
- **Splash Screen (`SplashScreen.js`)**: Animated branding, version badge, and automatic session restoration from `AsyncStorage`.
- **Onboarding (`OnboardingScreen.js`)**: 3-slide visual walkthrough introducing AI Risk Scoring, Smart Safe Routing, and Emergency Circle.
- **Login (`LoginScreen.js`)**: JWT authentication, validation, "Continue in Demo Mode" button, and password toggle.
- **Register (`RegisterScreen.js`)**: Account creation with automatic session login.
- **Forgot Password (`ForgotPasswordScreen.js`)**: Secure password recovery request flow.

### 3. Dedicated Functional Screens
- **Risk Analysis (`RiskAnalysisScreen.js`)**: In-depth Explainable AI (XAI) feature attribution breakdown and 24-hour temporal risk curve (6 AM, 12 PM, 6 PM, 12 AM).
- **Emergency SOS (`SOSScreen.js`)**: 5-second countdown with haptic vibration, cancel button, user-initiated direct phone calling and SMS dispatch.
- **Emergency Contacts (`ContactsScreen.js`)**: Contact CRUD with phone validation and priority dispatch ordering.
- **Incident Reporting (`IncidentReportScreen.js`)**: Submission form with auto GPS coordinates and initial `PENDING` status.
- **Personal Risk History (`RiskHistoryScreen.js`)**: Timeline of evaluated locations, average safety score, and alerts count.
- **Privacy & Controls (`PrivacySettingsScreen.js`)**: Precise GPS toggles, danger zone geofencing, clear stored location history, and account deletion.

---

## 🧠 Machine Learning & Explainable AI Pipeline

The risk prediction engine uses **scikit-learn** and **spatial BallTree algorithms**:

```text
Historical Crime & Incident Data
             ↓
Data Preprocessing & Feature Engineering
  (lat, lon, hour, day_of_week, month, is_weekend, is_night, density_500m, density_1km, severity)
             ↓
Gradient Boosting / Random Forest Model
             ↓
Model Evaluation & Explainable AI (XAI) Attribution
             ↓
FastAPI Backend (/api/v1/risk/predict)
             ↓
React Native Mobile Application
```

- **Output**: Safety Score (0–100), Risk Level (`LOW`, `MODERATE`, `HIGH`, `CRITICAL`), and human-readable feature impact weights (e.g. Daylight Operating Hours `-26%`, Transit Node Proximity `+16%`).
- **Crime Hotspot Detection**: Spatial clustering via **DBSCAN** (`eps_km=0.5`, `min_samples=4`) grouping high-density crime incidents.
- **Ethical Disclaimer**: Predictions are statistical estimates based on historical data. SafeSphere clearly communicates that it does not guarantee absolute safety or predict crimes with certainty.

---

## 🗂️ Project Directory Structure

```text
SafeSphere/
│
├── mobile-app/                     # React Native (Expo SDK 55) Mobile App
│   ├── App.js                      # Root Navigator: AuthStack + 5-Tab MainStack
│   ├── app.json                    # Expo project configuration (Android/iOS)
│   ├── package.json                # React Native dependencies
│   └── src/
│       ├── constants.js            # Unified API routes & preset demo locations
│       ├── context/
│       │   └── AuthContext.js      # JWT authentication with AsyncStorage & Demo Mode
│       └── screens/
│           ├── SplashScreen.js
│           ├── OnboardingScreen.js
│           ├── LoginScreen.js
│           ├── RegisterScreen.js
│           ├── ForgotPasswordScreen.js
│           ├── HomeScreen.js
│           ├── HomeMapScreen.js
│           ├── SafeRouteScreen.js
│           ├── AlertsScreen.js
│           ├── ProfileScreen.js
│           ├── RiskAnalysisScreen.js
│           ├── SOSScreen.js
│           ├── ContactsScreen.js
│           ├── IncidentReportScreen.js
│           ├── RiskHistoryScreen.js
│           └── PrivacySettingsScreen.js
│
├── backend/                        # Python FastAPI REST API Backend
│   ├── requirements.txt            # Python dependencies
│   └── app/
│       ├── main.py                 # FastAPI application with lifespan DB init
│       ├── core/                   # Security, JWT tokens, configurations
│       ├── database/               # SQLAlchemy engine & session
│       ├── models/                 # ORM models (users, contacts, incidents, routes, alerts)
│       ├── schemas/                # Pydantic schemas & response models
│       ├── services/               # ML inference, route scoring, DBSCAN clustering
│       └── api/                    # Routers: auth, risk, incidents, hotspots, routes, emergency
│
├── ml/                             # ML Pipeline & Trained Models
│   ├── data/crime_records.csv      # Historical crime dataset
│   ├── models/best_model.joblib    # Trained Gradient Boosting model
│   ├── models/feature_scaler.joblib# Feature scaler
│   └── models/model_metadata.json  # Feature importance & evaluation metrics
│
├── tests/                          # Test Suite
│   ├── backend/test_api.py         # 10 API integration tests
│   ├── frontend/test_mobile_structure.py # Mobile screens & navigation tests
│   └── ml/test_model.py            # ML model artifact & inference tests
│
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Run the Python FastAPI Backend

```bash
# 1. Navigate to backend
cd backend

# 2. Run backend with Python 3.10
python3 -m uvicorn app.main:app --reload --port 8000
```

The API documentation is interactively accessible at `http://localhost:8000/api/v1/docs`.

Default test accounts automatically seeded:
- **Admin**: `admin@safesphere.org` / `admin123`
- **Demo User**: `user@safesphere.org` / `user123`

---

### 2. Run the SafeSphere Mobile App (Expo)

```bash
# 1. Navigate to mobile-app
cd mobile-app

# 2. Start Expo Development Server
npm start
```

From the Expo CLI:
- Press `a` to open on an **Android Emulator / Device**
- Press `i` to open on an **iOS Simulator**
- Press `w` to preview in browser
- Or scan the terminal QR code using the **Expo Go** mobile app on your physical smartphone.

---

## ⚡ Instant Demo Mode

SafeSphere includes a zero-friction **Demo Mode** for presentation and offline evaluation:
1. On the Login Screen, tap **"Continue in Demo Mode"**.
2. The app immediately signs you in as demo user *Sarah Jenkins* with preloaded emergency contacts, sample alerts, and active safety scores.
3. On the Home Screen, tap **"Demo Switch"** to toggle through preset locations (e.g. *Mumbai Central*, *Colaba Late Night*, *Bandra West*, *Dharavi Junction*), observing real-time risk score changes and Explainable AI factor updates.
4. On the Safe Route screen, tap **"Simulate"** to observe animated turn-by-turn navigation with danger hazard vibration.

---

## 🧪 Running Automated Tests

Run the full test suite (backend API tests, mobile screen structure tests, ML model inference tests):

```bash
PYTHONPATH=backend python3 -m pytest tests/
```

All 15 automated test cases validate clean execution across the entire platform.
