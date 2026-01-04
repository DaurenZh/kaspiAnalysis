const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Product = require('./Product');

const Merchant = sequelize.define('Merchant', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'product_id',
    references: {
      model: 'products',
      key: 'id'
    }
  },
  merchantId: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'merchant_id'
  },
  merchantName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'merchant_name'
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  priceWithBonus: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    field: 'price_with_bonus'
  },
  rating: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: true
  },
  reviewsCount: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'reviews_count'
  },
  purchaseCount: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'purchase_count'
  },
  rank: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Position by price (1 = cheapest)'
  }
}, {
  tableName: 'merchants',
  timestamps: true,
  underscored: true,
  indexes: []
});

Merchant.belongsTo(Product, { foreignKey: 'productId' });
Product.hasMany(Merchant, { foreignKey: 'productId' });

module.exports = Merchant;
