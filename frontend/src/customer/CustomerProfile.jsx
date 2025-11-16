import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function CustomerProfile() {
  const navigate = useNavigate();
  const token = localStorage.getItem("customerToken");
  const [profile, setProfile] = useState(null);

  // redirect if not logged in
  useEffect(() => {
    if (!token) navigate("/customer/login");
  }, []);

  useEffect(() => {
    fetch("http://localhost:3000/api/customer/profile", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setProfile(data));
  }, []);

  function logout() {
    localStorage.removeItem("customerToken");
    navigate("/customer/login");
  }

  if (!profile) return <h2 style={{ padding: "25px" }}>Loading...</h2>;

  return (
    <div style={{ padding: "25px" }}>
      <h2>Customer Profile</h2>
      <p><b>Name:</b> {profile.name}</p>
      <p><b>Email:</b> {profile.email}</p>
      <p><b>Joined:</b> {profile.created_at}</p>

      {/* 🔹 Add this button here */}
      <button
        onClick={() => navigate("/customer/orders")}
        style={{
          marginTop: "20px",
          padding: "10px 18px",
          cursor: "pointer",
          borderRadius: "8px",
          background: "#007bff",
          color: "white",
        }}
      >
        View My Orders
      </button>

      <br /><br />
      <button onClick={logout}>Logout</button>
    </div>
  );
}
