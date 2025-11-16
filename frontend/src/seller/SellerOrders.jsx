import { useEffect, useState } from "react";

export default function SellerOrders() {
  const token = localStorage.getItem("sellerToken");
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch("http://localhost:3000/api/seller/orders", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setOrders(data);
        } else {
          setOrders([]);
        }
      })
      .catch(() => setOrders([]));
  }, []);

  return (
    <div style={{ padding: "25px" }}>
      <h2>Orders Received</h2>

      {orders.length === 0 && <p>No orders received yet</p>}

      {orders.map((o, index) => (
        <div
          key={index}
          style={{
            borderBottom: "1px solid #ccc",
            marginBottom: "15px",
            paddingBottom: "10px",
          }}
        >
          <h3>Order #{o.order_id}</h3>
          <p><b>Product:</b> {o.product_name}</p>
          <p><b>Customer:</b> {o.customer_name} ({o.customer_email})</p>
          <p><b>Quantity:</b> {o.quantity}</p>
          <p><b>Amount:</b> ₹{o.price}</p>
          <p><b>Date:</b> {o.created_at}</p>
        </div>
      ))}
    </div>
  );
}
