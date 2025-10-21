"use strict";
const db = require("../models"); // Import models/index.js

// Tạo product mới (nhận data object, check bắt buộc, dùng snake_case fields)
const createNewProduct = async (data) => {
  const {
    name,
    description,
    price,
    stock,
    category,
    brand,
    size,
    color,
    images,
  } = data;

  // Check bắt buộc (name, description, price, stock, category)
  if (!name || !description || price == null || stock == null || !category) {
    throw new Error(
      "Thiếu thông tin bắt buộc: name, description, price, stock, category!"
    );
  }

  // Check stock >= 0
  if (stock < 0) {
    throw new Error("Stock phải >= 0!");
  }

  try {
    const newProduct = await db.Product.create({
      name,
      description,
      price,
      stock,
      category,
      brand: brand || null,
      size: size || null,
      color: color || null, // Array or null
      images: images || null, // Array or null
      // is_active: Model default true
    });

    return newProduct.get({ plain: true }); // Return plain object
  } catch (error) {
    console.log(">>> Lỗi tạo product:", error.message);
    throw error;
  }
};

// Lấy list products (pagination optional, filter active, include orderItems nếu cần)
const getProductList = async (options = {}) => {
  const { page = 1, limit = 10, category } = options; // THÊM: Category filter optional
  const offset = (page - 1) * limit;

  const where = { is_active: true }; // Filter active
  if (category) where.category = category;

  const products = await db.Product.findAll({
    where,
    attributes: { exclude: [] }, // Không exclude gì cho product
    include: [{ model: db.OrderItem, as: "orderItems" }], // Include orderItems (optional)
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [["created_at", "DESC"]], // Sort mới nhất
  });

  return products.map((product) => product.get({ plain: true }));
};

// Lấy product theo ID (filter active)
const getProductById = async (id) => {
  const product = await db.Product.findOne({
    where: { id, is_active: true },
    include: [{ model: db.OrderItem, as: "orderItems" }], // Include orderItems
  });

  if (!product) {
    throw new Error("Product không tồn tại!");
  }

  return product.get({ plain: true });
};

// Update product (nhận data object + id, check tồn tại)
const updateProductInfor = async (data, id) => {
  const product = await db.Product.findOne({ where: { id, is_active: true } });
  if (!product) {
    throw new Error("Product không tồn tại!");
  }

  // Validate nếu cần (ví dụ stock >= 0)
  if (data.stock !== undefined && data.stock < 0) {
    throw new Error("Stock phải >= 0!");
  }

  // Dùng instance.update để trigger hooks nếu có (product không có hook, nhưng consistent)
  await product.update(data);

  const updatedProduct = await db.Product.findByPk(id, {
    include: [{ model: db.OrderItem, as: "orderItems" }],
  });
  return updatedProduct.get({ plain: true });
};

// Xóa product (soft delete: set is_active: false, check tồn tại)
const deleteProduct = async (productId) => {
  const product = await db.Product.findOne({
    where: { id: productId, is_active: true },
  });
  if (!product) {
    throw new Error("Product không tồn tại hoặc đã bị xóa!");
  }

  await db.Product.update({ is_active: false }, { where: { id: productId } });
  return true;
};

module.exports = {
  createNewProduct,
  getProductList,
  getProductById,
  updateProductInfor,
  deleteProduct,
};
