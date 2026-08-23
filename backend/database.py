import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base
from dotenv import load_dotenv

# טעינת משתני הסביבה מקובץ .env
load_dotenv()

# שליפת מחרוזת החיבור מתוך קובץ ה- .env
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL missing from .env file")

# יצירת ה-Engine של SQLAlchemy עבור SQL Server
engine = create_engine(DATABASE_URL)

# יצירת ה-Session לעבודה השוטפת
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# אובייקט הבסיס ליצירת הטבלאות
Base = declarative_base()