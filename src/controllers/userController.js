"use strict";
const userService = require("../services/userService"); // Require thay import để nhất quán CommonJS
const axios = require("axios"); // Giữ nếu cần, nhưng chưa dùng ở đây
// const weatherService = require("../services/weatherService"); // BỎ: Không liên quan User, tách riêng nếu cần

// API: Tạo user mới (POST /api/users)
const postCreateUserAPI = async (req, res) => {
  try {
    const { email, password, first_name, last_name, ...rest } = req.body; // Destructure, khớp model fields (underscore)
    // Validate cơ bản (có thể dùng Joi sau)
    if (!email || !password || !first_name || !last_name) {
      return res.status(400).json({
        errCode: 1,
        message:
          "Missing required fields (email, password, first_name, last_name)",
      });
    }

    const newUser = await userService.createNewUser({
      email,
      password,
      first_name,
      last_name,
      ...rest,
    });
    // Exclude password trong response (an toàn)
    const { password: _, ...safeUser } = newUser.toJSON
      ? newUser.toJSON()
      : newUser;
    return res.status(201).json({
      errCode: 0,
      message: "Tạo user thành công!",
      data: safeUser,
    });
  } catch (error) {
    console.log(">>> Lỗi tạo user API:", error.message);
    // Specific error cho unique constraint (Sequelize)
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        errCode: 1,
        message: "Email already exists",
      });
    }
    return res.status(400).json({
      errCode: 1,
      message: error.message,
    });
  }
};

// API: Lấy tất cả users (GET /api/users)
const getUsersAPI = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query; // Optional pagination
    const userList = await userService.getUserList({
      page: parseInt(page),
      limit: parseInt(limit),
    });
    return res.status(200).json({
      errCode: 0,
      message: "Lấy danh sách users thành công!",
      data: userList, // Service đã exclude password và filter is_active: true
    });
  } catch (error) {
    console.log(">>> Lỗi lấy users API:", error.message);
    return res.status(500).json({
      errCode: 3,
      message: "Lỗi server!",
    });
  }
};

// API: Lấy user theo ID (GET /api/users/:id)
const getUserByIdAPI = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await userService.getUserById(id);
    if (!user) {
      return res.status(404).json({
        errCode: 2,
        message: "User not found",
      });
    }
    // Exclude password
    const { password: _, ...safeUser } = user.toJSON ? user.toJSON() : user;
    return res.status(200).json({
      errCode: 0,
      message: "Lấy user thành công!",
      data: safeUser, // Có thể include: { include: 'orders' } ở service nếu cần
    });
  } catch (error) {
    console.log(">>> Lỗi lấy user by ID:", error.message);
    return res.status(500).json({
      errCode: 3,
      message: error.message,
    });
  }
};

// API: Update user (PUT /api/users/:id)
const putUpdateUserAPI = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body; // { first_name, address, ... } – service validate
    const updatedUser = await userService.updateUserInfor(updates, id);
    if (!updatedUser) {
      return res.status(404).json({
        errCode: 2,
        message: "User not found",
      });
    }
    // Exclude password
    const { password: _, ...safeUser } = updatedUser.toJSON
      ? updatedUser.toJSON()
      : updatedUser;
    return res.status(200).json({
      errCode: 0,
      message: "Update user thành công!",
      data: safeUser,
    });
  } catch (error) {
    console.log(">>> Lỗi update user API:", error.message);
    return res.status(400).json({
      errCode: 1,
      message: error.message,
    });
  }
};

// API: Xóa user (DELETE /api/users/:id) – Soft delete
const deleteUserAPI = async (req, res) => {
  try {
    const { id } = req.params;
    await userService.deleteUser(id); // Service set is_active: false
    return res.status(200).json({
      errCode: 0,
      message: `User with id = ${id} deleted successfully!`,
    });
  } catch (error) {
    console.log(">>> Lỗi xóa user API:", error.message);
    return res.status(400).json({
      errCode: 1,
      message: error.message, // Ví dụ: "User not found"
    });
  }
};

// Web routes (nếu cần EJS views – uncomment nếu dùng, nhưng API focus nên optional)
// const handleHelloWord = (req, res) => {
//   return res.render("home.ejs");
// };

// const handleUserPage = async (req, res) => {
//   try {
//     let userList = await userService.getUserList();
//     return res.render("user.ejs", { userList });
//   } catch (error) {
//     console.log(">>> Lỗi lấy user list:", error.message);
//     return res.render("user.ejs", { userList: [] });
//   }
// };

// const handleCreateNewUser = async (req, res) => {
//   try {
//     await userService.createNewUser(req.body);
//     return res.redirect("/user");
//   } catch (error) {
//     console.log(">>> Lỗi tạo user:", error.message);
//     return res.redirect("/user?error=" + encodeURIComponent(error.message));
//   }
// };

// const getUpdateUserPage = async (req, res) => {
//   try {
//     let id = req.params.id;
//     let user = await userService.getUserById(id);
//     let userData = user || {};
//     return res.render("user-update.ejs", { userData });
//   } catch (error) {
//     console.log(">>> Lỗi lấy user update:", error.message);
//     return res.render("user-update.ejs", { userData: {} });
//   }
// };

// const handleUpdateUser = async (req, res) => { // Giữ nếu cần web, nhưng dùng API ở trên
//   try {
//     let id = req.params.id;
//     await userService.updateUserInfor(req.body, id);
//     return res.redirect("/user");
//   } catch (error) {
//     console.log(">>> Lỗi update user:", error.message);
//     return res.redirect("/user?error=" + encodeURIComponent(error.message));
//   }
// };

module.exports = {
  postCreateUserAPI,
  getUsersAPI,
  getUserByIdAPI, // Wrap để consistent
  putUpdateUserAPI,
  deleteUserAPI,
  // Web exports nếu uncomment: handleHelloWord, handleUserPage, ...
};
