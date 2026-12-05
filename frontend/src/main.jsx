
import React, {useEffect, useMemo, useState} from "react";
import {createRoot} from "react-dom/client";
import "./style.css";

const API = "http://localhost:5000/api";

const productImages = {
  "Wireless Headphones": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
  "Smart Watch": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
  "Running Shoes": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
  "Backpack": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
  "Coffee Mug": "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=600"
};

const fallbackImage = "https://placehold.co/600x400/eeeeee/333333?text=Product";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [category, setCategory] = useState("All");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`${API}/products`)
      .then(r => r.json())
      .then(setProducts)
      .catch(() => setMessage("Unable to load products"));
  }, []);

  const categories = [
    "All",
    ...new Set(products.map(p => p.category))
  ];

  const visible = category === "All"
    ? products
    : products.filter(p => p.category === category);

  const total = useMemo(
    () => cart.reduce((s, p) => s + p.price * p.quantity, 0),
    [cart]
  );

  const add = (product) => {
    setCart(c =>
      c.some(x => x._id === product._id)
        ? c.map(x =>
            x._id === product._id
              ? {...x, quantity: x.quantity + 1}
              : x
          )
        : [...c, {...product, quantity: 1}]
    );
    setMessage("Product added to cart!");
  };

  const increase = (id) => {
    setCart(c =>
      c.map(p =>
        p._id === id
          ? {...p, quantity: p.quantity + 1}
          : p
      )
    );
  };

  const decrease = (id) => {
    setCart(c =>
      c
        .map(p =>
          p._id === id
            ? {...p, quantity: p.quantity - 1}
            : p
        )
        .filter(p => p.quantity > 0)
    );
  };

  const remove = (id) => {
    setCart(c => c.filter(p => p._id !== id));
    setMessage("Product removed from cart");
  };

  const checkout = async () => {
    if (!cart.length) {
      setMessage("Cart is empty");
      return;
    }

    const customer = {
      name: "Demo Customer",
      email: "demo@example.com",
      address: "Demo Address"
    };

    try {
      const r = await fetch(`${API}/orders`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({customer, items: cart})
      });

      const data = await r.json();

      setMessage(
        r.ok
          ? `Order placed: ₹${data.total}`
          : data.message || "Order failed"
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
        <span>
          Cart: {cart.reduce((s, p) => s + p.quantity, 0)} items · ₹{total}
        </span>
      </header>

      <nav>
        {categories.map(c => (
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
          {visible.map(p => (
            <article className="card" key={p._id}>
              <img
                src={productImages[p.name] || p.image || fallbackImage}
                alt={p.name}
                onError={e => {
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
            cart.map(p => (
              <div key={p._id} className="cart-item">
                <h4>{p.name}</h4>
                <p>₹{p.price} × {p.quantity}</p>

                <button onClick={() => decrease(p._id)}>−</button>
                <strong> {p.quantity} </strong>
                <button onClick={() => increase(p._id)}>+</button>

                <button onClick={() => remove(p._id)}>
                  Remove
                </button>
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
