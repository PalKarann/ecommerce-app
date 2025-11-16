import { useEffect, useState } from "react";
import { Routes, Route, useNavigate, useParams } from "react-router-dom";
import { addToCart, getCart, saveCart } from "./cart";
import SellerLogin from "./seller/SellerLogin";
import SellerDashboard from "./seller/SellerDashboard";
import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import CustomerSignup from "./customer/CustomerSignup";
import CustomerLogin from "./customer/CustomerLogin";
import CustomerProfile from "./customer/CustomerProfile";
import CustomerOrders from "./customer/CustomerOrders";
import SellerOrders from "./seller/SellerOrders";
import AdminOrders from "./admin/AdminOrders";
import ProtectedCustomer from "./protected/ProtectedCustomer";
import ProtectedSeller from "./protected/ProtectedSeller";
import ProtectedAdmin from "./protected/ProtectedAdmin";
import CustomerOrderDetails from "./customer/CustomerOrderDetails";

// ----------HOME-----------------
// function Home() {
//   const [products, setProducts] = useState([]);
//   const navigate = useNavigate();

//   useEffect(() => {
//     fetch("http://localhost:3000/api/products")
//       .then((res) => res.json())
//       .then((data) => setProducts(data));
//   }, []);

//   return (
//     <div
//       style={{
//         padding: "25px",
//         fontFamily: "sans-serif",
//         position: "relative",
//       }}
//     >
//       <h1>🛍 Product Store</h1>
//       <p>Customer can view all products here</p>

//       {/* Cart button */}
//       <button
//         onClick={() => navigate("/cart")}
//         style={{
//           position: "absolute",
//           top: "30px",
//           right: "30px",
//           padding: "10px 15px",
//           cursor: "pointer",
//           borderRadius: "8px",
//           fontSize: "16px",
//         }}
//       >
//         🛒 Cart
//       </button>

//       <div
//         style={{
//           display: "flex",
//           flexWrap: "wrap",
//           gap: "20px",
//           marginTop: "30px",
//         }}
//       >
//         {products.map((p) => (
//           <div
//             key={p.id}
//             style={{
//               border: "1px solid #ccc",
//               padding: "15px",
//               width: "220px",
//               borderRadius: "8px",
//             }}
//           >
//             <img
//               src={p.image_url}
//               alt={p.name}
//               style={{
//                 width: "100%",
//                 height: "150px",
//                 objectFit: "cover",
//                 borderRadius: "8px",
//               }}
//             />
//             <h3>{p.name}</h3>
//             <p>₹{p.price}</p>
//             <button
//               onClick={() => navigate(`/product/${p.id}`)}
//               style={{ marginTop: "10px", width: "100%", padding: "8px" }}
//             >
//               View Product
//             </button>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

//____new home----
function Home() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  async function loadProducts(p) {
    const res = await fetch(`http://localhost:3000/api/products?page=${p}`);
    const data = await res.json();
    setProducts(data.products);
    setTotalPages(data.totalPages);
    setPage(data.page);
  }

  useEffect(() => {
    loadProducts(1);
  }, []);

  return (
    <div style={{ padding: "25px", fontFamily: "sans-serif", position: "relative" }}>
      <h1>🛍 Product Store</h1>
      <p>Customer can view all products here</p>

      {/* carrt */}
      <button
  onClick={() => navigate("/cart")}
  style={{
    position: "absolute",
    top: "30px",
    right: "30px",
    padding: "10px 15px",
    cursor: "pointer",
    borderRadius: "8px",
    fontSize: "16px",
  }}
>
  🛒 Cart
</button>


      {/* PAGINATION BUTTONS */}
      <div style={{ marginBottom: "15px" }}>
        <button disabled={page === 1} onClick={() => loadProducts(page - 1)}>⬅ Prev</button>
        <span style={{ margin: "0 10px" }}>Page {page} of {totalPages}</span>
        <button disabled={page === totalPages} onClick={() => loadProducts(page + 1)}>Next ➡</button>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", marginTop: "20px" }}>
        {products.map((p) => (
          <div
            key={p.id}
            style={{
              border: "1px solid #ccc",
              padding: "15px",
              width: "220px",
              borderRadius: "8px",
            }}
          >
            <img
              src={p.image_url}
              alt={p.name}
              style={{
                width: "100%",
                height: "150px",
                objectFit: "cover",
                borderRadius: "8px",
              }}
            />
            <h3>{p.name}</h3>
            <p>₹{p.price}</p>
            <button
              onClick={() => navigate(`/product/${p.id}`)}
              style={{ marginTop: "10px", width: "100%", padding: "8px" }}
            >
              View Product
            </button>
          </div>
        ))}
      </div>

      {/* Pagination Buttons Below also */}
      <div style={{ marginTop: "15px" }}>
        <button disabled={page === 1} onClick={() => loadProducts(page - 1)}>⬅ Prev</button>
        <span style={{ margin: "0 10px" }}>Page {page} of {totalPages}</span>
        <button disabled={page === totalPages} onClick={() => loadProducts(page + 1)}>Next ➡</button>
      </div>
    </div>
  );
}


