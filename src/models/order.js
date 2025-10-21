const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Order = sequelize.define(
    "Order",
    {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
      },
      total_amount: {
        type: DataTypes.DECIMAL(15, 0),
        allowNull: false,
        validate: { min: 0 },
      },
      status: {
        type: DataTypes.ENUM(
          "pending",
          "confirmed",
          "shipped",
          "delivered",
          "cancelled"
        ),
        allowNull: false,
        defaultValue: "pending",
      },
      shipping_address: { type: DataTypes.TEXT, allowNull: false },
      payment_method: {
        type: DataTypes.ENUM("cash", "card", "bank_transfer"),
        allowNull: false,
        defaultValue: "cash",
      },
      notes: { type: DataTypes.TEXT, allowNull: true },
      user_id: {
        // FK sẽ define ở association
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      tableName: "Orders",
      timestamps: true,
      underscored: true,
    }
  );

  return Order;
};
