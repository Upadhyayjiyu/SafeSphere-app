import numpy as np
import math
from datetime import datetime
from typing import List, Dict, Any
from app.services.ml_service import ml_service
from app.core.config import settings

def calculate_haversine_km(lat1, lng1, lat2, lng2):
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

def interpolate_waypoints(lat1, lng1, lat2, lng2, num_points=12, offset_ratio=0.0):
    """
    Interpolates coordinates between origin and destination with optional arc offset.
    """
    waypoints = []
    mid_lat = (lat1 + lat2) / 2.0
    mid_lng = (lng1 + lng2) / 2.0
    
    # Perp vector for arc offset
    dlat = lat2 - lat1
    dlng = lng2 - lng1
    perp_lat = -dlng * offset_ratio
    perp_lng = dlat * offset_ratio

    for i in range(num_points):
        t = i / (num_points - 1)
        # quadratic bezier arc
        arc = 4 * t * (1 - t)
        wpt_lat = (1 - t) * lat1 + t * lat2 + arc * perp_lat
        wpt_lng = (1 - t) * lng1 + t * lng2 + arc * perp_lng
        waypoints.append({"lat": round(wpt_lat, 6), "lng": round(wpt_lng, 6)})

    return waypoints

def analyze_safety_routes(
    origin_name: str,
    destination_name: str,
    origin_lat: float,
    origin_lng: float,
    dest_lat: float,
    dest_lng: float,
    incidents_df = None
) -> Dict[str, Any]:
    
    direct_dist = calculate_haversine_km(origin_lat, origin_lng, dest_lat, dest_lng)
    if direct_dist < 0.1:
        direct_dist = 0.5 # Minimum bounds
        
    base_speed_kmh = 35.0 # Average urban driving / transit speed
    direct_duration = (direct_dist / base_speed_kmh) * 60.0

    # Generate 3 realistic candidate route options
    route_configs = [
        {"id": "route_a", "name": "Route A (Direct Main Street)", "offset": 0.00, "detour_mult": 1.05},
        {"id": "route_b", "name": "Route B (Safest Perimeter Route)", "offset": 0.25, "detour_mult": 1.22},
        {"id": "route_c", "name": "Route C (Commercial Avenue)", "offset": -0.20, "detour_mult": 1.15}
    ]

    analyzed_routes = []
    now = datetime.now()

    for config in route_configs:
        waypoints = interpolate_waypoints(
            origin_lat, origin_lng, dest_lat, dest_lng,
            num_points=12, offset_ratio=config["offset"]
        )

        # Assess risk along each waypoint
        waypoint_risks = []
        hazards_count = 0

        for wpt in waypoints:
            pred = ml_service.predict_location_risk(wpt["lat"], wpt["lng"], now, incidents_df)
            wpt_risk = pred["risk_score"]
            waypoint_risks.append(wpt_risk)
            if wpt_risk > 65.0:
                hazards_count += 1

        avg_risk = float(np.mean(waypoint_risks))
        
        # Calculate raw safety score (0 - 100)
        safety_score = round(max(5.0, min(98.0, 100.0 - (avg_risk * 0.75) - (hazards_count * 5.0))), 1)

        if safety_score >= 80.0:
            risk_level = "LOW"
        elif safety_score >= 60.0:
            risk_level = "MODERATE"
        elif safety_score >= 40.0:
            risk_level = "HIGH"
        else:
            risk_level = "CRITICAL"

        distance_km = round(direct_dist * config["detour_mult"], 2)
        duration_min = round(direct_duration * config["detour_mult"], 1)

        # Safety-aware scoring formula combining Safety, Distance, and Duration
        w_s = settings.WEIGHT_SAFETY # 0.6
        w_d = settings.WEIGHT_DISTANCE # 0.2
        w_t = settings.WEIGHT_TIME # 0.2

        dist_score = (direct_dist / distance_km) * 100.0
        time_score = (direct_duration / duration_min) * 100.0

        final_composite_score = (w_s * safety_score) + (w_d * dist_score) + (w_t * time_score)

        if config["id"] == "route_b":
            summary = "Recommended for maximum personal safety. Avoids high-risk incident clusters."
        elif config["id"] == "route_a":
            summary = "Fastest direct path, but passes near active historical incident spots."
        else:
            summary = "Balanced commercial alternative with moderate lighting and travel speed."

        analyzed_routes.append({
            "route_id": config["id"],
            "name": config["name"],
            "distance_km": distance_km,
            "duration_min": duration_min,
            "safety_score": safety_score,
            "risk_level": risk_level,
            "waypoints": waypoints,
            "hazard_zones_crossed": hazards_count,
            "composite_score": final_composite_score,
            "is_recommended": False,
            "summary": summary
        })

    # Pick winner with highest composite score
    analyzed_routes.sort(key=lambda r: r["composite_score"], reverse=True)
    analyzed_routes[0]["is_recommended"] = True

    formula_str = (
        f"Composite Score = ({settings.WEIGHT_SAFETY} × Safety Score) + "
        f"({settings.WEIGHT_DISTANCE} × Distance Ratio) + "
        f"({settings.WEIGHT_TIME} × Travel Time Ratio)"
    )

    return {
        "origin_name": origin_name,
        "destination_name": destination_name,
        "routes": analyzed_routes,
        "scoring_formula": formula_str
    }
