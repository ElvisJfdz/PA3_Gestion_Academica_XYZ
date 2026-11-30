const { HttpError } = require('../middlewares/errors');

const campos = {
  codigo: 30,
  nombres: 100,
  apellidos: 100,
  correo: 150,
  carrera: 120
};

function validarDatos(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Se requiere un objeto JSON');
  }

  const camposRecibidos = Object.keys(body);
  const camposNoPermitidos = camposRecibidos.some((campo) => !Object.hasOwn(campos, campo));
  if (camposNoPermitidos) {
    throw new HttpError(400, 'Hay campos no permitidos');
  }

  const datos = {};
  for (const [campo, maximo] of Object.entries(campos)) {
    const valor = body[campo];
    if (typeof valor !== 'string' || !valor.trim() || valor.trim().length > maximo) {
      throw new HttpError(400, `Campo inválido: ${campo}`);
    }
    datos[campo] = valor.trim();
  }

  datos.codigo = datos.codigo.toUpperCase();
  datos.correo = datos.correo.toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) {
    throw new HttpError(400, 'Correo inválido');
  }

  return datos;
}

function validarId(valor) {
  if (!/^[1-9]\d*$/.test(valor) || Number(valor) > 2147483647) {
    throw new HttpError(400, 'ID inválido');
  }
  return Number(valor);
}

module.exports = { validarDatos, validarId };
