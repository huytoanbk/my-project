"use strict";
const { Model } = require("sequelize");
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Product = sequelize.define(
    "Product",
    {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { len: [3, 100] },
      },
      description: { type: DataTypes.TEXT, allowNull: false },
      price: {
        type: DataTypes.DECIMAL(15, 0),
        allowNull: false,
        validate: { min: 0 },
      },
      stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      category: {
        type: DataTypes.ENUM("shirt", "dress", "pants", "accessories", "other"),
        allowNull: false,
        defaultValue: "other",
      },
      brand: { type: DataTypes.STRING, allowNull: true },
      size: { type: DataTypes.STRING, allowNull: true }, // Ví dụ: "S,M,L"
      color: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: true }, // PostgreSQL/MySQL JSON
      images: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: true },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: "Products",
      timestamps: true,
      underscored: true,
    }
  );

  // Instance method: Kiểm tra stock đủ không
  Product.prototype.hasStock = function (quantity) {
    return this.stock >= quantity;
  };

  return Product;
};
