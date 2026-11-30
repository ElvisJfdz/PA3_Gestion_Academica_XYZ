const { Router } = require('express');
const { asyncRoute } = require('../middlewares/errors');

function crearRutas(controlador) {
  const rutas = Router();

  rutas.get('/', asyncRoute(controlador.listar));
  rutas.post('/', asyncRoute(controlador.registrar));
  rutas.get('/:id', asyncRoute(controlador.consultar));
  rutas.put('/:id', asyncRoute(controlador.actualizar));
  rutas.delete('/:id', asyncRoute(controlador.eliminar));

  return rutas;
}

module.exports = { crearRutas };
