"use strict";
const { Model } = require("sequelize");
const { DataTypes } = require("sequelize");
const bcrypt = require("bcryptjs"); // Để hash password (cài: npm i bcryptjs)

module.exports = (sequelize) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { len: [8, 255] }, // Ít nhất 8 ký tự
      },
      first_name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { len: [2, 50] },
      },
      last_name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { len: [2, 50] },
      },
      address: { type: DataTypes.STRING, allowNull: true },
      phone_number: {
        type: DataTypes.STRING,
        allowNull: true,
        validate: { is: /^\d{10,11}$/ },
      },
      gender: {
        type: DataTypes.ENUM("male", "female", "other"),
        allowNull: true,
      },
      date_of_birth: { type: DataTypes.DATE, allowNull: true },
      avatar: { type: DataTypes.STRING, allowNull: true },
      role: {
        type: DataTypes.ENUM("admin", "user"),
        allowNull: false,
        defaultValue: "user",
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: "Users", // Khớp migration
      timestamps: true,
      underscored: true, // Tự động dùng snake_case cho created_at/updated_at
    }
  );

  // Hook: Hash password trước create/update
  User.beforeCreate(async (user) => {
    user.password = await bcrypt.hash(user.password, 10);
  });
  User.beforeUpdate(async (user) => {
    if (user.changed("password")) {
      user.password = await bcrypt.hash(user.password, 10);
    }
  });

  return User;
};
