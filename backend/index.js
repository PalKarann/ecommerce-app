require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// DB CONNECTION
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("Backend API is running...");
});


//    PUBLIC PRODUCT APIs (Customer)
// app.get("/api/products", async (req, res) => {
//   try {
//     const [rows] = await pool.query("SELECT * FROM products");
//     res.json(rows);
//   } catch {
//     res.status(500).json({ message: "Server error" });
//   }
// });

// app.get("/api/products/:id", async (req, res) => {
//   try {
//     const [rows] = await pool.query("SELECT * FROM products WHERE id = ?", [
//       req.params.id,
//     ]);
//     if (!rows.length) return res.status(404).json({ message: "Product not found" });
//     res.json(rows[0]);
//   } catch {
//     res.status(500).json({ message: "Server error" });
//   }
// });
app.get("/api/products", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;  // if no page param, default 1
    const limit = 10;                            // 10 products per page
    const offset = (page - 1) * limit;

    const [products] = await pool.query(
      "SELECT * FROM products LIMIT ? OFFSET ?",
      [limit, offset]
    );

    const [[{ count }]] = await pool.query(
      "SELECT COUNT(*) AS count FROM products"
    );

    res.json({
      products,
      total: count,
      page,
      totalPages: Math.ceil(count / limit),
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/products/:id", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM products WHERE id = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});


//    AUTH MIDDLEWARE
function authSeller(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.sellerId = decoded.id;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

function authCustomer(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "customer") return res.status(403).json({ message: "Access denied" });
    req.customerId = decoded.id;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

function authAdmin(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "admin") return res.status(403).json({ message: "Access denied" });
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
}


//    CUSTOMER AUTH
app.post("/api/customer/signup", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: "All fields required" });

  try {
    const [check] = await pool.query("SELECT id FROM customers WHERE email = ?", [email]);
    if (check.length) return res.status(400).json({ message: "Email already registered" });

    const hash = await bcrypt.hash(password, 10);

    await pool.query("INSERT INTO customers (name, email, password_hash) VALUES (?, ?, ?)", [
      name,
      email,
      hash,
    ]);

    res.json({ message: "Signup successful" });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/customer/login", async (req, res) => {
  const { email, password } = req.body;

  const [rows] = await pool.query("SELECT * FROM customers WHERE email = ?", [email]);
  const customer = rows[0];
  if (!customer) return res.status(400).json({ message: "Invalid email or password" });

  const match = await bcrypt.compare(password, customer.password_hash);
  if (!match) return res.status(400).json({ message: "Invalid email or password" });

  const token = jwt.sign({ id: customer.id, role: "customer" }, process.env.JWT_SECRET, {
    expiresIn: "4h",
  });

  res.json({ token });
});

app.get("/api/customer/profile", authCustomer, async (req, res) => {
  const [rows] = await pool.query(
    "SELECT id, name, email, created_at FROM customers WHERE id = ?",
    [req.customerId]
  );
  res.json(rows[0]);
});

app.post("/api/customer/checkout", authCustomer, async (req, res) => {
  const { cart } = req.body; // cart will contain array: [{ id, price, quantity }, ...]

  if (!cart || cart.length === 0) {
    return res.status(400).json({ message: "Cart is empty" });
  }

  try {
    // 1️⃣ Calculate total
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // 2️⃣ Insert into orders table
    const [orderResult] = await pool.query(
      "INSERT INTO orders (customer_id, total) VALUES (?, ?)",
      [req.customerId, total]
    );

    const orderId = orderResult.insertId;

    // 3️⃣ Insert each item into order_items
    const values = cart.map(item => [
      orderId,
      item.id,
      item.quantity,
      item.price
    ]);

    await pool.query(
      "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ?",
      [values]
    );

    res.json({ message: "Order placed successfully", orderId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while placing order" });
  }
});

// CUSTOMER GET ALL ORDERS
app.get("/api/customer/orders", authCustomer, async (req, res) => {
  try {
    const [orders] = await pool.query(
      "SELECT * FROM orders WHERE customer_id = ? ORDER BY id DESC",
      [req.customerId]
    );

    for (let order of orders) {
      const [items] = await pool.query(
        `SELECT oi.*, p.name, p.image_url 
         FROM order_items oi 
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?`,
        [order.id]
      );
      order.items = items; // attach items to each order
    }

    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});



//    SELLER AUTH + PRODUCT MGMT
app.post("/api/seller/login", async (req, res) => {
  const { email, password } = req.body;

  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
  const user = rows[0];
  if (!user) return res.status(400).json({ message: "Invalid email or password" });

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) return res.status(400).json({ message: "Invalid email or password" });

  const token = jwt.sign({ id: user.id, role: "seller" }, process.env.JWT_SECRET, { expiresIn: "2h" });
  res.json({ token });
});

// seller products
app.get("/api/seller/products", authSeller, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM products WHERE seller_id = ?", [req.sellerId]);
  res.json(rows);
});

app.post("/api/seller/add", authSeller, async (req, res) => {
  const { name, price, image_url } = req.body;
  await pool.query(
    "INSERT INTO products (name, price, image_url, seller_id) VALUES (?, ?, ?, ?)",
    [name, price, image_url, req.sellerId]
  );
  res.json({ message: "Product added" });
});

app.put("/api/seller/update/:id", authSeller, async (req, res) => {
  const { name, price, image_url } = req.body;
  await pool.query(
    "UPDATE products SET name=?, price=?, image_url=? WHERE id=? AND seller_id=?",
    [name, price, image_url, req.params.id, req.sellerId]
  );
  res.json({ message: "Product updated" });
});

app.delete("/api/seller/delete/:id", authSeller, async (req, res) => {
  await pool.query("DELETE FROM products WHERE id=? AND seller_id=?", [
    req.params.id,
    req.sellerId,
  ]);
  res.json({ message: "Product deleted" });
});

// Get orders of logged-in seller
app.get("/api/seller/orders", authSeller, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
        orders.id AS order_id,
        orders.created_at,
        order_items.quantity,
        order_items.price,
        products.name AS product_name,
        customers.name AS customer_name,
        customers.email AS customer_email
      FROM orders
      JOIN order_items ON orders.id = order_items.order_id
      JOIN products ON order_items.product_id = products.id
      JOIN customers ON orders.customer_id = customers.id
      WHERE products.seller_id = ?
      ORDER BY orders.created_at DESC`,
      [req.sellerId]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});



//   ADMIN PANEL
app.post("/api/admin/login", (req, res) => {
  const { email, password } = req.body;
  if (email === "admin@site.com" && password === "admin123") {
    const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, { expiresIn: "4h" });
    return res.json({ token });
  }
  res.status(400).json({ message: "Invalid admin credentials" });
});

app.get("/api/admin/products", authAdmin, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM products");
  res.json(rows);
});

app.get("/api/admin/sellers", authAdmin, async (req, res) => {
  const [rows] = await pool.query("SELECT id, name, email FROM users");
  res.json(rows);
});

app.delete("/api/admin/delete-product/:id", authAdmin, async (req, res) => {
  await pool.query("DELETE FROM products WHERE id = ?", [req.params.id]);
  res.json({ message: "Product deleted" });
});

app.delete("/api/admin/delete-seller/:id", authAdmin, async (req, res) => {
  await pool.query("DELETE FROM users WHERE id = ?", [req.params.id]);
  res.json({ message: "Seller deleted" });
});

// ADMIN — Get all orders with seller + customer + items info
app.get("/api/admin/orders", authAdmin, async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT 
        orders.id AS order_id,
        orders.total,
        orders.created_at,
        customers.name AS customer_name,
        customers.email AS customer_email
      FROM orders
      JOIN customers ON orders.customer_id = customers.id
      ORDER BY orders.id DESC`
    );

    // attach products to each order
    for (let order of orders) {
      const [items] = await pool.query(
        `SELECT 
          order_items.quantity,
          order_items.price,
          products.name AS product_name,
          users.name AS seller_name
        FROM order_items
        JOIN products ON order_items.product_id = products.id
        JOIN users ON products.seller_id = users.id
        WHERE order_items.order_id = ?`,
        [order.order_id]
      );
      order.items = items;
    }

    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


//   START SERVER
const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
