from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

# 1. טבלת משתמשים ב-SQL Server
class UserTable(Base):
    __tablename__ = "Users"
    
    # תעודת זהות כמפתח ראשי - מוגדר כטקסט באורך 9 תווים
    id = Column(String(9), primary_key=True, index=True) 
    name = Column(String(100), nullable=True) # שם המשתמש (אופציונלי, למשל "ישראל ישראלי")

    # קשר וירטואלי ב-SQLAlchemy שמאפשר לשלוף בקלות את כל המועדפים של המשתמש
    favorites = relationship("FavoriteTrailTable", back_populates="user")


# 2. טבלת מסלולים מועדפים והיסטוריית בחירות
class FavoriteTrailTable(Base):
    __tablename__ = "FavoriteTrails"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    
    # עמודת הקישור: שומרת את תעודת הזהות של המשתמש שבחר את המסלול
    user_id = Column(String(9), ForeignKey("Users.id"), nullable=False)
    
    # נתוני המסלול המגיעים מה-API
    name = Column(String(255), nullable=False)
    surface = Column(String(100), nullable=True)
    distance_limit = Column(String(100), nullable=True)
    lat = Column(Float, nullable=True)
    lon = Column(Float, nullable=True)

    # קשר וירטואלי חזרה למודל המשתמש
    user = relationship("UserTable", back_populates="favorites")