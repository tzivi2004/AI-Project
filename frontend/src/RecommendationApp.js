// import React, { useState } from 'react';
// import TrailMap from './TrailMap'; // <--- ייבוא קומפוננטת המפה הנפרדת

// const RecommendationApp = () => {
//   const [time, setTime] = useState(30); // זמן ברירת מחדל
//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(false);

//   const fetchRecommendations = async () => {
//     setLoading(true);
//     try {
//       // נניח שיש לנו את המיקום של המשתמש (בפרויקט אמיתי נשתמש ב-navigator.geolocation)
//       // const lat = 31.7683; 
//       // const lon = 35.2137;
//       // const lat = 32.9050;
//       // const lon = 35.6830;
//       const lat = 33.1990; // אזור אצבע הגליל
//       const lon = 35.5681;
//       const response = await fetch(`http://localhost:8080/recommendations?lat=${lat}&lon=${lon}&travel_time=${time}`);
//       const result = await response.json();
//       setData(result);
//     } catch (error) {
//       console.error("Error fetching data:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div style={{ padding: '20px', direction: 'rtl', fontFamily: 'Arial' }}>
//       <h1>מתכנן מסלולים לפי זמן הגעה</h1>

//       <div style={{ marginBottom: '20px' }}>
//         <label>כמה זמן אתם מוכנים לנסוע? (בדקות): </label>
//         <input
//           type="number"
//           value={time}
//           onChange={(e) => setTime(e.target.value)}
//           style={{ marginRight: '10px', padding: '5px' }}
//         />
//         <button onClick={fetchRecommendations} style={{ padding: '5px 15px', cursor: 'pointer' }}>
//           חפש מסלולים
//         </button>
//       </div>

//       {loading && <p>טוען נתונים...</p>}

//       {data && (
//         <div>
//           <h2>מזג האוויר ב-{data.weather.city}:</h2>
//           <p>טמפרטורה: {data.weather.temp}°C</p>
//           <p>מצב: {data.weather.condition}</p>
//           <p><strong>{data.weather.is_ideal ? "מזג אוויר מצוין לטיול!" : "כדאי לבדוק שוב את הציוד, מזג האוויר לא אופטימלי."}</strong></p>

//           <hr />

//           <h2>מסלולים שנמצאו בטווח הנסיעה שלך:</h2>
//           {data.trails.length > 0 ? (
//             // שינינו את ה-Grid כדי שהכרטיסיות יוצגו יפה אחת ליד השניה (רשת מודרנית)
//             <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
//               {data.trails.map((trail, index) => (
//                 <div key={index} style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '12px', backgroundColor: '#fff', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
//                   <h3 style={{ marginTop: 0, color: '#2c3e50' }}>{trail.name}</h3>
//                   <p style={{ margin: '5px 0' }}><b>סוג המשטח:</b> {trail.surface}</p>
//                   <p style={{ margin: '5px 0' }}><b>מרחק אווירי:</b> {trail.distance_limit}</p>

//                   {/* שילוב המפה לכל מסלול - מקבלת את הנתונים האמיתיים מהשרת */}
//                   <TrailMap
//                     lat={trail.lat}
//                     lon={trail.lon}
//                     trailName={trail.name}
//                   />
//                 </div>
//               ))}
//             </div>
//           ) : (
//             <p>לא נמצאו מסלולים מזוהים בטווח הזה. נסו להגדיל את זמן הנסיעה.</p>
//           )}
//         </div>
//       )}
//     </div>
//   );
// };

// export default RecommendationApp;