// --------------------- PRODUCT DETAILS ---------------
function ProductDetails({ id }) {
  const [product, setProduct] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`http://localhost:3000/api/products/${id}`)
      .then((res) => res.json())
      .then((data) => setProduct(data));
  }, [id]);

  if (!product) return <h2 style={{ padding: "25px" }}>Loading...</h2>;

  return (
    <div style={{ padding: "25px" }}>
      <button onClick={() => navigate(-1)}>⬅ Back</button>
      <h1>{product.name}</h1>
      <img
        src={product.image_url}
        alt={product.name}
        style={{
          width: "400px",
          borderRadius: "10px",
          margin: "20px 0",
        }}
      />
      <h2>₹{product.price}</h2>

      <button
        onClick={() => {
          addToCart(product);
          alert("Added to cart!");
        }}
        style={{
          marginTop: "20px",
          padding: "12px 22px",
          cursor: "pointer",
          borderRadius: "7px",
        }}
      >
        Add to Cart
      </button>
    </div>
  );
}

// --------------------- Cart oage---
function CartPage() {
  const [cart, setCart] = useState(getCart());

  function updateQuantity(id, change) {
    const newCart = cart
      .map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + change } : item
      )
      .filter((item) => item.quantity > 0);

    saveCart(newCart);
    setCart(newCart);
  }

  function removeItem(id) {
    const newCart = cart.filter((item) => item.id !== id);
    saveCart(newCart);
    setCart(newCart);
  }

  async function checkout() {
    const token = localStorage.getItem("customerToken");

    if (!token) {
      alert("Please login as customer to place order");
      return;
    }

    const res = await fetch("http://localhost:3000/api/customer/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ cart }),
    });

    const data = await res.json();
    alert(data.message);

    if (data.message === "Order placed successfully") {
      saveCart([]);
      setCart([]);
    }
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div style={{ padding: "25px" }}>
      <h1>Your Cart</h1>
      {cart.length === 0 && <p>Cart is empty</p>}

      {cart.map((item) => (
        <div key={item.id} style={{ marginBottom: "20px" }}>
          <h3>{item.name}</h3>
          <p>Price: ₹{item.price}</p>
          <p>Qty: {item.quantity}</p>

          <button onClick={() => updateQuantity(item.id, 1)}>+</button>
          <button onClick={() => updateQuantity(item.id, -1)}>-</button>
          <button onClick={() => removeItem(item.id)}>Remove</button>
        </div>
      ))}

      {cart.length > 0 && <h2>Total: ₹{total}</h2>}

      {cart.length > 0 && (
        <button
          onClick={checkout}
          style={{
            marginTop: "20px",
            padding: "12px 22px",
            cursor: "pointer",
            borderRadius: "7px",
            background: "green",
            color: "white",
          }}
        >
          🧾 Checkout
        </button>
      )}
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/product/:id" element={<RouteWrapper />} />
      <Route path="/cart" element={<CartPage />} />

      <Route path="/seller/login" element={<SellerLogin />} />
      <Route path="/seller/dashboard" element={<SellerDashboard />} />

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />

      <Route path="/customer/signup" element={<CustomerSignup />} />
      <Route path="/customer/login" element={<CustomerLogin />} />
      <Route path="/customer/profile" element={<CustomerProfile />} />
      <Route path="/customer/order/:id" element={<CustomerOrderDetails />} />

      <Route path="/customer/orders" element={<CustomerOrders />} />

      <Route path="/seller/orders" element={<SellerOrders />} />

      <Route path="/admin/orders" element={<AdminOrders />} />

      <Route
        path="/seller/dashboard"
        element={
          <ProtectedSeller>
            <SellerDashboard />
          </ProtectedSeller>
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedAdmin>
            <AdminDashboard />
          </ProtectedAdmin>
        }
      />

      <Route
        path="/customer/profile"
        element={
          <ProtectedCustomer>
            <CustomerProfile />
          </ProtectedCustomer>
        }
      />

      <Route
        path="/customer/orders"
        element={
          <ProtectedCustomer>
            <CustomerOrders />
          </ProtectedCustomer>
        }
      />

      <Route
        path="/seller/orders"
        element={
          <ProtectedSeller>
            <SellerOrders />
          </ProtectedSeller>
        }
      />
    </Routes>
  );
}

// Extract product ID from URL
function RouteWrapper() {
  const { id } = useParams();
  return <ProductDetails id={id} />;
}
