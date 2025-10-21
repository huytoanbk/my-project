const express = require("express");
const router = express.Router();

// Import controller
const {
  getOrdersAPI,
  postCreateOrderAPI,
  putUpdateOrderAPI,
  deleteOrderAPI,
  getOrderByIdAPI,
} = require("../controllers/orderController");

// Routes order (basic CRUD)
router.get("/", getOrdersAPI); // GET /api/v1/orders → List
router.get("/:id", getOrderByIdAPI); // GET /api/v1/orders/:id → 1 order

router.post("/", postCreateOrderAPI); // POST /api/v1/orders → Tạo (với items)

router.put("/:id", putUpdateOrderAPI); // PUT /api/v1/orders/:id → Update status/notes

router.delete("/:id", deleteOrderAPI); // DELETE /api/v1/orders/:id → Soft delete

module.exports = router; // Mount ở apiRoutes.js: routerAPI.use("/orders", orderRoutes);
