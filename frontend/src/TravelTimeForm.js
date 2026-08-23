import React from 'react';

function TravelTimeForm({ maxTravelTime, setMaxTravelTime, onSearch }) {
  
  const handleSubmit = (e) => {
    e.preventDefault(); // מונע מהדף להתרענן ולמחוק את המידע
    if (onSearch) {
      onSearch(); // מפעיל את פונקציית החיפוש ברכיב הראשי
    }
  };

  return (
    <form 
      onSubmit={handleSubmit}
      style={{
        width: '100%',
        maxWidth: '500px',
        margin: '0 auto 32px auto',
        padding: '24px',
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '20px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)',
        textAlign: 'right',
        boxSizing: 'border-box'
      }}
    >
      <label 
        htmlFor="time-input"
        style={{
          display: 'block',
          fontSize: '14px',
          fontWeight: '700',
          color: '#334155',
          marginBottom: '12px'
        }}
      >
        🚙 כמה דקות אתם מוכנים לנסוע מהמיקום הנוכחי?
      </label>
      
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', justifyContent: 'flex-start' }}>
        <input
          id="time-input"
          type="number"
          value={maxTravelTime}
          onChange={(e) => setMaxTravelTime(e.target.value)} // מעדכן את מצב הדקות ברכיב האב
          placeholder="לדוגמה: 30"
          style={{
            width: '120px',
            padding: '10px',
            backgroundColor: '#f8fafc',
            border: '1px solid #cbd5e1',
            borderRadius: '12px',
            textAlign: 'center',
            fontSize: '16px',
            fontWeight: 'bold',
            color: '#1e293b',
            outline: 'none'
          }}
        />
        
        {/* הכפתור עצמו - סוג submit מפעיל אוטומטית את ה-onSubmit של הטופס */}
        <button 
          type="submit"
          style={{
            padding: '10px 20px',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            border: 'none',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'background-color 0.2s'
          }}
        >
          עדכן תוצאות
        </button>
      </div>
    </form>
  );
}

export default TravelTimeForm;