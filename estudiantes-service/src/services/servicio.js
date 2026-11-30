const { validarDatos, validarId } = require('../models/validacion');
const { HttpError } = require('../middlewares/errors');

function crearServicio(repositorio) {
  function comprobarExistencia(registro) {
    if (!registro) {
      throw new HttpError(404, 'No se encontró estudiante');
    }
    return registro;
  }

  return {
    listar: () => repositorio.listar(),

    consultar: async (id) => {
      const idValido = validarId(id);
      const registro = await repositorio.buscar(idValido);
      return comprobarExistencia(registro);
    },

    registrar: (datos) => repositorio.crear(validarDatos(datos)),

    actualizar: async (id, datos) => {
      const idValido = validarId(id);
      const datosValidos = validarDatos(datos);
      const registro = await repositorio.actualizar(idValido, datosValidos);
      return comprobarExistencia(registro);
    },

    eliminar: async (id) => {
      const idValido = validarId(id);
      const eliminado = await repositorio.eliminar(idValido);
      return comprobarExistencia(eliminado);
    }
  };
}

module.exports = { crearServicio };
