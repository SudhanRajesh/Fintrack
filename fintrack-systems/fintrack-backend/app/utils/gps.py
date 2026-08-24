from app.utils.distance import haversine_distance

def is_within_geofence(
    lat: float, 
    lon: float, 
    center_lat: float, 
    center_lon: float, 
    radius_meters: float = 200.0
) -> bool:
    """
    Check if a coordinate (lat, lon) is within a certain radius 
    from a center coordinate (center_lat, center_lon).
    """
    if lat is None or lon is None or center_lat is None or center_lon is None:
        return False
    
    distance = haversine_distance(lat, lon, center_lat, center_lon)
    return distance <= radius_meters
