import numpy as np
import pandas as pd
from sklearn.neighbors import BallTree

# Severity Weights for Target Calculation
SEVERITY_WEIGHTS = {
    "LOW": 1.0,
    "MEDIUM": 2.0,
    "HIGH": 3.5,
    "CRITICAL": 5.0
}

def haversine_distance_matrix(coords):
    """
    coords: numpy array of shape (N, 2) in radians [lat_rad, lng_rad]
    returns BallTree in radians
    """
    return BallTree(coords, metric='haversine')

def engineer_features(df):
    """
    Extracts spatial-temporal features from raw crime dataset.
    """
    df = df.copy()
    
    # Parse Datetime
    if 'datetime' in df.columns:
        df['datetime_dt'] = pd.to_datetime(df['datetime'])
    else:
        df['datetime_dt'] = pd.to_datetime(df['crime_date'] + ' ' + df['crime_time'])
        
    df['hour'] = df['datetime_dt'].dt.hour
    df['day_of_week'] = df['datetime_dt'].dt.dayofweek
    df['month'] = df['datetime_dt'].dt.month
    df['is_weekend'] = df['day_of_week'].apply(lambda x: 1 if x >= 5 else 0)
    df['is_night'] = df['hour'].apply(lambda x: 1 if (x >= 20 or x < 6) else 0)
    
    # Map Severity Numeric Score
    df['severity_num'] = df['severity'].map(SEVERITY_WEIGHTS).fillna(2.0)
    
    # Spatial Radius Density Calculation using BallTree
    coords_rad = np.radians(df[['latitude', 'longitude']].values)
    tree = BallTree(coords_rad, metric='haversine')
    
    # Earth radius ~ 6371 km
    r_500m = 0.5 / 6371.0
    r_1km = 1.0 / 6371.0
    
    counts_500m = tree.query_radius(coords_rad, r=r_500m, count_only=True)
    counts_1km = tree.query_radius(coords_rad, r=r_1km, count_only=True)
    
    df['crime_density_500m'] = counts_500m
    df['crime_density_1km'] = counts_1km
    
    # Calculate Synthetic Ground-Truth Risk Score (0 - 100) based on domain logic
    # Risk = BaseDensityRisk + TimeRisk + SeverityRisk
    density_norm = np.clip(df['crime_density_500m'] / 25.0, 0, 1.0) * 45.0
    time_risk = df['is_night'] * 20.0 + (df['hour'].isin([22, 23, 0, 1, 2, 3])) * 10.0
    severity_risk = (df['severity_num'] / 5.0) * 25.0
    
    raw_risk = density_norm + time_risk + severity_risk + np.random.normal(0, 3, len(df))
    df['target_risk_score'] = np.clip(raw_risk, 0.0, 100.0)
    
    # Define Target Risk Levels
    def get_level(score):
        if score <= 25.0:
            return "LOW"
        elif score <= 50.0:
            return "MODERATE"
        elif score <= 75.0:
            return "HIGH"
        else:
            return "CRITICAL"
            
    df['target_risk_level'] = df['target_risk_score'].apply(get_level)
    
    return df

FEATURE_COLUMNS = [
    'latitude', 'longitude', 'hour', 'day_of_week', 'month',
    'is_weekend', 'is_night', 'crime_density_500m', 'crime_density_1km', 'severity_num'
]
