"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("Products", {
      id: {
        // SỬA: UUID
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
      },
      name: { allowNull: false, type: Sequelize.STRING },
      description: { allowNull: false, type: Sequelize.TEXT },
      price: { allowNull: false, type: Sequelize.DECIMAL(15, 0) },
      stock: { allowNull: false, type: Sequelize.INTEGER, defaultValue: 0 },
      category: {
        type: Sequelize.ENUM("shirt", "dress", "pants", "accessories", "other"),
        allowNull: false,
        defaultValue: "other",
      },
      brand: { allowNull: true, type: Sequelize.STRING },
      size: { allowNull: true, type: Sequelize.STRING }, // Ví dụ: "S,M,L"
      color: { allowNull: true, type: Sequelize.ARRAY(Sequelize.STRING) }, // Tối ưu: Array thay STRING cho query dễ
      images: { allowNull: true, type: Sequelize.ARRAY(Sequelize.STRING) }, // Array URLs
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      created_at: { allowNull: false, type: Sequelize.DATE },
      updated_at: { allowNull: false, type: Sequelize.DATE },
    });
    await queryInterface.addIndex("Products", ["category"]); // Tối ưu filter category
    await queryInterface.addIndex("Products", ["price"]); // Sort by price
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("Products");
  },
};
