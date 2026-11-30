const { HttpError } = require('../middlewares/errors');

const camposTexto = {
  codigo: 30,
  nombre: 150,
  docente: 120
};

function validarDatos(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Se requiere un objeto JSON');
  }

  const camposPermitidos = [...Object.keys(camposTexto), 'creditos'];
  const tieneCamposExtra = Object.keys(body).some(
    (campo) => !camposPermitidos.includes(campo)
  );
  if (tieneCamposExtra) {
    throw new HttpError(400, 'Hay campos no permitidos');
  }

  const datos = {};
  for (const [campo, maximo] of Object.entries(camposTexto)) {
    const valor = body[campo];
    if (typeof valor !== 'string' || !valor.trim() || valor.trim().length > maximo) {
      throw new HttpError(400, `Campo inválido: ${campo}`);
    }
    datos[campo] = valor.trim();
  }

  const creditos = body.creditos;
  if (!Number.isInteger(creditos) || creditos < 1 || creditos > 20) {
    throw new HttpError(400, 'Los créditos deben ser enteros entre 1 y 20');
  }

  datos.codigo = datos.codigo.toUpperCase();
  datos.creditos = creditos;
  return datos;
}

function validarId(valor) {
  if (!/^[1-9]\d*$/.test(valor) || Number(valor) > 2147483647) {
    throw new HttpError(400, 'ID inválido');
  }
  return Number(valor);
}

module.exports = { validarDatos, validarId };
