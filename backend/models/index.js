import sequelize from '../config/db.js';
import Salary from './salary.js';

const initModels = async () => {
  try {
    await sequelize.sync({ alter: true }); // Use { force: true } only for development reset
    console.log('✅ All models synchronized with database');
  } catch (error) {
    console.error('❌ Error synchronizing models:', error);
  }
};

export { initModels, Salary, sequelize };