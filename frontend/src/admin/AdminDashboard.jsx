import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const token = localStorage.getItem("adminToken");
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);

  // redirect if not logged in
  useEffect(() => {
    if (!token) navigate("/admin/login");
  }, []);

  // fetch orders
  useEffect(() => {
    fetch("http://localhost:3000/api/admin/orders", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setOrders(data));
  }, []);

  function logout() {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  }

  return (
    <div style={{ padding: "25px" }}>
      <h2>Admin Dashboard</h2>
      <button onClick={logout}>Logout</button>

      <h3 style={{ marginTop: "30px" }}>All Orders</h3>

      {orders.length === 0 && <p>No orders yet</p>}

      {orders.map((order) => (
        <div
          key={order.order_id}
          style={{
            border: "1px solid #ccc",
            padding: "15px",
            marginBottom: "20px",
            borderRadius: "8px",
          }}
        >
          <h3>Order #{order.order_id}</h3>
          <p><b>Total:</b> ₹{order.total}</p>
          <p><b>Date:</b> {new Date(order.created_at).toLocaleString()}</p>
          <p>
            <b>Customer:</b> {order.customer_name} ({order.customer_email})
          </p>

          <h4 style={{ marginTop: "10px" }}>Ordered Products</h4>
          {order.items.map((item, i) => (
            <div key={i} style={{ marginLeft: "15px", marginBottom: "8px" }}>
              • {item.product_name} — Qty: {item.quantity} — ₹{item.price}  
              <br />
              <span style={{ fontSize: "13px", opacity: 0.7 }}>
                Sold by: {item.seller_name}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
