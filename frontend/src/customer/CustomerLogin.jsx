import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function CustomerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  async function login() {
    const res = await fetch("http://localhost:3000/api/customer/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (data.token) {
      localStorage.setItem("customerToken", data.token);
      alert("Login Successful");
      navigate("/customer/profile");
    } else {
      alert(data.message);
    }
  }

  return (
    <div style={{ padding: "25px" }}>
      <h2>Customer Login</h2>
      <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />
      <button onClick={login}>Login</button>
    </div>
  );
}
