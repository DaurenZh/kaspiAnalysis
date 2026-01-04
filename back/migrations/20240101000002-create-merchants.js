'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('merchants', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      product_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'products',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      merchant_id: {
        type: Sequelize.STRING,
        allowNull: false
      },
      merchant_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      price: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      price_with_bonus: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      rating: {
        type: Sequelize.DECIMAL(3, 2),
        allowNull: true
      },
      reviews_count: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      purchase_count: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      rank: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'Position by price (1 = cheapest)'
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });

    // Add composite unique index on product_id and merchant_id
    await queryInterface.addIndex('merchants', ['product_id', 'merchant_id'], {
      name: 'merchants_product_id_merchant_id_idx',
      unique: true
    });

    // Add index on price for faster sorting
    await queryInterface.addIndex('merchants', ['price'], {
      name: 'merchants_price_idx'
    });

    // Add index on rank for faster top 10 queries
    await queryInterface.addIndex('merchants', ['product_id', 'rank'], {
      name: 'merchants_product_id_rank_idx'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('merchants');
  }
};
