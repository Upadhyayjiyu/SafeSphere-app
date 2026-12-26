import os
import re
import pytest

MOBILE_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../mobile-app"))
SCREENS_DIR = os.path.join(MOBILE_ROOT, "src/screens")

REQUIRED_SCREENS = [
    # Auth
    "SplashScreen.js",
    "OnboardingScreen.js",
    "LoginScreen.js",
    "RegisterScreen.js",
    "ForgotPasswordScreen.js",
    # Main Tabs & Stack
    "HomeScreen.js",
    "HomeMapScreen.js",
    "SafeRouteScreen.js",
    "AlertsScreen.js",
    "ProfileScreen.js",
    "RiskAnalysisScreen.js",
    "SOSScreen.js",
    "ContactsScreen.js",
    "IncidentReportScreen.js",
    "RiskHistoryScreen.js",
    "PrivacySettingsScreen.js",
]

def test_all_mobile_screens_exist():
    for screen in REQUIRED_SCREENS:
        path = os.path.join(SCREENS_DIR, screen)
        assert os.path.exists(path), f"Screen file missing: {screen}"
        with open(path, "r", encoding="utf-8") as f:
            content = f.read()
            assert "export default" in content, f"Screen {screen} does not have a default export"

def test_navigation_configuration():
    app_js_path = os.path.join(MOBILE_ROOT, "App.js")
    assert os.path.exists(app_js_path), "App.js missing in mobile-app"
    with open(app_js_path, "r", encoding="utf-8") as f:
        content = f.read()

    # Check 5 Bottom Tabs
    assert 'name="Home"' in content
    assert 'name="Map"' in content
    assert 'name="Route"' in content
    assert 'name="Alerts"' in content
    assert 'name="Profile"' in content

    # Check Key Secondary Stack Screens
    assert 'name="RiskAnalysis"' in content
    assert 'name="SOS"' in content
    assert 'name="Contacts"' in content
    assert 'name="IncidentReport"' in content
    assert 'name="RiskHistory"' in content
    assert 'name="PrivacySettings"' in content

def test_constants_and_api_structure():
    constants_path = os.path.join(MOBILE_ROOT, "src/constants.js")
    assert os.path.exists(constants_path), "constants.js missing"
    with open(constants_path, "r", encoding="utf-8") as f:
        content = f.read()

    assert "import { Platform } from 'react-native';" in content
    assert "DEMO_LOCATIONS" in content
    assert "auth:" in content
    assert "risk:" in content
    assert "incidents:" in content
    assert "hotspots:" in content
    assert "routes:" in content
    assert "alerts:" in content
    assert "emergency:" in content
