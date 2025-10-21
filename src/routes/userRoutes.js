const express = require("express");
const router = express.Router(); // Router con cho user

// Import controller
const {
  getUsersAPI,
  postCreateUserAPI,
  putUpdateUserAPI,
  deleteUserAPI,
  getUserByIdAPI, // Nếu có (đã wrap ở controller)
} = require("../controllers/userController");

// Routes user (basic CRUD, không middleware/validate tạm thời)
router.get("/", getUsersAPI); // GET /api/v1/users → Lấy list
router.get("/:id", getUserByIdAPI); // GET /api/v1/users/:id → Lấy 1 user

router.post("/", postCreateUserAPI); // POST /api/v1/users → Tạo user (validate ở service/controller)

router.put("/:id", putUpdateUserAPI); // PUT /api/v1/users/:id → Update

router.delete("/:id", deleteUserAPI); // DELETE /api/v1/users/:id → Xóa

module.exports = router; // Export router con – Mount ở app.js: app.use('/api/v1/users', thisRouter);
