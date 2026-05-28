require('dotenv').config();
const mysql = require('mysql2/promise');

(async () => {
  const config = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: Number(process.env.DB_PORT) || 3306,
    multipleStatements: false
  };

  try {
    const conn = await mysql.createConnection(config);
    console.log('Connected to MySQL server');
    const [dbs] = await conn.query("SHOW DATABASES LIKE 'SMS'");
    if (!dbs.length) {
      console.log('Database SMS does NOT exist yet');
    } else {
      console.log('Database SMS exists');
      const [tables] = await conn.query("SHOW TABLES FROM SMS");
      console.log('Tables in SMS:');
      tables.forEach((t) => console.log(Object.values(t)[0]));
    }
    await conn.end();
  } catch (err) {
    console.error('MySQL check failed:', err.message);
    process.exit(1);
  }
})();
