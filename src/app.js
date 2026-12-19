require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const routes = require("./routes");
const errorHandler = require("./middleware/errorHandler");
const notFound = require("./middleware/notFound");
const AuthRout = require("./routes/authRoutes");
const CategoryRouts = require("./routes/categoryRoutes");
const ProductRouts = require("./routes/productRoutes");
const TableRouts = require("./routes/tableRoutes");
const OrderRouts = require("./routes/orderRoutes");
const StockRouts = require("./routes/inventoryRoutes");
const CartRouts = require("./routes/cartRoutes");
const ReportRouts = require("./routes/reportRoutes");
const PaymentRouts = require("./routes/paymentRoutes");
const CustomerRouts = require("./routes/customerRoutes");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api", AuthRout);
app.use("/api/category", CategoryRouts);
app.use("/api/product", ProductRouts);
app.use("/api/table", TableRouts);
app.use("/api/order", OrderRouts);
app.use("/api/inventory", StockRouts);
app.use("/api/cart", CartRouts);
app.use("/api/reports", ReportRouts);
app.use("/api/payment", PaymentRouts);
app.use("/api/customer" , CustomerRouts);

// Serve uploaded product images statically
app.use(
  "/uploads",
  express.static(path.join(process.cwd(), process.env.UPLOAD_DIR || "uploads")),
);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Coffee Management System API",
    data: { docs: "/api/health" },
  });
});

app.use("/api", routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
