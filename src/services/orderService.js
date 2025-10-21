"use strict";
const db = require("../models"); // Import models/index.js
const { Sequelize } = db; // Để literal trong transaction

// Tạo order mới (nhận data với items array, tạo Order + OrderItems, tính total, check stock, transaction atomic)
const createNewOrder = async (data) => {
  const { user_id, items, shipping_address, payment_method, notes } = data; // items = [{ product_id, quantity }]

  // Check bắt buộc (user_id, items, shipping_address, payment_method)
  if (!user_id || !items || !shipping_address || !payment_method) {
    throw new Error(
      "Thiếu thông tin bắt buộc: user_id, items, shipping_address, payment_method!"
    );
  }
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Items phải là array không rỗng!");
  }

  const transaction = await db.sequelize.transaction(); // Atomic để an toàn
  try {
    let totalAmount = 0;

    // Tạo order trước (status pending default)
    const order = await db.Order.create(
      {
        user_id,
        total_amount: 0, // Tạm 0, update sau
        shipping_address,
        payment_method,
        notes: notes || null,
      },
      { transaction }
    );

    // Tạo items và tính total (check stock)
    for (const item of items) {
      const { product_id, quantity } = item;
      if (!product_id || quantity < 1) {
        throw new Error(`Invalid item: product_id and quantity >= 1 required!`);
      }

      const product = await db.Product.findByPk(product_id, { transaction });
      if (!product || !product.is_active) {
        throw new Error(`Product ${product_id} not found or inactive!`);
      }
      if (!product.hasStock(quantity)) {
        throw new Error(`Insufficient stock for product ${product_id}!`);
      }

      const orderItem = await db.OrderItem.create(
        {
          order_id: order.id,
          product_id,
          quantity,
          price_at_time: product.price, // Snapshot giá lúc tạo
        },
        { transaction }
      );

      totalAmount += orderItem.getSubtotal(); // Từ method model
    }

    // Update total_amount
    await order.update({ total_amount: totalAmount }, { transaction });

    await transaction.commit(); // Commit nếu OK

    // Return order với items include
    const fullOrder = await db.Order.findByPk(order.id, {
      include: [
        {
          model: db.OrderItem,
          as: "items",
          include: [{ model: db.Product, as: "product" }],
        },
        { model: db.User, as: "user" }, // Optional
      ],
    });

    return fullOrder.get({ plain: true });
  } catch (error) {
    await transaction.rollback(); // Rollback nếu lỗi
    console.log(">>> Lỗi tạo order:", error.message);
    throw error;
  }
};

// Lấy list orders (pagination, filter status/user_id, include items/products)
const getOrderList = async (options = {}) => {
  const { page = 1, limit = 10, status, user_id } = options;
  const offset = (page - 1) * limit;

  const where = {};
  if (status) where.status = status;
  if (user_id) where.user_id = user_id;

  const orders = await db.Order.findAll({
    where,
    attributes: { exclude: [] },
    include: [
      {
        model: db.OrderItem,
        as: "items",
        include: [{ model: db.Product, as: "product" }],
      },
      { model: db.User, as: "user" },
    ],
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [["created_at", "DESC"]],
  });

  return orders.map((order) => order.get({ plain: true }));
};

// Lấy order theo ID (include items/products/user)
const getOrderById = async (id) => {
  const order = await db.Order.findOne({
    where: { id },
    include: [
      {
        model: db.OrderItem,
        as: "items",
        include: [{ model: db.Product, as: "product" }],
      },
      { model: db.User, as: "user" },
    ],
  });

  if (!order) {
    throw new Error("Order không tồn tại!");
  }

  return order.get({ plain: true });
};

// Update order (ví dụ status, notes – check tồn tại, transaction nếu cần)
const updateOrderInfor = async (data, id) => {
  const order = await db.Order.findOne({ where: { id } });
  if (!order) {
    throw new Error("Order không tồn tại!");
  }

  // Validate nếu cần (ví dụ status enum)
  if (
    data.status &&
    !["pending", "confirmed", "shipped", "delivered", "cancelled"].includes(
      data.status
    )
  ) {
    throw new Error("Invalid status!");
  }

  // Nếu update status = "confirmed", trừ stock (business logic)
  if (data.status === "confirmed") {
    const items = await db.OrderItem.findAll({
      where: { order_id: id },
      include: { model: db.Product },
    });
    for (const item of items) {
      item.product.stock -= item.quantity; // Trừ stock
      await item.product.save(); // Save product
    }
  }

  await order.update(data); // Instance update

  const updatedOrder = await db.Order.findByPk(id, {
    include: [
      {
        model: db.OrderItem,
        as: "items",
        include: [{ model: db.Product, as: "product" }],
      },
      { model: db.User, as: "user" },
    ],
  });
  return updatedOrder.get({ plain: true });
};

// Xóa order (soft delete: is_active false, cascade xóa OrderItems)
const deleteOrder = async (orderId) => {
  const order = await db.Order.findOne({ where: { id: orderId } });
  if (!order) {
    throw new Error("Order không tồn tại hoặc đã bị xóa!");
  }

  const transaction = await db.sequelize.transaction();
  try {
    await db.OrderItem.destroy({ where: { order_id: orderId }, transaction }); // Xóa items liên quan
    await order.update({ is_active: false }, { transaction }); // Soft delete order
    await transaction.commit();
    return true;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

module.exports = {
  createNewOrder,
  getOrderList,
  getOrderById,
  updateOrderInfor,
  deleteOrder,
};
