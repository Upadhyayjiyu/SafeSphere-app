"""
SafeSphere – Synthetic Crime Dataset Generator
Generates a realistic dataset of crime incidents with location, time and risk features.
"""
import numpy as np
import pandas as pd
import random

random.seed(42)
np.random.seed(42)

# Define "hot zones" (high crime) and "safe zones" (low crime) around a city center
HOT_ZONES = [
    (28.6359, 77.2247),  # Old Delhi / Chandni Chowk area
    (28.6542, 77.2373),  # Lal Qila surroundings
    (28.6280, 77.2090),  # Paharganj
    (28.5706, 77.3200),  # Gazipur
    (28.6448, 77.1561),  # Peeragarhi
]

SAFE_ZONES = [
    (28.5355, 77.3910),  # Noida sector 18
    (28.4595, 77.0266),  # Dwarka
    (28.6139, 77.2090),  # Connaught Place (busy/patrolled)
    (28.5535, 77.2588),  # Lajpat Nagar
    (28.4744, 77.0848),  # Janakpuri
]

def sample_near(center, radius=0.02):
    lat = center[0] + random.uniform(-radius, radius)
    lon = center[1] + random.uniform(-radius, radius)
    return lat, lon

records = []

for _ in range(3000):
    zone_type = "hot" if random.random() < 0.5 else "safe"
    zone = random.choice(HOT_ZONES if zone_type == "hot" else SAFE_ZONES)
    lat, lon = sample_near(zone)

    hour = random.randint(0, 23)
    day_of_week = random.randint(0, 6)   # 0=Mon, 6=Sun
    month = random.randint(1, 12)

    is_night = 1 if (hour >= 20 or hour <= 5) else 0
    is_weekend = 1 if day_of_week >= 5 else 0

    crime_types = ["theft", "assault", "harassment", "robbery", "eve_teasing"]
    crime_type = random.choice(crime_types) if zone_type == "hot" else "none"

    # Base risk: hot zones 0.55–0.99, safe zones 0.05–0.45
    if zone_type == "hot":
        risk = random.uniform(0.55, 0.99)
        # night amplifies risk
        risk = min(1.0, risk + is_night * 0.08 + is_weekend * 0.03)
        label = 1
    else:
        risk = random.uniform(0.05, 0.45)
        risk = min(0.49, risk + is_night * 0.05)
        label = 0 if risk < 0.4 else 1

    records.append({
        "latitude": round(lat, 6),
        "longitude": round(lon, 6),
        "hour": hour,
        "day_of_week": day_of_week,
        "month": month,
        "is_night": is_night,
        "is_weekend": is_weekend,
        "crime_type": crime_type,
        "risk_score": round(risk, 3),
        "high_risk": label,
    })

df = pd.DataFrame(records)
df.to_csv("crime_data.csv", index=False)
print(f"✅  Generated {len(df)} records → crime_data.csv")
print(df.head())
print(df["high_risk"].value_counts())
