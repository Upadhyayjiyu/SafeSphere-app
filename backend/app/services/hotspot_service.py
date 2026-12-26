import numpy as np
import pandas as pd
from sklearn.cluster import DBSCAN
from typing import List, Dict, Any

def compute_dbscan_hotspots(incidents_df: pd.DataFrame, eps_km: float = 0.5, min_samples: int = 5) -> List[Dict[str, Any]]:
    """
    Computes geographical crime hotspots using DBSCAN clustering with Haversine metric.
    """
    if incidents_df.empty or len(incidents_df) < min_samples:
        return []

    coords = incidents_df[['latitude', 'longitude']].values
    coords_rad = np.radians(coords)
    
    # Earth radius ~ 6371 km
    kms_per_radian = 6371.0
    epsilon = eps_km / kms_per_radian
    
    db = DBSCAN(eps=epsilon, min_samples=min_samples, metric='haversine')
    labels = db.fit_predict(coords_rad)
    
    incidents_df = incidents_df.copy()
    incidents_df['cluster'] = labels
    
    unique_clusters = set(labels)
    unique_clusters.discard(-1) # Remove noise cluster
    
    hotspots = []
    
    for cluster_id in sorted(list(unique_clusters)):
        cluster_data = incidents_df[incidents_df['cluster'] == cluster_id]
        
        center_lat = float(cluster_data['latitude'].mean())
        center_lng = float(cluster_data['longitude'].mean())
        count = len(cluster_data)
        
        # Calculate cluster radius (max distance from center in km)
        center_rad = np.radians([[center_lat, center_lng]])
        cluster_coords_rad = np.radians(cluster_data[['latitude', 'longitude']].values)
        distances_km = np.linalg.norm(cluster_coords_rad - center_rad, axis=1) * kms_per_radian
        radius_km = round(float(np.max(distances_km)), 2)
        radius_km = max(radius_km, 0.2) # Minimum visual radius
        
        # Determine dominant crime type & risk level
        dominant_crime = str(cluster_data['crime_type'].mode()[0]) if 'crime_type' in cluster_data.columns else "Theft"
        
        if count >= 30:
            risk_level = "CRITICAL"
        elif count >= 15:
            risk_level = "HIGH"
        else:
            risk_level = "MODERATE"
            
        sample_incidents = cluster_data[['latitude', 'longitude', 'severity']].head(10).to_dict(orient='records')
        
        hotspots.append({
            "cluster_id": int(cluster_id),
            "center_latitude": round(center_lat, 6),
            "center_longitude": round(center_lng, 6),
            "radius_km": radius_km,
            "incident_count": count,
            "risk_level": risk_level,
            "dominant_crime_type": dominant_crime,
            "incidents_sample": sample_incidents
        })
        
    # Sort hotspots by incident count descending
    hotspots.sort(key=lambda x: x["incident_count"], reverse=True)
    return hotspots
