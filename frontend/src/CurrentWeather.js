import React from 'react';

function CurrentWeather({ weather }) {
  if (!weather) return null;

  const isIdeal = weather.is_ideal;

  return (
    <div className={`w-full max-w-xl mx-auto p-5 rounded-2xl shadow-xs mb-8 border text-right transition-all duration-300 ${
      isIdeal 
        ? 'bg-emerald-50/60 border-emerald-100 text-emerald-900' 
        : 'bg-amber-50/60 border-amber-100 text-amber-900'
    }`}>
      <div className="flex justify-between items-center">
        <div>
          <h4 className="font-bold text-base mb-1">מזג האוויר ב{weather.city}:</h4>
          <p className="text-sm opacity-95">
            טמפרטורה: <span className="font-extrabold">{weather.temp}°C</span> | {weather.condition}
          </p>
        </div>
        <span className="text-3xl">{isIdeal ? "☀️" : "☁️"}</span>
      </div>
      <div className="mt-3 pt-2 border-t border-current/10 text-xs font-bold tracking-wide">
        {isIdeal ? "✓ תנאים מושלמים למסלול רגלי" : "⚠️ מומלץ להצטייד בהתאם למזג האוויר"}
      </div>
    </div>
  );
}

export default CurrentWeather;