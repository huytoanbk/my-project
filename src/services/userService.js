"use strict";
const bcrypt = require("bcryptjs"); // BỎ: Không cần salt/hash ở service nữa, model User tự handle hook beforeCreate
const db = require("../models"); // Import models/index.js (OK)

const salt = bcrypt.genSaltSync(10); // BỎ: Không dùng nữa

// BỎ: hashUserPassword – Model tự hash

// SỬA: Tạo user mới (nhận data object, check bắt buộc/unique, dùng snake_case fields, để model tự hash/default role/is_active)
const createNewUser = async (data) => {
  const {
    email,
    password,
    first_name, // SỬA: snake_case, khớp model
    last_name, // SỬA: snake_case
    phone_number, // SỬA: snake_case
    address,
    gender,
    date_of_birth,
    avatar,
  } = data;

  // SỬA: Check bắt buộc (thêm phone_number optional, nhưng email/password/first_name/last_name bắt buộc)
  if (!email || !password || !first_name || !last_name) {
    throw new Error(
      "Thiếu thông tin bắt buộc: email, password, first_name, last_name!"
    );
  }

  // SỬA: Check email unique (dùng where)
  const existingUser = await db.User.findOne({ where: { email } });
  if (existingUser) {
    throw new Error("Email đã tồn tại!");
  }

  try {
    // SỬA: Không hash thủ công, để model hook handle. Pass fields optional với null nếu không có
    const newUser = await db.User.create({
      email,
      password, // Model tự hash
      first_name,
      last_name,
      phone_number: phone_number || null,
      address: address || null,
      gender: gender || null,
      date_of_birth: date_of_birth ? new Date(date_of_birth) : null,
      avatar: avatar || null,
      // role/is_active: Model defaultValue sẽ handle
    });

    // SỬA: Return plain object, exclude password (consistent với controller)
    const { password: _, ...userData } = newUser.get({ plain: true });
    return userData;
  } catch (error) {
    console.log(">>> Lỗi tạo user:", error.message);
    throw error;
  }
};

// SỬA: Lấy list users (thêm pagination optional, filter is_active: true, exclude password, include orders nếu cần)
const getUserList = async (options = {}) => {
  const { page = 1, limit = 10 } = options; // THÊM: Pagination từ controller query
  const offset = (page - 1) * limit;

  const users = await db.User.findAll({
    where: { is_active: true }, // THÊM: Filter active users (soft delete)
    attributes: { exclude: ["password"] }, // THÊM: Ẩn password
    include: [{ model: db.Order, as: "orders" }], // THÊM: Eager load orders (optional, nếu cần)
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [["created_at", "DESC"]], // THÊM: Sort mới nhất
  });

  // THÊM: Return plain objects
  return users.map((user) => user.get({ plain: true }));
};

// SỬA: Xóa user (soft delete: set is_active: false, check tồn tại trước)
const deleteUser = async (userId) => {
  const user = await db.User.findOne({
    where: { id: userId, is_active: true },
  }); // THÊM: Check tồn tại và active
  if (!user) {
    throw new Error("User không tồn tại hoặc đã bị xóa!");
  }

  await db.User.update(
    { is_active: false }, // SỬA: Soft delete thay destroy
    { where: { id: userId } }
  );
  // THÊM: Return message hoặc true để confirm
  return true;
};

// SỬA: Lấy user theo ID (exclude password, check active)
const getUserById = async (id) => {
  const user = await db.User.findOne({
    where: { id, is_active: true }, // SỬA: Filter active
    attributes: { exclude: ["password"] }, // THÊM: Ẩn password
    include: [{ model: db.Order, as: "orders" }], // THÊM: Include orders (optional)
  });

  if (!user) {
    throw new Error("User không tồn tại!"); // THÊM: Throw nếu không tìm thấy
  }

  return user.get({ plain: true }); // SỬA: Đã plain, exclude ở attributes
};

const updateUserInfor = async (data, id) => {
  const user = await db.User.findOne({ where: { id, is_active: true } });
  if (!user) {
    throw new Error("User không tồn tại!");
  }

  // Validate email unique nếu update
  if (data.email && data.email !== user.email) {
    const existingUser = await db.User.findOne({
      where: { email: data.email },
    });
    if (existingUser) {
      throw new Error("Email mới đã tồn tại!");
    }
  }

  // SỬA: Dùng instance.update để trigger beforeUpdate hook (hash password nếu changed)
  await user.update(data); // ← Thay db.User.update bằng user.update (trigger hook)

  // Return updated user exclude password
  const updatedUser = await db.User.findByPk(id, {
    attributes: { exclude: ["password"] },
    include: [{ model: db.Order, as: "orders" }],
  });
  return updatedUser.get({ plain: true });
};

// XÓA: Tất cả code MySQL comment out (không cần nữa, Sequelize handle)

module.exports = {
  createNewUser,
  getUserList,
  deleteUser,
  getUserById,
  updateUserInfor,
};
