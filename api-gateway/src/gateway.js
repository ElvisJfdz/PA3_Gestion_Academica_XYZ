const http = require('node:http');

function crearGateway(destinos) {
  function responderJson(res, estado, datos) {
    res.writeHead(estado, {
      'content-type': 'application/json; charset=utf-8'
    });
    res.end(JSON.stringify(datos));
  }

  return http.createServer((req, res) => {
    const ruta = req.url.split('?')[0];

    if (ruta === '/health' && req.method === 'GET') {
      return responderJson(res, 200, {
        servicio: 'gateway',
        estado: 'ok'
      });
    }

    const coincidencia = /^\/api\/(estudiantes|cursos)(?:\/|$)/.exec(ruta);
    const recurso = coincidencia && coincidencia[1];

    if (!recurso) {
      return responderJson(res, 404, { error: 'Ruta no encontrada' });
    }

    const destino = new URL(destinos[recurso]);
    const encabezados = { ...req.headers, host: destino.host };
    delete encabezados.connection;

    const solicitud = http.request({
      hostname: destino.hostname,
      port: destino.port || 80,
      method: req.method,
      path: req.url,
      headers: encabezados
    }, (respuesta) => {
      res.writeHead(respuesta.statusCode, respuesta.headers);
      respuesta.pipe(res);
    });

    solicitud.setTimeout(10000, () => {
      solicitud.destroy(new Error('Tiempo de espera agotado'));
    });

    solicitud.on('error', () => {
      if (!res.headersSent) {
        responderJson(res, 502, { error: 'Microservicio no disponible' });
      } else {
        res.destroy();
      }
    });

    req.on('aborted', () => solicitud.destroy());
    req.pipe(solicitud);
  });
}

module.exports = { crearGateway };
