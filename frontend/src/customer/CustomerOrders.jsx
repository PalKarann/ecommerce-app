import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();
  const token = localStorage.getItem("customerToken");

  useEffect(() => {
    if (!token) navigate("/customer/login");
  }, []);

  useEffect(() => {
    fetch("http://localhost:3000/api/customer/orders", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setOrders(data));
  }, []);

  return (
    <div style={{ padding: "25px" }}>
      <h2>My Orders</h2>

      {orders.length === 0 && <p>No orders found</p>}

      {orders.map((order) => (
        <div
          key={order.id}
          style={{
            border: "1px solid #ccc",
            padding: "15px",
            marginBottom: "20px",
            borderRadius: "8px",
          }}
        >
          <h3>Order #{order.id}</h3>
          <p>Date: {new Date(order.created_at).toLocaleString()}</p>
          <p>Total: ₹{order.total}</p>

          <button
            onClick={() => navigate(`/customer/order/${order.id}`)}
            style={{
              marginTop: "10px",
              padding: "8px 15px",
              cursor: "pointer",
              borderRadius: "6px",
            }}
          >
            View Details
          </button>
        </div>
      ))}
    </div>
  );
}
