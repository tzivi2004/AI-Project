# from pydantic import BaseModel
# from typing import List, Optional

# # 1. מודל עבור מסלול בודד - מעודכן עם תמיכה בערכים ריקים
# class Trail(BaseModel):
#     name: str
#     surface: str
#     distance_limit: str
#     lat: Optional[float] = None
#     lon: Optional[float] = None
        
# # 2. המודל הקיים שלך למזג האוויר
# class WeatherResponse(BaseModel):
#     city: str
#     temp: float
#     condition: str
#     is_ideal: bool

# # 3. המודל המאוחד שה-API יחזיר בסוף
# class RecommendationResponse(BaseModel):
#     weather: WeatherResponse
#     trails: List[Trail]
from pydantic import BaseModel
from typing import Optional, List, Dict

class Trail(BaseModel):
    name: str
    surface: str
    distance_limit: str
    lat: float
    lon: float
    score: Optional[int] = 0

class RecommendationResponse(BaseModel):
    weather: Optional[Dict]
    trails: List[Trail]