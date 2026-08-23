import React, { useState } from 'react';
import TrailMap from "./TrailMap";

function TrailCard({ trail, index, isSelected, onSelect, onSave }) {
  const [showNavigationOptions, setShowNavigationOptions] = useState(false);

  const openGoogleMaps = () => {
    // תוקן: שונה מ-0{trail.lat} לטקסט דינמי תקין
    window.open(`https://maps.google.com/?q=${trail.lat},${trail.lon}`, '_blank');
  };

  const openWaze = () => {
    window.open(`https://waze.com/ul?ll=${trail.lat},${trail.lon}&navigate=yes`, '_blank');
  };

  return (
    <div 
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '20px',
        padding: '20px',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.04), 0 4px 6px -2px rgba(0, 0, 0, 0.02)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: '450px', // הוגבה מעט כדי לתת מקום לשורת הזמן החדשה
        position: 'relative',
        boxSizing: 'border-box'
      }}
    >
      {/* כותרת ופרטי מסלול */}
      <div>
        <h4 style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a', marginBottom: '12px', textAlign: 'right' }}>
          {trail.name}
        </h4>
        
        <div style={{ fontSize: '13px', color: '#64748b', display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'right', marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px' }}>
            <span style={{ fontWeight: '600', color: '#334155' }}>{trail.surface || 'טבעי / לא ידוע'}</span>
            <span>🛣️ סוג שטח</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px' }}>
            <span style={{ fontWeight: '600', color: '#334155' }}>עד {trail.distance_limit || '24.0'} ק"מ</span>
            <span>📍 מרחק מקסימלי</span>
          </div>

          {/* ================= שורת זמן נסיעה חדשה ומעוצבת ================= */}
          {trail.travelTimeMinutes !== undefined && trail.travelTimeMinutes !== null && (
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              borderBottom: '1px solid #e0f2fe', 
              paddingBottom: '6px',
              backgroundColor: '#f0f9ff',
              padding: '6px 8px',
              borderRadius: '8px',
              marginTop: '4px'
            }}>
              <span style={{ fontWeight: '850', color: '#2563eb' }}>{trail.travelTimeMinutes} דקות</span>
              <span style={{ fontWeight: '600', color: '#0369a1' }}>🚗 זמן נסיעה מוערך</span>
            </div>
          )}
          {/* ============================================================= */}
        </div>
      </div>

      {/* תצוגת מפת גוגל פנימית מודרנית */}
      <div style={{ width: '100%', height: '150px', borderRadius: '14px', overflow: 'hidden', border: '1px solid #f1f5f9', marginBottom: '16px', boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)' }}>
        <TrailMap lat={trail.lat} lon={trail.lon} trailName={trail.name} />
      </div>

      {/* כפתורי הניווט העדכניים */}
      <div style={{ display: 'flex', gap: '8px', position: 'relative' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <button
            onClick={() => setShowNavigationOptions(!showNavigationOptions)}
            style={{
              width: '100%',
              padding: '10px 14px',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)',
              transition: 'all 0.2s'
            }}
          >
            🚙 אפשרויות ניווט
          </button>

          {/* תפריט צף מודרני לבחירת אפליקציית ניווט */}
          {showNavigationOptions && (
            <div style={{
              position: 'absolute',
              bottom: '100%',
              left: 0,
              right: 0,
              marginBottom: '8px',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              zIndex: 99,
              overflow: 'hidden'
            }}>
              <button
                onClick={() => { openGoogleMaps(); setShowNavigationOptions(false); }}
                style={{ width: '100%', padding: '12px 16px', textAlign: 'right', border: '0', backgroundColor: 'transparent', fontSize: '13px', color: '#1e293b', fontWeight: '500', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <span>🌐</span> פתח ב-Google Maps
              </button>
              <button
                onClick={() => { openWaze(); setShowNavigationOptions(false); }}
                style={{ width: '100%', padding: '12px 16px', textAlign: 'right', border: '0', borderTop: '1px solid #f1f5f9', backgroundColor: 'transparent', fontSize: '13px', color: '#1e293b', fontWeight: '500', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <span>🚗</span> פתח ב-Waze
              </button>
            </div>
          )}
        </div>

        <button
          onClick={() => onSave(trail)}
          style={{
            padding: '10px 14px',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: '600',
            color: '#475569',
            cursor: 'pointer'
          }}
        >
          ⭐ שמור
        </button>
      </div>
    </div>
  );
}

export default TrailCard;