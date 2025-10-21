const express = require("express");
const routerAPI = express.Router();

// Import routes con
const userRoutes = require("./userRoutes"); // Routes user
routerAPI.use("/users", userRoutes); // /api/v1/users → userRoutes

const productRoutes = require("./productRoutes");
routerAPI.use("/products", productRoutes);

const orderRoutes = require("./orderRoutes");
routerAPI.use("/orders", orderRoutes);

// Route test chính (giữ nguyên)
routerAPI.get("/", (req, res) => {
  return res.status(200).json("Hello world");
});

module.exports = routerAPI;
