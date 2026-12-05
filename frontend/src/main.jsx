import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const productImages = {
  "Wireless Headphones":
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
  "Smart Watch":
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
  "Running Shoes":
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
  Backpack: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
  "Coffee Mug":
    "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=600",
};

const fallbackImage = "https://placehold.co/600x400/eeeeee/333333?text=Product";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [category, setCategory] = useState("All");
  const [message, setMessage] = useState("");

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("shopkart_user")) || null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    () => localStorage.getItem("shopkart_token") || "",
  );

  const [authMode, setAuthMode] = useState("login");
  const [showAuth, setShowAuth] = useState(false);
  const [authData, setAuthData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [authMessage, setAuthMessage] = useState("");

  useEffect(() => {
    fetch(`${API}/products`)
      .then((r) => r.json())
      .then(setProducts)
      .catch(() => setMessage("Unable to load products"));
  }, []);

  const categories = ["All", ...new Set(products.map((p) => p.category))];

  const visible =
    category === "All"
      ? products
      : products.filter((p) => p.category === category);

  const total = useMemo(
    () => cart.reduce((s, p) => s + p.price * p.quantity, 0),
    [cart],
  );

  const add = (product) => {
    setCart((c) =>
      c.some((x) => x._id === product._id)
        ? c.map((x) =>
            x._id === product._id ? { ...x, quantity: x.quantity + 1 } : x,
          )
        : [...c, { ...product, quantity: 1 }],
    );
    setMessage("Product added to cart!");
  };

  const increase = (id) => {
    setCart((c) =>
      c.map((p) => (p._id === id ? { ...p, quantity: p.quantity + 1 } : p)),
    );
  };

  const decrease = (id) => {
    setCart((c) =>
      c
        .map((p) => (p._id === id ? { ...p, quantity: p.quantity - 1 } : p))
        .filter((p) => p.quantity > 0),
    );
  };

  const remove = (id) => {
    setCart((c) => c.filter((p) => p._id !== id));
    setMessage("Product removed from cart");
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthMessage("Please wait...");

    const endpoint = authMode === "signup" ? "signup" : "login";

    try {
      const response = await fetch(`${API}/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(authData),
      });

      const data = await response.json();

      if (!response.ok) {
        setAuthMessage(data.message || "Authentication failed");
        return;
      }

      if (authMode === "signup") {
        setAuthMessage("Account created! Please login.");
        setAuthMode("login");
        setAuthData({ name: "", email: authData.email, password: "" });
        return;
      }

      localStorage.setItem("shopkart_token", data.token);
      localStorage.setItem("shopkart_user", JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);
      setShowAuth(false);
      setAuthData({ name: "", email: "", password: "" });
      setAuthMessage("");
      setMessage(`Welcome, ${data.user.name}!`);
    } catch {
      setAuthMessage("Server connection failed");
    }
  };

  const logout = () => {
    localStorage.removeItem("shopkart_token");
    localStorage.removeItem("shopkart_user");
    setToken("");
    setUser(null);
    setMessage("You have logged out");
  };

  const checkout = async () => {
    if (!cart.length) {
      setMessage("Cart is empty");
      return;
    }

    const customer = {
      name: user?.name || "Demo Customer",
      email: user?.email || "demo@example.com",
      address: "Demo Address",
    };

    try {
      const r = await fetch(`${API}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer, items: cart }),
      });

      const data = await r.json();

      setMessage(
        r.ok ? `Order placed: ₹${data.total}` : data.message || "Order failed",
      );

      if (r.ok) setCart([]);
    } catch {
      setMessage("Server connection failed");
    }
  };

  return (
    <div className="app">
      <header>
        <h1>ShopKart</h1>

        <div className="header-right">
          <span>
            Cart: {cart.reduce((s, p) => s + p.quantity, 0)} items · ₹{total}
          </span>

          {user ? (
            <>
              <span>Hi, {user.name}</span>
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <button
              onClick={() => {
                setShowAuth(true);
                setAuthMode("login");
                setAuthMessage("");
              }}
            >
              Login / Signup
            </button>
          )}
        </div>
      </header>

      {showAuth && (
        <div className="auth-overlay">
          <div className="auth-box">
            <button className="close-btn" onClick={() => setShowAuth(false)}>
              ✕
            </button>

            <h2>{authMode === "login" ? "Welcome Back!" : "Create Account"}</h2>
            <p className="auth-subtitle">
              {authMode === "login"
                ? "Login to your ShopKart account"
                : "Join ShopKart today"}
            </p>

            <div className="auth-tabs">
              <button
                className={authMode === "login" ? "selected" : ""}
                onClick={() => {
                  setAuthMode("login");
                  setAuthMessage("");
                }}
              >
                Login
              </button>

              <button
                className={authMode === "signup" ? "selected" : ""}
                onClick={() => {
                  setAuthMode("signup");
                  setAuthMessage("");
                }}
              >
                Signup
              </button>
            </div>

            <form onSubmit={handleAuth}>
              {authMode === "signup" && (
                <input
                  type="text"
                  placeholder="Full Name"
                  value={authData.name}
                  onChange={(e) =>
                    setAuthData({ ...authData, name: e.target.value })
                  }
                  required
                />
              )}

              <input
                type="email"
                placeholder="Email Address"
                value={authData.email}
                onChange={(e) =>
                  setAuthData({ ...authData, email: e.target.value })
                }
                required
              />

              <input
                type="password"
                placeholder="Password (minimum 6 characters)"
                value={authData.password}
                onChange={(e) =>
                  setAuthData({ ...authData, password: e.target.value })
                }
                minLength={6}
                required
              />

              <button type="submit" className="auth-submit">
                {authMode === "login" ? "Login" : "Create Account"}
              </button>
            </form>

            {authMessage && <p className="auth-message">{authMessage}</p>}

            <p className="switch-auth">
              {authMode === "login"
                ? "Don't have an account?"
                : "Already have an account?"}
              <button
                onClick={() => {
                  setAuthMode(authMode === "login" ? "signup" : "login");
                  setAuthMessage("");
                }}
              >
                {authMode === "login" ? "Signup" : "Login"}
              </button>
            </p>
          </div>
        </div>
      )}

      <nav>
        {categories.map((c) => (
          <button
            key={c}
            className={category === c ? "active" : ""}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </nav>

      <main>
        <section className="grid">
          {visible.map((p) => (
            <article className="card" key={p._id}>
              <img
                src={productImages[p.name] || p.image || fallbackImage}
                alt={p.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = fallbackImage;
                }}
              />
              <h3>{p.name}</h3>
              <small>{p.category}</small>
              <p>{p.description}</p>
              <strong>₹{p.price}</strong>
              <button onClick={() => add(p)}>Add to cart</button>
            </article>
          ))}
        </section>

        <aside>
          <h2>Shopping Cart</h2>

          {cart.length === 0 ? (
            <p>No products in cart</p>
          ) : (
            cart.map((p) => (
              <div key={p._id} className="cart-item">
                <h4>{p.name}</h4>
                <p>
                  ₹{p.price} × {p.quantity}
                </p>
                <button onClick={() => decrease(p._id)}>−</button>
                <strong> {p.quantity} </strong>
                <button onClick={() => increase(p._id)}>+</button>
                <button onClick={() => remove(p._id)}>Remove</button>
              </div>
            ))
          )}

          <hr />
          <h3>Total: ₹{total}</h3>
          <button onClick={checkout}>Place Order</button>
          {message && <p>{message}</p>}
        </aside>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
