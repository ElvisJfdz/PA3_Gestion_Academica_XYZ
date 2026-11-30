const express = require('express');
const { crearServicio } = require('./services/servicio');
const { crearControlador } = require('./controllers/controlador');
const { crearRutas } = require('./routes/rutas');
const { errores } = require('./middlewares/errors');

function crearApp(repositorio, comprobarBD = async () => {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/health', async (req, res) => {
    try {
      await comprobarBD();
      res.json({ servicio: 'estudiantes', estado: 'ok' });
    } catch (error) {
      res.status(503).json({ servicio: 'estudiantes', estado: 'no disponible' });
    }
  });

  const servicio = crearServicio(repositorio);
  const controlador = crearControlador(servicio);
  app.use('/api/estudiantes', crearRutas(controlador));

  app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
  });
  app.use(errores);

  return app;
}

module.exports = { crearApp };
