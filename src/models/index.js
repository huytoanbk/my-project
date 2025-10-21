"use strict";
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const Sequelize = require("sequelize");
const basename = path.basename(__filename);
const env = process.env.NODE_ENV || "development";
// const config = require(__dirname + '/../config/config.json')[env];  // SỬA: Comment out vì bạn dùng env vars trực tiếp (giữ nguyên, không cần config.json)
const db = {};

let sequelize;
const customizeConfig = {
  host: process.env.DB_HOST,
  dialect: process.env.DB_DIALECT,
  logging: false,
  dialectOptions:
    process.env.DB_SSL === "true"
      ? {
          ssl: {
            require: true,
            rejectUnauthorized: false,
          },
        }
      : {},
  timezone: "+07:00",
  define: {
    freezeTableName: true,
  },
};

// SỬA: Giữ nguyên phần sequelize = new Sequelize(...), chỉ format lại cho gọn (không thay đổi logic)
sequelize = new Sequelize(
  process.env.DB_DATABASE_NAME,
  process.env.DB_USERNAME,
  process.env.DB_PASSWORD,
  customizeConfig
);

// THÊM MỚI: Test connection khi init (optional, nhưng tốt để debug – sẽ log "DB connected!" hoặc error nếu DB down)
sequelize
  .authenticate()
  .then(() => console.log("DB connected!"))
  .catch((err) => console.error("DB connection failed:", err));

// GIỮ NGUYÊN: Phần load models từ fs.readdirSync (không sửa gì, chỉ format nhẹ)
fs.readdirSync(__dirname)
  .filter((file) => {
    return (
      file.indexOf(".") !== 0 && file !== basename && file.slice(-3) === ".js"
    );
  })
  .forEach((file) => {
    const model = require(path.join(__dirname, file))(
      sequelize,
      Sequelize.DataTypes
    );
    db[model.name] = model;
  });

// GIỮ NGUYÊN: Generic associate từ models (nếu có trong model files – fallback tốt)
Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

// THÊM MỚI: Associations cụ thể (centralize ở đây – khuyến nghị để dễ quản lý, thay vì per-model)
db.User.hasMany(db.Order, { foreignKey: "user_id", as: "orders" });
db.Order.belongsTo(db.User, { foreignKey: "user_id", as: "user" });

db.Order.hasMany(db.OrderItem, { foreignKey: "order_id", as: "items" });
db.OrderItem.belongsTo(db.Order, { foreignKey: "order_id", as: "order" });

db.Product.hasMany(db.OrderItem, {
  foreignKey: "product_id",
  as: "orderItems",
});
db.OrderItem.belongsTo(db.Product, { foreignKey: "product_id", as: "product" });

// Many-to-many qua OrderItem (tối ưu cho query giỏ hàng)
db.Order.belongsToMany(db.Product, {
  through: db.OrderItem,
  foreignKey: "order_id",
  otherKey: "product_id",
});
db.Product.belongsToMany(db.Order, {
  through: db.OrderItem,
  foreignKey: "product_id",
  otherKey: "order_id",
});

db.Sequelize = Sequelize;
db.sequelize = sequelize;
module.exports = db;
