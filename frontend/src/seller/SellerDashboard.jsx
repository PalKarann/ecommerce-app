import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SellerDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("sellerToken");

  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [editProduct, setEditProduct] = useState(null);

  // ❗ Redirect if no token
  useEffect(() => {
    if (!token) navigate("/seller/login");
  }, []);

  async function fetchProducts() {
    const res = await fetch("http://localhost:3000/api/seller/products", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    console.log("API DATA:", data);

    // ❗ If token expired / invalid → logout
    if (!Array.isArray(data)) {
      alert("Session expired — please login again");
      localStorage.removeItem("sellerToken");
      navigate("/seller/login");
      return;
    }

    setProducts(data);
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  async function deleteProduct(id) {
    const res = await fetch(`http://localhost:3000/api/seller/delete/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    alert(data.message);
    fetchProducts();
  }

  function startEdit(product) {
    setEditProduct(product);
    setName(product.name);
    setPrice(product.price);
    setImage(product.image_url);
  }

  async function addProduct() {
    if (editProduct) {
      await fetch(`http://localhost:3000/api/seller/update/${editProduct.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, price, image_url: image }),
      });

      alert("Product updated successfully");
      setEditProduct(null);
    } else {
      const res = await fetch("http://localhost:3000/api/seller/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, price, image_url: image }),
      });

      const data = await res.json();
      alert(data.message);
    }

    setName("");
    setPrice("");
    setImage("");
    fetchProducts();
  }

  function logout() {
    localStorage.removeItem("sellerToken");
    navigate("/seller/login");
  }

  return (
    <div style={{ padding: "30px" }}>
      <h2>Seller Dashboard</h2>
      <button onClick={logout}>Logout</button>

      <h3 style={{ marginTop: "25px" }}>
        {editProduct ? "Edit Product" : "Add Product"}
      </h3>

      {/* <input placeholder="Product Name" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="Price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
      <input placeholder="Image URL" value={image} onChange={(e) => setImage(e.target.value)} />
      <button onClick={addProduct}>{editProduct ? "Update Product" : "Add Product"}</button> */}

      <input
        placeholder="Product Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        placeholder="Price"
        type="number"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
      />
      <input
        placeholder="Image URL"
        value={image}
        onChange={(e) => setImage(e.target.value)}
      />

      {/* IMAGE PREVIEW HERE */}
      {image && (
        <img
          src={image}
          alt="preview"
          width="120"
          style={{
            marginTop: "10px",
            borderRadius: "8px",
            border: "1px solid #ccc",
          }}
        />
      )}

      <button onClick={addProduct}>
        {editProduct ? "Update Product" : "Add Product"}
      </button>

      <h3 style={{ marginTop: "30px" }}>Your Products</h3>

      {!Array.isArray(products) && <p>Loading...</p>}
      {Array.isArray(products) && products.length === 0 && (
        <p>No products added yet</p>
      )}

      {Array.isArray(products) &&
        products.map((p) => (
          <div
            key={p.id}
            style={{ borderBottom: "1px solid #ccc", padding: "10px" }}
          >
            <img src={p.image_url} width="80" style={{ marginRight: "10px" }} />
            {p.name} - ₹{p.price}
            <button
              onClick={() => startEdit(p)}
              style={{
                marginLeft: "10px",
                padding: "5px 10px",
                cursor: "pointer",
                background: "orange",
                color: "white",
                borderRadius: "6px",
              }}
            >
              Edit
            </button>
            <button
              onClick={() => deleteProduct(p.id)}
              style={{
                marginLeft: "10px",
                padding: "5px 10px",
                cursor: "pointer",
                background: "red",
                color: "white",
                borderRadius: "6px",
              }}
            >
              Delete
            </button>
            <button onClick={() => navigate("/seller/orders")}>
              View Orders
            </button>
          </div>
        ))}
    </div>
  );
}
