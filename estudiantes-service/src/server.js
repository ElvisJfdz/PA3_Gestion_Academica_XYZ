require('dotenv').config();

const { crearPool } = require('./config/database');
const { crearRepositorio } = require('./repositories/repositorio');
const { crearApp } = require('./app');

async function iniciar() {
  const pool = crearPool();

  try {
    await pool.query('SELECT 1 FROM estudiantes LIMIT 1');
  } catch (error) {
    await pool.end();
    throw error;
  }

  pool.on('error', (error) => {
    console.error('Error de conexión:', error.message);
  });

  const puerto = Number(process.env.PORT || 3001);
  const app = crearApp(crearRepositorio(pool), () => pool.query('SELECT 1'));
  const servidor = app.listen(puerto, () => {
    console.log('estudiantes: puerto ' + puerto);
  });

  const cerrar = () => {
    servidor.close(() => {
      pool.end().then(() => process.exit(0));
    });
  };

  process.once('SIGTERM', cerrar);
  process.once('SIGINT', cerrar);
}

iniciar().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
