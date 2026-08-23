import json
import os
from google import genai
from typing import List
from dotenv import load_dotenv
from models import Trail

# טעינת משתני סביבה מקובץ ה-.env המקומי
load_dotenv()

# יצירת הלקוח של גוגל ג'מיני בצורה מאובטחת ממשתני הסביבה
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

class AIService:
    @staticmethod
    def rank_trails(user_favorites: List[type], new_trails: List[Trail]) -> List[Trail]:
        """
        משתמש ב-Gemini AI כדי לדרג את רשימת המסלולים שהתקבלה מ-Overpass API 
        בהתאם למאפייני המסלולים המועדפים על המשתמש מהעבר.
        """
        if not user_favorites or not new_trails:
            return new_trails  # אם אין מועדפים או אין תוצאות, מחזירים את הרשימה המקורית

        try:
            # 1. יצירת פרופיל העדפות טקסטואלי של המשתמש מתוך טבלת המועדפים
            fav_profiles = [
                f"שם: {f.name}, שטח: {f.surface}, מגבלת מרחק: {f.distance_limit}" 
                for f in user_favorites
            ]
            favorites_summary = "; ".join(fav_profiles)

            # 2. הכנת רשימת המסלולים החדשים לדירוג (שולחים רק נתונים יבשים כדי לחסוך בטוקנים)
            trails_to_rank = [
                {
                    "id": idx,
                    "name": t.name,
                    "surface": t.surface,
                    "distance_limit": t.distance_limit
                }
                for idx, t in enumerate(new_trails)
            ]

            # 3. בניית הפרומפט המדויק למיון והחזרת מערך JSON
            prompt = f"""
            You are a travel recommendation expert system.
            The user loves trails with these past characteristics: [{favorites_summary}].

            Please rank the following new trails from best match (index 0) to worst match based on how similar their surface type and characteristics are to the user's favorites.
            
            Trails to rank: {json.dumps(trails_to_rank)}

            Respond ONLY with a valid raw JSON array of integers representing the sorted 'id's of the trails. 
            Example response: [2, 0, 1]
            Do not include any explanation, intro, or markdown formatting like ```json. Just the raw array.
            """

            # 4. פנייה ל-API של גוגל
            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=prompt,
            )
            
            raw_output = response.text.strip()
            
            # ניקוי תגיות markdown אם המודל החזיר אותן בטעות
            if "```" in raw_output:
                raw_output = raw_output.split("```")[1].replace("json", "").strip()

            # המרת מערך ה-אינדקסים הממוין
            sorted_indexes = json.loads(raw_output)
            
            # 5. בנייה מחדש של רשימת אובייקטי ה-Trail לפי הסדר שה-AI קבע
            ranked_trails = [new_trails[idx] for idx in sorted_indexes if idx < len(new_trails)]
            
            # הגנה: אם ה-AI השמיט בטעות מסלול כלשהו, נוסיף אותו לסוף הרשימה
            for t in new_trails:
                if t not in ranked_trails:
                    ranked_trails.append(t)
            print("\n🤖 [Gemini AI] ה-AI סיים למיין את המסלולים בהצלחה!")
            print(f"הסדר המקורי של המסלולים: {[t.name for t in new_trails]}")
            print(f"הסדר החדש של ה-AI: {[t.name for t in ranked_trails]}\n")
                
            return ranked_trails

        except Exception as e:
            print(f"AIService Gemini Error: {e}. Falling back to default order.")
            return new_trails  # במקרה של תקלה המערכת תמשיך לעבוד כרגיל ללא הדירוג