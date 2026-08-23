import requests
import os
from typing import List, Optional, Dict
from models import Trail

class TripService:
    @staticmethod
    def fetch_weather(lat: float, lon: float) -> Optional[Dict]:
        """
        מושך נתוני מזג אוויר מ-OpenWeatherMap.
        """
        api_key = os.getenv("WEATHER_API_KEY")
        # תיקון: מחרוזת נקייה ללא סוגריים מרובעים
        url = "https://api.openweathermap.org/data/2.5/weather"
        params = {
            "lat": lat,
            "lon": lon,
            "appid": api_key,
            "units": "metric",
            "lang": "he"  # תמיכה בעברית לתיאור מזג האוויר
        }

        try:
            response = requests.get(url, params=params, timeout=10)
            if response.status_code == 200:
                data = response.json()
                temp = data['main']['temp']
                condition = data['weather'][0]['description']
                
                # לוגיקה לבדיקה אם מזג האוויר מתאים לטיול
                is_ideal = 15 <= temp <= 28 and "גשם" not in condition and "rain" not in condition.lower()
                
                return {
                    "temp": temp,
                    "condition": condition,
                    "city": data.get('name', 'אזור כללי'),
                    "is_ideal": is_ideal
                }
        except Exception as e:
            print(f"Service Error (Weather): {e}")
        return None

    @staticmethod
    def fetch_trails(lat: float, lon: float, travel_time: int) -> List[Trail]:
        """
        מושך מסלולי טיול מ-Overpass API לפי רדיוס נסיעה (זמן).
        """
        # חישוב רדיוס: נניח 800 מטר לכל דקת נסיעה
        radius_meters = travel_time * 800
        # תיקון: מחרוזת נקייה ללא סוגריים מרובעים
        overpass_url = "https://overpass-api.de/api/interpreter"
        
        # עדכון השאילתה ל-out center tags; כדי לקבל קואורדינטות של מרכז המסלול
        query = f"""
        [out:json][timeout:25];
        (
          way["highway"~"path|track"]["name"](around:{radius_meters}, {lat}, {lon});
          relation["route"="hiking"]["name"](around:{radius_meters}, {lat}, {lon});
        );
        out center tags;
        """
        
        headers = {
            'User-Agent': 'TripPlannerApp/1.0',
            'Accept': 'application/json'
        }

        try:
            response = requests.post(overpass_url, data={'data': query}, headers=headers, timeout=15)
            trails = []
            seen_names = set()

            if response.status_code == 200:
                data = response.json()
                
                for element in data.get('elements', []):
                    tags = element.get('tags', {})
                    name = tags.get('name')
                    
                    # שליפת המיקום: Overpass מחזיר אובייקט center עבור ways/relations כשמבקשים out center
                    center = element.get('center', {})
                    trail_lat = element.get('lat') or center.get('lat')
                    trail_lon = element.get('lon') or center.get('lon')
                    
                    # מסננים מסלולים שאין להם שם או שאין להם מיקום תקין במפה
                    if name and name not in seen_names and trail_lat is not None and trail_lon is not None:
                        trails.append(Trail(
                            name=name,
                            surface=tags.get('surface', 'טבעי / לא ידוע'),
                            distance_limit=f"עד {radius_meters / 1000:.1f} ק''מ מהנקודה",
                            lat=float(trail_lat),
                            lon=float(trail_lon)
                        ))
                        seen_names.add(name)
            return trails

        except Exception as e:
            print(f"Service Error (Trails): {e}")
            return []

    @staticmethod
    def get_trails() -> List[Trail]:
        """
        פונקציית עזר במידה ואתה קורא לה מנתיב ה-api/trails הכללי.
        """
        return []