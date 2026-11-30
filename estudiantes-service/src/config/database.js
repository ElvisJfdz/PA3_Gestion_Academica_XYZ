const { Pool } = require('pg');
function crearPool() {
  if (!process.env.DATABASE_URL) throw new Error('Falta DATABASE_URL');
  return new Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 });
}
module.exports = { crearPool };
