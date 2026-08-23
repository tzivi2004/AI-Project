  import React, { useEffect, useState } from "react";
  import TravelTimeForm from "./TravelTimeForm";
  import CurrentWeather from "./CurrentWeather";
  import TrailCard from "./TrailCard";

  // פונקציית עזר לחישוב מרחק אווירי בקילומטרים בין שתי נקודות
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; 
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; 
  };

  // פונקציית עזר המחשבת את דקות הנסיעה לפי המרחק (לפי 800 מטר לדקה)
  const calculateTravelTimeMinutes = (distanceKm) => {
    if (!distanceKm) return 0;
    const distanceMeters = distanceKm * 1000;
    return Math.round(distanceMeters / 800);
  };

  function Weather({ currentUserId, initialFavorites, setFavoriteTrailsInApp }) {
    const [weather, setWeather] = useState(null);
    const [trails, setTrails] = useState([]); 
    const [error, setError] = useState(null);
    const [maxTravelTime, setMaxTravelTime] = useState(""); // מה שנכתב בתיבה כרגע
    const [searchTime, setSearchTime] = useState("");       // הזמן שננעל רק בלחיצה על החיפוש
    const [userLocation, setUserLocation] = useState(null);
    const [selectedTrail, setSelectedTrail] = useState(null); 
    const [hasSearched, setHasSearched] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // פונקציה לשליפת נתונים מהשרת
    const getWeatherAndTrails = (lat, lon, time) => {
      setError(null);
      setIsLoading(true);

      fetch(`http://127.0.0.1:8080/recommendations?user_id=${currentUserId}&lat=${lat}&lon=${lon}&travel_time=${time}`)
        .then(res => {
          if (!res.ok) throw new Error(`השרת החזיר שגיאה: ${res.status}`);
          return res.json();
        })
        .then(data => {
          setWeather(data.weather);
          setTrails(data.trails || []);
          setHasSearched(true);
          setIsLoading(false);
        })
        .catch(err => {
          setError(err.message);
          setIsLoading(false);
        });
    };

    // איוונט ראשוני לקבלת מיקום המשתמש
    useEffect(() => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setUserLocation({
              lat: position.coords.latitude,
              lon: position.coords.longitude
            });
          },
          () => {
            setUserLocation({ lat: 32.9050, lon: 35.6830 });
          }
        );
      }
    }, []);

    // הפונקציה שמופעלת אך ורק בלחיצה על כפתור החיפוש
    const handleSearch = () => {
      if (!maxTravelTime.trim()) {
        alert("חובה להכניס כמה דקות את רוצה לנסוע!");
        return;
      }
      
      // נועלים את זמן החיפוש הנוכחי עבור סינון המועדפים
      setSearchTime(maxTravelTime);

      const lat = userLocation ? userLocation.lat : 32.9050;
      const lon = userLocation ? userLocation.lon : 35.6830;
      
      // מפעילים את החיפוש מול השרת
      getWeatherAndTrails(lat, lon, maxTravelTime);
    };

    const saveToFavorites = (trail) => {
      fetch("http://127.0.0.1:8080/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: currentUserId,
          trail: {
            name: trail.name,
            surface: trail.surface,
            distance_limit: trail.distance_limit,
            lat: trail.lat,
            lon: trail.lon
          }
        })
      })
        .then(res => {
          if (!res.ok) throw new Error("שגיאה בשמירה לשרת");
          return res.json();
        })
        .then(data => {
          alert("המסלול נשמר במועדפים בהצלחה!");
          setFavoriteTrailsInApp(prev => [...prev, trail]);
        })
        .catch(err => alert(err.message));
    };

    // לוגיקת הסינון - משתמשת כעת ב-searchTime (שמיושם רק אחרי לחיצה!)
    const getFilteredFavorites = () => {
      if (!initialFavorites) return [];
      if (!hasSearched || !searchTime) return initialFavorites; // מציג הכל כל עוד לא לחצו חיפוש

      const maxRadiusKm = (parseInt(searchTime, 10) * 800) / 1000;
      const lat1 = userLocation ? userLocation.lat : 32.9050;
      const lon1 = userLocation ? userLocation.lon : 35.6830;

      return initialFavorites.filter((trail) => {
        if (trail.lat === undefined || trail.lon === undefined) return false;
        const distance = calculateDistance(lat1, lon1, trail.lat, trail.lon);
        return distance <= maxRadiusKm;
      });
    };

    const filteredFavorites = getFilteredFavorites();

    const getTrailWithDuration = (trail) => {
      const lat1 = userLocation ? userLocation.lat : 32.9050;
      const lon1 = userLocation ? userLocation.lon : 35.6830;
      if (trail.lat && trail.lon) {
        const distance = calculateDistance(lat1, lon1, trail.lat, trail.lon);
        const duration = calculateTravelTimeMinutes(distance);
        return { ...trail, travelTimeMinutes: duration };
      }
      return { ...trail, travelTimeMinutes: null };
    };

    return (
      <div style={{ padding: '40px 24px', backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: 'system-ui, sans-serif', display: 'flex', flexDirection: 'column', alignItems: 'center' }} dir="rtl">
        <header style={{ textAlign: 'center', marginBottom: '40px', width: '100%' }}>
          <h2 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-0.5px', marginBottom: '8px' }}>
            מנוע המלצות וניווט למסלולים
          </h2>
          <p style={{ fontSize: '14px', color: '#64748b', maxWidth: '500px', margin: '0 auto' }}>
            מערכת בינה מלאכותית להתאמת מסלולי טיול וניווט מתקדם לפי תנאי מזג אוויר וזמני הגעה.
          </p>
        </header>

        <div style={{ width: '100%', maxWidth: '600px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* מחברים חזרה את פונקציית handleSearch לכפתור בטופס */}
          <TravelTimeForm 
            maxTravelTime={maxTravelTime} 
            setMaxTravelTime={setMaxTravelTime} 
            onSearch={handleSearch} 
          />
          <CurrentWeather weather={weather} />
        </div>

        <main style={{ width: '100%', maxWidth: '95%', margin: '40px auto 0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          {/* אזור המועדפים */}
          {filteredFavorites && filteredFavorites.length > 0 && (
            <div style={{ width: '100%', marginBottom: '40px', paddingBottom: '20px', borderBottom: '1px solid #e2e8f0' }}>
              <h4 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', marginBottom: '16px', textAlign: 'right' }}>
                {hasSearched ? `⭐ מסלולים מועדפים שמתאימים לטווח הזמן (${searchTime} דק'):` : "⭐ המסלולים המועדפים עליך:"}
              </h4>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                gap: '24px',
                width: '100%'
              }}>
                {filteredFavorites.map((trail, index) => {
                  const trailWithDuration = getTrailWithDuration(trail);
                  return (
                    <TrailCard
                      key={`fav-${index}`}
                      trail={trailWithDuration}
                      index={index}
                      isSelected={selectedTrail === trail.name}
                      onSelect={() => setSelectedTrail(selectedTrail === trail.name ? null : trail.name)}
                      onSave={() => alert("מסלול זה כבר נמצא במועדפים שלך")}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* הודעה אם אין אף מועדף שמתאים לזמן שננעל בחיפוש */}
          {hasSearched && filteredFavorites.length === 0 && initialFavorites.length > 0 && (
            <div style={{ width: '100%', marginBottom: '24px', padding: '12px', backgroundColor: '#f1f5f9', borderRadius: '8px', textAlign: 'center', fontSize: '14px', color: '#475569' }}>
              ℹ️ אף מסלול מהמועדפים שלך לא נמצא בטווח של {searchTime} דקות נסיעה.
            </div>
          )}

          {/* אזור תוצאות החיפוש הכלליות */}
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', margin: 0 }}>
              {hasSearched ? "תוצאות חיפוש ומסלולים מומלצים" : "מסלולים מומלצים ברדיוס שלך (מותאם אישית)"}
            </h3>
          </div>

          {error && (
            <div style={{ textAlign: 'center', padding: '16px 24px', color: '#b91c1c', backgroundColor: '#fef2f2', borderRadius: '12px', marginBottom: '24px', fontWeight: '600', width: '100%', maxWidth: '500px' }}>
              {error}
            </div>
          )}

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
            gap: '24px',
            width: '100%',
            justifyContent: 'center'
          }}>
            {isLoading ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '80px 0' }}>
                <p>מנתח ומחפש מסלולים מותאמים עבורך...</p>
              </div>
            ) : hasSearched ? (
              trails.length > 0 ? (
                trails.map((trail, index) => {
                  const trailWithDuration = getTrailWithDuration(trail);
                  return (
                    <TrailCard
                      key={index}
                      trail={trailWithDuration}
                      index={index}
                      isSelected={selectedTrail === trail.name}
                      onSelect={() => setSelectedTrail(selectedTrail === trail.name ? null : trail.name)}
                      onSave={saveToFavorites}
                    />
                  );
                })
              ) : (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '100px 0', border: '2px dashed #e2e8f0', borderRadius: '24px' }}>
                  <p>לא נמצאו מסלולים בטווח זמן זה.</p>
                </div>
              )
            ) : (
              // מצב התחלתי - טרם נלחץ כפתור החיפוש
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px 0' }}>
                <p style={{ color: '#64748b' }}>הקלידי זמן נסיעה וקבלי המלצות מותאמות אישית.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  export default Weather;