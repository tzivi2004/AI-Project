import React, { useState } from 'react';
import './index.css'; 
import Login from './Login';
import Weather from './Weather';

function App() {
  const [currentUserId, setCurrentUserId] = useState(null);
  const [favoriteTrails, setFavoriteTrails] = useState([]); // State חדש לשמירת המועדפים בכניסה

  // פונקציה שמבוצעת ברגע שהתחברו בהצלחה - מקבלת כעת גם את המועדפים מהשרת
  const handleLoginSuccess = (userId, favorites) => {
    setCurrentUserId(userId);
    setFavoriteTrails(favorites); 
  };

  // פונקציית התנתקות - מנקה את הכל
  const handleLogout = () => {
    setCurrentUserId(null);
    setFavoriteTrails([]);
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {!currentUserId ? (
        <Login onLoginSuccess={handleLoginSuccess} />
      ) : (
        <div>
          {/* סרגל עליון עם כפתור התנתקות */}
          <div className="bg-white border-b border-slate-200 py-3 px-6 flex justify-between items-center" dir="rtl">
            <span className="text-sm font-semibold text-slate-700">
              שלום, <span className="text-blue-600 font-bold">{currentUserId}</span>
            </span>
            <button 
              onClick={handleLogout}
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium py-1.5 px-3 rounded-lg transition-all cursor-pointer"
            >
              התנתק
            </button>
          </div>
          
          {/* הצגת מנוע ההמלצות והעברת הנתונים והפונקציות כ-Props */}
          <Weather 
            currentUserId={currentUserId} 
            initialFavorites={favoriteTrails} 
            setFavoriteTrailsInApp={setFavoriteTrails} 
          />
        </div>
      )}
    </div>
  );
}

export default App;