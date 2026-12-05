const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", require("./auth"));

mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ecommerce_app")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err.message));

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    image: String,
    description: String,
    stock: { type: Number, default: 10 },
  },
  { timestamps: true },
);

const orderSchema = new mongoose.Schema(
  {
    customer: {
      name: String,
      email: String,
      address: String,
    },
    items: [
      {
        productId: mongoose.Schema.Types.ObjectId,
        name: String,
        price: Number,
        quantity: Number,
      },
    ],
    total: Number,
  },
  { timestamps: true },
);

const Product = mongoose.model("Product", productSchema);
const Order = mongoose.model("Order", orderSchema);

app.get("/", (req, res) => res.json({ message: "E-Commerce API is running" }));
app.get("/api/products", async (req, res) => {
  const filter = req.query.category ? { category: req.query.category } : {};
  res.json(await Product.find(filter).sort({ createdAt: -1 }));
});
app.post("/api/products", async (req, res) => {
  try {
    res.status(201).json(await Product.create(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
app.post("/api/orders", async (req, res) => {
  try {
    const { customer, items } = req.body;
    if (!customer?.name || !customer?.email || !items?.length)
      return res
        .status(400)
        .json({ message: "Customer details and items are required" });
    const total = items.reduce(
      (sum, i) => sum + Number(i.price) * Number(i.quantity),
      0,
    );
    res.status(201).json(await Order.create({ customer, items, total }));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

app.listen(process.env.PORT || 5000, () =>
  console.log("API running on port 5000"),
);
