const { initializeDatabase, checkDatabaseHealth } = require('../src/config/database');

(async () => {
  try {
    await initializeDatabase();
    const status = await checkDatabaseHealth();
    console.log('Database status:', status);
    process.exit(0);
  } catch (err) {
    console.error('Failed to initialize DB:', err.message);
    process.exit(1);
  }
})();
