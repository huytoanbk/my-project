"use strict";
const productService = require("../services/productService");

// API: Tạo product mới (POST /api/v1/products)
const postCreateProductAPI = async (req, res) => {
  try {
    const { name, description, price, stock, category, ...rest } = req.body;
    // Validate cơ bản
    if (!name || !description || price == null || stock == null || !category) {
      return res.status(400).json({
        errCode: 1,
        message:
          "Missing required fields (name, description, price, stock, category)",
      });
    }

    const newProduct = await productService.createNewProduct({
      name,
      description,
      price,
      stock,
      category,
      ...rest, // brand, size, color, images
    });
    return res.status(201).json({
      errCode: 0,
      message: "Tạo product thành công!",
      data: newProduct,
    });
  } catch (error) {
    console.log(">>> Lỗi tạo product API:", error.message);
    return res.status(400).json({
      errCode: 1,
      message: error.message,
    });
  }
};

// API: Lấy tất cả products (GET /api/v1/products)
const getProductsAPI = async (req, res) => {
  try {
    const { page = 1, limit = 10, category } = req.query; // Pagination + filter category optional
    const productList = await productService.getProductList({
      page: parseInt(page),
      limit: parseInt(limit),
      category,
    });
    return res.status(200).json({
      errCode: 0,
      message: "Lấy danh sách products thành công!",
      data: productList, // Service đã filter active
    });
  } catch (error) {
    console.log(">>> Lỗi lấy products API:", error.message);
    return res.status(500).json({
      errCode: 3,
      message: "Lỗi server!",
    });
  }
};

// API: Lấy product theo ID (GET /api/v1/products/:id)
const getProductByIdAPI = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await productService.getProductById(id);
    return res.status(200).json({
      errCode: 0,
      message: "Lấy product thành công!",
      data: product, // Include orderItems nếu có
    });
  } catch (error) {
    console.log(">>> Lỗi lấy product by ID:", error.message);
    return res.status(404).json({
      errCode: 2,
      message: "Product not found",
    });
  }
};

// API: Update product (PUT /api/v1/products/:id)
const putUpdateProductAPI = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body; // { name, price, stock, ... }
    const updatedProduct = await productService.updateProductInfor(updates, id);
    return res.status(200).json({
      errCode: 0,
      message: "Update product thành công!",
      data: updatedProduct,
    });
  } catch (error) {
    console.log(">>> Lỗi update product API:", error.message);
    return res.status(400).json({
      errCode: 1,
      message: error.message,
    });
  }
};

// API: Xóa product (DELETE /api/v1/products/:id) – Soft delete
const deleteProductAPI = async (req, res) => {
  try {
    const { id } = req.params;
    await productService.deleteProduct(id);
    return res.status(200).json({
      errCode: 0,
      message: `Product with id = ${id} deleted successfully!`,
    });
  } catch (error) {
    console.log(">>> Lỗi xóa product API:", error.message);
    return res.status(400).json({
      errCode: 1,
      message: error.message,
    });
  }
};

module.exports = {
  postCreateProductAPI,
  getProductsAPI,
  getProductByIdAPI,
  putUpdateProductAPI,
  deleteProductAPI,
};
