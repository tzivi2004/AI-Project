import uvicorn
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from pydantic import BaseModel

from models import RecommendationResponse, Trail
from services import TripService
from ai_service import AIService 
from database import SessionLocal, engine, Base
from database_models import UserTable, FavoriteTrailTable

load_dotenv()
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Trip Recommendation API with AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try: 
        yield db
    finally: 
        db.close()

class LoginRequest(BaseModel):
    user_id: str
    name: str = None

class FavoriteSaveRequest(BaseModel):
    user_id: str
    trail: Trail

@app.get("/recommendations", response_model=RecommendationResponse)
def get_recommendations(lat: float, lon: float, travel_time: int, user_id: str = None, db: Session = Depends(get_db)):
    # 1. שליפת המסלולים הגולמיים מ-Overpass API
    trails_list = TripService.fetch_trails(lat, lon, travel_time)
    ranked_trails = trails_list
    
    # 2. במידה ונשלח מזהה משתמש, נבצע דירוג מותאם אישית באמצעות ה-AI
    if user_id:
        favorites = db.query(FavoriteTrailTable).filter(FavoriteTrailTable.user_id == user_id).all()
        if favorites:
            # הפעלת פונקציית הדירוג החכמה החדשה של ג'מיני
            ranked_trails = AIService.rank_trails(favorites, trails_list)
    
    # 3. שליפת נתוני מזג אוויר
    weather_info = TripService.fetch_weather(lat, lon)
    
    return RecommendationResponse(weather=weather_info, trails=ranked_trails)

@app.get("/api/my-favorites")
def get_my_favorites(user_id: str, db: Session = Depends(get_db)):
    favorites = db.query(FavoriteTrailTable).filter(FavoriteTrailTable.user_id == user_id).all()
    if not favorites:
        return {"message": "לא נמצאו מועדפים"}
    return {"favorites": [f.name for f in favorites]}

@app.post("/api/login")
def login_user(request: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(UserTable).filter(UserTable.id == request.user_id).first()
    
    if not user:
        # משתמש חדש - יוצרים אותו ומחזירים רשימת מועדפים ריקה
        user = UserTable(id=request.user_id, name=request.name or "מטייל חדש")
        db.add(user)
        db.commit()
        favorites_list = []
    else:
        # משתמש קיים - שולפים את כל המועדפים שלו מהדאטהבייס
        favorites = db.query(FavoriteTrailTable).filter(FavoriteTrailTable.user_id == user.id).all()
        favorites_list = [
            {
                "name": f.name,
                "surface": f.surface,
                "distance_limit": f.distance_limit,
                "lat": f.lat,
                "lon": f.lon
            } for f in favorites
        ]
        
    return {
        "status": "success",
        "user_id": user.id,
        "favorites": favorites_list  # הנתונים החדשים שנשלחים ל-React
    }

@app.post("/api/favorites")
def save_favorite(request: FavoriteSaveRequest, db: Session = Depends(get_db)):
    new_favorite = FavoriteTrailTable(
        user_id=request.user_id,
        name=request.trail.name,
        surface=request.trail.surface,
        distance_limit=request.trail.distance_limit,
        lat=request.trail.lat,
        lon=request.trail.lon
    )
    db.add(new_favorite)
    db.commit()
    print(f"Saved favorite trail for user {request.user_id}: {request.trail.name}")
    return {"status": "success"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8080, reload=True)