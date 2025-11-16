import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function CustomerOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("customerToken");

  const [order, setOrder] = useState(null);

  useEffect(() => {
    fetch("http://localhost:3000/api/customer/orders", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => setOrder(data.find(o => o.id == id)));
  }, []);

  if (!order) return <h2 style={{ padding: "25px" }}>Loading...</h2>;

  return (
    <div style={{ padding: "25px" }}>
      <button onClick={() => navigate(-1)}>⬅ Back</button>
      <h2>Order #{order.id}</h2>
      <p><b>Date:</b> {order.created_at}</p>
      <p><b>Total:</b> ₹{order.total}</p>

      <h3 style={{ marginTop: "20px" }}>Items</h3>
      {order.items.map((item, index) => (
        <div key={index} style={{ display: "flex", marginBottom: "15px" }}>
          <img
            src={item.image_url}
            width="90"
            style={{ borderRadius: "10px", marginRight: "10px" }}
          />
          <div>
            <p><b>{item.name}</b></p>
            <p>Qty: {item.quantity}</p>
            <p>Price: ₹{item.price}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default CustomerOrderDetails;
