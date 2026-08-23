import React, { useState } from "react";

function Login({ onLoginSuccess }) {
  const [userId, setUserId] = useState("");
  const [userName, setUserName] = useState("");
  const [error, setError] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    // פנייה לנתיב ה-Login ב-FastAPI
    fetch("http://127.0.0.1:8080/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: userId,
        name: userName || "מטייל חדש"
      })
    })
      .then(res => {
        if (!res.ok) return res.json().then(data => { throw new Error(data.detail); });
        return res.json();
      })
      .then(data => {
        // מעביר את ה-ID ואת רשימת המועדפים שחזרה מהשרת לקומפוננטת האב (App.js)
        onLoginSuccess(data.user_id, data.favorites || []);
      })
      .catch(err => setError(err.message));
  };

  return (
    <div style={{ maxWidth: "400px", margin: "100px auto", padding: "25px", border: "1px solid #ddd", borderRadius: "10px", boxShadow: "0 4px 10px rgba(0,0,0,0.05)", direction: "rtl" }}>
      <h2 style={{ textAlign: "center", color: "#333" }}>כניסה למערכת הטיולים</h2>
      <p style={{ fontSize: "14px", color: "#666", textAlign: "center" }}>אנא הכנס תעודת זהות כדי שנוכל להתאים לך מסלולים בעתיד</p>
      
      {error && <p style={{ color: "red", fontSize: "14px" }}>{error}</p>}
      
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
          <label>תעודת זהות (9 ספרות):</label>
          <input 
            type="text" 
            maxLength="9"
            required
            value={userId} 
            onChange={(e) => setUserId(e.target.value)}
            style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
            placeholder="לדוגמה: 123456789"
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
          <label>שם מלא (אופציונלי):</label>
          <input 
            type="text" 
            value={userName} 
            onChange={(e) => setUserName(e.target.value)}
            style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
            placeholder="ישראל ישראלי"
          />
        </div>

        <button type="submit" style={{ padding: "10px", background: "#007bff", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>
          התחבר / הירשם במערכת
        </button>
      </form>
    </div>
  );
}

export default Login;