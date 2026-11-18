import mysql from 'mysql2/promise';

let connection;
try {
  connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 4000),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'gameshelf',
    ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    connectTimeout: 15000,
  });
  const [rows] = await connection.query('SELECT DATABASE() AS db_name, 1 AS connected');
  console.log('TiDB Cloud connection OK:', rows);
} catch (error) {
  console.error('TiDB Cloud connection failed:', error.code || error.message);
  process.exitCode = 1;
} finally {
  await connection?.end();
}
