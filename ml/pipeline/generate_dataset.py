import os
import random
from datetime import datetime, timedelta
import pandas as pd
import numpy as np

# Coordinates for major reference city clusters (e.g. New York, London, Delhi, San Francisco)
CITY_CENTERS = [
    {"city": "New York", "lat": 40.7128, "lng": -74.0060},
    {"city": "London", "lat": 51.5074, "lng": -0.1278},
    {"city": "Delhi", "lat": 28.6139, "lng": 77.2090},
    {"city": "San Francisco", "lat": 37.7749, "lng": -122.4194}
]

CRIME_TYPES = [
    {"type": "Theft / Pickpocketing", "base_severity": "LOW", "weight": 0.35},
    {"type": "Vehicle Break-in", "base_severity": "MEDIUM", "weight": 0.25},
    {"type": "Harassment / Stalking", "base_severity": "HIGH", "weight": 0.20},
    {"type": "Assault / Physical Violence", "base_severity": "CRITICAL", "weight": 0.12},
    {"type": "Robbery / Mugging", "base_severity": "HIGH", "weight": 0.08}
]

def generate_crime_dataset(num_records=5000, output_path="ml/data/crime_records.csv"):
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    random.seed(42)
    np.random.seed(42)
    
    records = []
    start_date = datetime.now() - timedelta(days=365)
    
    for i in range(num_records):
        city_info = random.choice(CITY_CENTERS)
        base_lat = city_info["lat"]
        base_lng = city_info["lng"]
        
        # 70% of crimes fall into concentrated "hotspot" clusters
        if random.random() < 0.70:
            cluster_id = random.randint(1, 8)
            cluster_offset_lat = np.sin(cluster_id) * 0.03
            cluster_offset_lng = np.cos(cluster_id) * 0.03
            lat = base_lat + cluster_offset_lat + np.random.normal(0, 0.005)
            lng = base_lng + cluster_offset_lng + np.random.normal(0, 0.005)
        else:
            lat = base_lat + np.random.uniform(-0.08, 0.08)
            lng = base_lng + np.random.uniform(-0.08, 0.08)
            
        # Select crime type based on weights
        crime_choice = random.choices(
            CRIME_TYPES,
            weights=[c["weight"] for c in CRIME_TYPES]
        )[0]
        
        # Generate date & time with night skew for high severity
        days_offset = random.randint(0, 365)
        record_date = start_date + timedelta(days=days_offset)
        
        # Night hours (20:00 - 04:00) have higher frequency for assault/robbery
        if crime_choice["base_severity"] in ["HIGH", "CRITICAL"] and random.random() < 0.65:
            hour = random.choice([20, 21, 22, 23, 0, 1, 2, 3, 4])
        else:
            hour = random.randint(0, 23)
            
        minute = random.randint(0, 59)
        second = random.randint(0, 59)
        
        full_datetime = datetime(
            record_date.year, record_date.month, record_date.day,
            hour, minute, second
        )
        
        records.append({
            "id": i + 1,
            "crime_type": crime_choice["type"],
            "latitude": round(lat, 6),
            "longitude": round(lng, 6),
            "crime_date": record_date.strftime("%Y-%m-%d"),
            "crime_time": f"{hour:02d}:{minute:02d}:{second:02d}",
            "datetime": full_datetime.strftime("%Y-%m-%d %H:%M:%S"),
            "severity": crime_choice["base_severity"],
            "city": city_info["city"],
            "source": "HISTORICAL_POLICE_DATA"
        })
        
    df = pd.DataFrame(records)
    df.to_csv(output_path, index=False)
    print(f"Dataset generated with {len(df)} records at {output_path}")
    return df

if __name__ == "__main__":
    generate_crime_dataset()
