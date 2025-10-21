const express = require("express");
const router = express.Router(); // Router con cho product

// Import controller
const {
  getProductsAPI,
  postCreateProductAPI,
  putUpdateProductAPI,
  deleteProductAPI,
  getProductByIdAPI,
} = require("../controllers/productController");

// Routes product (basic CRUD, không middleware tạm thời)
router.get("/", getProductsAPI); // GET /api/v1/products → Lấy list
router.get("/:id", getProductByIdAPI); // GET /api/v1/products/:id → Lấy 1 product

router.post("/", postCreateProductAPI); // POST /api/v1/products → Tạo product

router.put("/:id", putUpdateProductAPI); // PUT /api/v1/products/:id → Update

router.delete("/:id", deleteProductAPI); // DELETE /api/v1/products/:id → Xóa

module.exports = router; // Export – Mount ở apiRoutes.js: routerAPI.use("/products", productRoutes);
