import { useEffect, useState } from "react";

export default function AdminOrders() {
  const token = localStorage.getItem("adminToken");
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch("http://localhost:3000/api/admin/orders", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setOrders(data);
        else setOrders([]);
      })
      .catch(() => setOrders([]));
  }, []);

  return (
    <div style={{ padding: "25px" }}>
      <h2>All Orders</h2>

      {orders.length === 0 && <p>No orders yet</p>}

      {orders.map((order, index) => (
        <div key={index} style={{ border: "1px solid #ccc", marginBottom: "20px", padding: "12px", borderRadius: "8px" }}>
          <h3>Order #{order.order_id}</h3>
          <p><b>Customer:</b> {order.customer_name} ({order.customer_email})</p>
          <p><b>Total:</b> ₹{order.total}</p>
          <p><b>Date:</b> {order.created_at}</p>

          <h4 style={{ marginTop: "12px" }}>Items:</h4>
          {order.items.map((i, idx) => (
            <p key={idx}>
              {i.product_name} — <b>₹{i.price}</b> × {i.quantity}
              <br />
              <small>Seller: {i.seller_name}</small>
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}
