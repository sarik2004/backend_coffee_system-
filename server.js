require('dotenv').config();
const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await sequelize.authenticate();
    
    console.log('✅ Database connection established successfully.');

    // delete data when rerun 
    // await sequelize.sync({ force: true });

    // Sync models (creates tables if they don't exist yet).
    // For production, prefer proper migrations over sync({ alter: true }).
    await sequelize.sync();
    console.log('✅ Database synced.');

    app.listen(PORT, () => {
      console.log(`🚀 Coffee Management API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Unable to start the server:', err);
    process.exit(1);
  }
}

start();
