import pytest
from fastapi.testclient import TestClient
from app.main import app, startup_db_init

# Trigger DB startup seed for test runner
startup_db_init()

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ONLINE"
    assert "SafeSphere" in data["service"]

def test_login_and_auth_flow():
    # Login as demo user
    login_res = client.post("/api/v1/auth/login", json={
        "email": "user@safesphere.org",
        "password": "user123"
    })
    assert login_res.status_code == 200
    token_data = login_res.json()
    assert "access_token" in token_data
    assert token_data["user"]["role"] == "USER"

    # Fetch user profile /me
    token = token_data["access_token"]
    me_res = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "user@safesphere.org"

def test_risk_predict_api():
    res = client.post("/api/v1/risk/predict", json={
        "latitude": 40.7128,
        "longitude": -74.0060
    })
    assert res.status_code == 200
    data = res.json()
    assert "risk_score" in data
    assert "safety_score" in data
    assert "explanations" in data
    assert len(data["explanations"]) > 0

def test_hotspots_api():
    res = client.get("/api/v1/hotspots?eps_km=0.5&min_samples=5")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    if len(data) > 0:
        assert "cluster_id" in data[0]
        assert "radius_km" in data[0]
        assert "dominant_crime_type" in data[0]

def test_routes_analyze_api():
    res = client.post("/api/v1/routes/analyze", json={
        "origin_name": "Times Square",
        "destination_name": "Central Park",
        "origin_lat": 40.7580,
        "origin_lng": -73.9855,
        "dest_lat": 40.7829,
        "dest_lng": -73.9654
    })
    assert res.status_code == 200
    data = res.json()
    assert len(data["routes"]) == 3
    has_rec = any(r["is_recommended"] for r in data["routes"])
    assert has_rec is True

def test_admin_flow():
    # Login as admin
    login_res = client.post("/api/v1/auth/login", json={
        "email": "admin@safesphere.org",
        "password": "admin123"
    })
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]

    # Access admin dashboard
    dash_res = client.get("/api/v1/admin/dashboard", headers={"Authorization": f"Bearer {token}"})
    assert dash_res.status_code == 200
    stats = dash_res.json()
    assert "total_users" in stats
    assert "incidents_by_category" in stats

def test_emergency_contacts_flow():
    # Login user
    login_res = client.post("/api/v1/auth/login", json={"email": "user@safesphere.org", "password": "user123"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Add contact
    create_res = client.post("/api/v1/emergency/contacts", headers=headers, json={
        "contact_name": "Test Contact",
        "phone": "+15559998888",
        "relationship": "Friend",
        "priority": 3
    })
    assert create_res.status_code == 201
    contact_data = create_res.json()
    contact_id = contact_data["id"]
    assert contact_data["contact_name"] == "Test Contact"

    # List contacts
    list_res = client.get("/api/v1/emergency/contacts", headers=headers)
    assert list_res.status_code == 200
    assert any(c["id"] == contact_id for c in list_res.json())

    # Delete contact
    del_res = client.delete(f"/api/v1/emergency/contacts/{contact_id}", headers=headers)
    assert del_res.status_code == 204

def test_incident_reporting_flow():
    login_res = client.post("/api/v1/auth/login", json={"email": "user@safesphere.org", "password": "user123"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Submit incident report
    post_res = client.post("/api/v1/incidents", headers=headers, json={
        "incident_type": "Theft",
        "description": "Suspicious purse snatching reported near market.",
        "latitude": 18.9696,
        "longitude": 72.8193,
        "severity": "MEDIUM"
    })
    assert post_res.status_code == 201
    inc_data = post_res.json()
    assert inc_data["status"] == "PENDING"
    inc_id = inc_data["id"]

    # Retrieve incident
    get_res = client.get(f"/api/v1/incidents/{inc_id}")
    assert get_res.status_code == 200
    assert get_res.json()["incident_type"] == "Theft"

def test_alerts_and_sos_flow():
    login_res = client.post("/api/v1/auth/login", json={"email": "user@safesphere.org", "password": "user123"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Trigger SOS
    sos_res = client.post("/api/v1/emergency/sos?latitude=18.9696&longitude=72.8193&location_name=Mumbai", headers=headers)
    assert sos_res.status_code == 200
    assert sos_res.json()["status"] == "EMERGENCY_SIGNAL_DISPATCHED"

    # Check alert logged
    alerts_res = client.get("/api/v1/alerts", headers=headers)
    assert alerts_res.status_code == 200
    alerts = alerts_res.json()
    assert len(alerts) > 0
    first_alert = alerts[0]

    # Mark alert as read
    read_res = client.patch(f"/api/v1/alerts/{first_alert['id']}/read", headers=headers)
    assert read_res.status_code == 200
    assert read_res.json()["is_read"] is True

def test_risk_time_series_api():
    res = client.get("/api/v1/risk/time-series?lat=18.9696&lng=72.8193")
    assert res.status_code == 200
    data = res.json()
    assert "hourly_forecast" in data
    assert len(data["hourly_forecast"]) == 24 # All 24 hours of day

def test_privacy_clear_history_forgot_password_and_track():
    login_res = client.post("/api/v1/auth/login", json={"email": "user@safesphere.org", "password": "user123"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Forgot password endpoint
    fp_res = client.post("/api/v1/auth/forgot-password", json={"email": "user@safesphere.org"})
    assert fp_res.status_code == 200
    assert fp_res.json()["status"] == "SENT"

    # Track emergency contact live location
    track_res = client.get("/api/v1/emergency/track/+15552345678", headers=headers)
    assert track_res.status_code == 200
    track_data = track_res.json()
    assert "location" in track_data
    assert "latitude" in track_data["location"]
    assert "longitude" in track_data["location"]

    # Clear user history
    clear_res = client.delete("/api/v1/privacy/history", headers=headers)
    assert clear_res.status_code == 200
    assert clear_res.json()["status"] == "CLEARED"



