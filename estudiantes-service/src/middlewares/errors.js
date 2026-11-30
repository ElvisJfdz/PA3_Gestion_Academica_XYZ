class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const asyncRoute = (funcion) => (req, res, next) => {
  Promise.resolve()
    .then(() => funcion(req, res))
    .catch(next);
};

function errores(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.code === '23505') {
    return res.status(409).json({
      error: 'Ya existe un estudiante con ese código o correo'
    });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido' });
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Solicitud demasiado grande' });
  }

  if (error instanceof HttpError) {
    return res.status(error.status).json({ error: error.message });
  }

  console.error(error.message);
  return res.status(500).json({ error: 'Error interno del servidor' });
}

module.exports = { HttpError, asyncRoute, errores };
