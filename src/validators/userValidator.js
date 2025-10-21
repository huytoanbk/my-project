"use strict";
const { z } = require("zod"); // Require Zod

// Schema cho create user (bắt buộc fields từ model, validate chi tiết)
const createUserSchema = z.object({
  email: z
    .string()
    .email("Email không hợp lệ!") // Check format email
    .min(1, "Email bắt buộc!")
    .max(255, "Email quá dài!"),

  password: z
    .string()
    .min(6, "Password ít nhất 6 ký tự!")
    .max(255, "Password quá dài!"),

  firstName: z
    .string()
    .min(1, "First name bắt buộc!")
    .max(100, "First name quá dài!"),

  lastName: z
    .string()
    .min(1, "Last name bắt buộc!")
    .max(100, "Last name quá dài!"),

  phoneNumber: z
    .string()
    .regex(/^\d{10,11}$/, "Số điện thoại VN không hợp lệ (10-11 chữ số)!"),

  address: z.string().max(500, "Địa chỉ quá dài!").optional().or(z.literal("")), // cho phép rỗng

  gender: z
    .enum(["male", "female", "other"], {
      message: "Giới tính phải là male/female/other!",
    })
    .optional(),

  date_of_birth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày sinh phải theo định dạng YYYY-MM-DD!")
    .optional(),

  avatar: z.string().url("Avatar phải là link hợp lệ!").optional(),
});

// Schema cho update user (tất cả optional, vì update chỉ thay đổi một phần)
const updateUserSchema = z.object({
  email: z.string().email("Email không hợp lệ!").optional(),
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  phoneNumber: z
    .string()
    .regex(/^\d{10,11}$/, "Số điện thoại không hợp lệ!")
    .optional(),
  address: z.string().max(500).optional().or(z.literal("")),
  gender: z.enum(["male", "female", "other"]).optional(),
  date_of_birth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  avatar: z.string().url().optional(),
});

// Middleware validate cho create (dùng trong routes)
const validateCreateUser = (req, res, next) => {
  try {
    createUserSchema.parse(req.body); // Parse và throw ZodError nếu lỗi
    next(); // OK, đi tiếp controller/service
  } catch (error) {
    if (error.name === "ZodError") {
      const message = error.errors[0].message;
      return res.status(400).json({
        errCode: 1,
        message: `Validate error: ${message}`,
      });
    }
    return res.status(500).json({
      errCode: 3,
      message: "Lỗi server validate!",
    });
  }
};

// Middleware cho update
const validateUpdateUser = (req, res, next) => {
  try {
    updateUserSchema.parse(req.body);
    next();
  } catch (error) {
    if (error.name === "ZodError") {
      const message = error.errors[0].message;
      return res.status(400).json({
        errCode: 1,
        message: `Validate error: ${message}`,
      });
    }
    return res.status(500).json({
      errCode: 3,
      message: "Lỗi server validate!",
    });
  }
};

module.exports = {
  validateCreateUser,
  validateUpdateUser,
};
