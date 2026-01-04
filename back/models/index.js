const sequelize = require('../config/database');
const Product = require('./Product');
const Merchant = require('./Merchant');

const syncDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully');
    console.log('Note: Use migrations to manage schema. Run: npm run migrate');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    throw error;
  }
};

module.exports = {
  sequelize,
  Product,
  Merchant,
  syncDatabase
};
