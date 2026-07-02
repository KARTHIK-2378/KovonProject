const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Determine database file path from environment variables, fallback to database.sqlite
const dbPath = process.env.DB_PATH || 'database.sqlite';

// Connect to SQLite database
const db = new Database(dbPath);

// Enable foreign key support in SQLite
db.pragma('foreign_keys = ON');

// Read and execute schema.sql to initialize tables
try {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schema);
  console.log(`[Database] Initialized successfully at: ${dbPath}`);
} catch (error) {
  console.error('[Database] Initialization failed:', error.message);
  process.exit(1);
}

module.exports = db;
