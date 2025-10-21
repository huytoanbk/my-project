"use strict";
const orderService = require("../services/orderService");

// API: Tạo order mới (POST /api/v1/orders)
const postCreateOrderAPI = async (req, res) => {
  try {
    const { user_id, items, shipping_address, payment_method, notes } =
      req.body;
    if (!user_id || !items || !shipping_address || !payment_method) {
      return res.status(400).json({
        errCode: 1,
        message:
          "Missing required fields (user_id, items, shipping_address, payment_method)",
      });
    }

    const newOrder = await orderService.createNewOrder({
      user_id,
      items, // Array [{ product_id, quantity }]
      shipping_address,
      payment_method,
      notes,
    });
    return res.status(201).json({
      errCode: 0,
      message: "Tạo order thành công!",
      data: newOrder, // Include items/products
    });
  } catch (error) {
    console.log(">>> Lỗi tạo order API:", error.message);
    return res.status(400).json({
      errCode: 1,
      message: error.message,
    });
  }
};

// API: Lấy tất cả orders (GET /api/v1/orders)
const getOrdersAPI = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, user_id } = req.query;
    const orderList = await orderService.getOrderList({
      page: parseInt(page),
      limit: parseInt(limit),
      status,
      user_id,
    });
    return res.status(200).json({
      errCode: 0,
      message: "Lấy danh sách orders thành công!",
      data: orderList,
    });
  } catch (error) {
    console.log(">>> Lỗi lấy orders API:", error.message);
    return res.status(500).json({
      errCode: 3,
      message: "Lỗi server!",
    });
  }
};

// API: Lấy order theo ID (GET /api/v1/orders/:id)
const getOrderByIdAPI = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await orderService.getOrderById(id);
    return res.status(200).json({
      errCode: 0,
      message: "Lấy order thành công!",
      data: order, // Include items/products/user
    });
  } catch (error) {
    console.log(">>> Lỗi lấy order by ID:", error.message);
    return res.status(404).json({
      errCode: 2,
      message: "Order not found",
    });
  }
};

// API: Update order (PUT /api/v1/orders/:id)
const putUpdateOrderAPI = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body; // { status, notes, ... }
    const updatedOrder = await orderService.updateOrderInfor(updates, id);
    return res.status(200).json({
      errCode: 0,
      message: "Update order thành công!",
      data: updatedOrder,
    });
  } catch (error) {
    console.log(">>> Lỗi update order API:", error.message);
    return res.status(400).json({
      errCode: 1,
      message: error.message,
    });
  }
};

// API: Xóa order (DELETE /api/v1/orders/:id) – Soft delete
const deleteOrderAPI = async (req, res) => {
  try {
    const { id } = req.params;
    await orderService.deleteOrder(id);
    return res.status(200).json({
      errCode: 0,
      message: `Order with id = ${id} deleted successfully!`,
    });
  } catch (error) {
    console.log(">>> Lỗi xóa order API:", error.message);
    return res.status(400).json({
      errCode: 1,
      message: error.message,
    });
  }
};

module.exports = {
  postCreateOrderAPI,
  getOrdersAPI,
  getOrderByIdAPI,
  putUpdateOrderAPI,
  deleteOrderAPI,
};
