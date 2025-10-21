"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("Orders", {
      id: {
        // SỬA: UUID
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
      },
      user_id: {
        // SỬA: UUID thay INTEGER
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      total_amount: { allowNull: false, type: Sequelize.DECIMAL(15, 0) },
      status: {
        type: Sequelize.ENUM(
          "pending",
          "confirmed",
          "shipped",
          "delivered",
          "cancelled"
        ),
        allowNull: false,
        defaultValue: "pending",
      },
      shipping_address: { allowNull: false, type: Sequelize.TEXT },
      payment_method: {
        type: Sequelize.ENUM("cash", "card", "bank_transfer"),
        allowNull: false,
        defaultValue: "cash",
      },
      notes: { allowNull: true, type: Sequelize.TEXT }, // Tối ưu: Ghi chú thêm
      created_at: { allowNull: false, type: Sequelize.DATE },
      updated_at: { allowNull: false, type: Sequelize.DATE },
    });
    await queryInterface.addIndex("Orders", ["user_id"]); // Tối ưu lấy orders của user
    await queryInterface.addIndex("Orders", ["status"]); // Filter pending/delivered
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("Orders");
  },
};
