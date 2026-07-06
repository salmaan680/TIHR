const { Sequelize } = require('sequelize');

const pgUri = process.env.PG_URI || 'postgres://postgres:postgres@localhost:5432/tourism_investment';

const sequelize = new Sequelize(pgUri, {
  dialect: 'postgres',
  logging: false,
});

const connectPgDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('PostgreSQL connected via Sequelize...');
    await sequelize.sync({ alter: true });
  } catch (error) {
    // Non-fatal: system runs on MongoDB; PostgreSQL is optional
    console.warn('PostgreSQL not available (optional):', error.message);
  }
};

module.exports = { sequelize, connectPgDB };
