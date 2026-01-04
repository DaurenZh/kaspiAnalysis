const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(process.env.DB_URI, {
    dialect: "postgres",
    logging: false,
    define: {
        underscored: true,
        underscoredAll: true
    }
});

module.exports = sequelize;