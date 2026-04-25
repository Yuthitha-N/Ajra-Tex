const mysql = require('mysql2/promise');
require('dotenv').config({ path: './.env' });

async function checkSchema() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ajra_tex_db'
    });

    const tables = ['products', 'sales', 'customers', 'inventory', 'users', 'dealers'];
    for (const table of tables) {
      const [columns] = await connection.query(`SHOW COLUMNS FROM ${table}`);
      console.log(`--- ${table.toUpperCase()} ---`);
      console.log(columns.map(c => c.Field).join(', '));
    }
    
    await connection.end();
  } catch (err) {
    console.error('Error connecting to DB or fetching schema:', err);
  }
}
checkSchema();
