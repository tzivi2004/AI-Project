import React, { useMemo } from 'react';

function TrailMap({ lat, lon, trailName = "מסלול" }) {
  const currentLat = lat ?? 32.9050;
  const currentLon = lon ?? 35.6830;

  const embedUrl = useMemo(() => {
    // קישור מפה רשמי ומאובטח המציג את המיקום המדויק
    return `https://maps.google.com/maps?q=${currentLat},${currentLon}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  }, [currentLat, currentLon]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <iframe
        title={trailName}
        src={embedUrl}
        style={{ width: '100%', height: '100%', border: '0', borderRadius: '12px' }}
        allowFullScreen=""
        loading="lazy"
      ></iframe>
    </div>
  );
}

export default TrailMap;