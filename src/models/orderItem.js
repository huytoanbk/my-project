const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const OrderItem = sequelize.define(
    "OrderItem",
    {
      id: {
        allowNull: false,
        primaryKey: true,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        validate: { min: 1 },
      },
      price_at_time: {
        type: DataTypes.DECIMAL(15, 0),
        allowNull: false,
        validate: { min: 0 },
      },
      order_id: {
        // FK
        type: DataTypes.UUID,
        allowNull: false,
      },
      product_id: {
        // FK
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      tableName: "OrderItems",
      timestamps: true,
      underscored: true,
    }
  );

  // Instance method: Tính subtotal
  OrderItem.prototype.getSubtotal = function () {
    return this.quantity * this.price_at_time;
  };

  return OrderItem;
};
