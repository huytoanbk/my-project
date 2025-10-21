"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("Users", {
      // Tên bảng lowercase cho consistent
      id: {
        // SỬA: UUID thay INTEGER
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4, // Tự generate UUID
      },
      email: { allowNull: false, unique: true, type: Sequelize.STRING },
      password: { allowNull: false, type: Sequelize.STRING },
      first_name: { allowNull: false, type: Sequelize.STRING }, // Underscore cho convention
      last_name: { allowNull: false, type: Sequelize.STRING },
      address: { allowNull: true, type: Sequelize.STRING },
      phone_number: { allowNull: true, type: Sequelize.STRING },
      gender: {
        type: Sequelize.ENUM("male", "female", "other"),
        allowNull: true,
      },
      date_of_birth: { allowNull: true, type: Sequelize.DATE },
      avatar: { allowNull: true, type: Sequelize.STRING },
      role: {
        type: Sequelize.ENUM("admin", "user"),
        allowNull: false,
        defaultValue: "user",
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      created_at: { allowNull: false, type: Sequelize.DATE },
      updated_at: { allowNull: false, type: Sequelize.DATE },
    });
    await queryInterface.addIndex("Users", ["email"]); // Tối ưu query login
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("Users");
  },
};
