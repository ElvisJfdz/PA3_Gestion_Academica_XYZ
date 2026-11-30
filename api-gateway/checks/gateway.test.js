const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { crearGateway } = require('../src/gateway');

function iniciarServidor(servidor) {
  return new Promise((resolve) => {
    servidor.listen(0, '127.0.0.1', () => {
      resolve(`http://127.0.0.1:${servidor.address().port}`);
    });
  });
}

test('el gateway reenvía las solicitudes y rechaza rutas desconocidas', async (t) => {
  const servicio = http.createServer((req, res) => {
    let cuerpo = '';
    req.on('data', (parte) => {
      cuerpo += parte;
    });
    req.on('end', () => {
      res.writeHead(201, { 'content-type': 'application/json' });
      res.end(JSON.stringify({
        metodo: req.method,
        ruta: req.url,
        cuerpo: JSON.parse(cuerpo)
      }));
    });
  });

  const destino = await iniciarServidor(servicio);
  t.after(() => servicio.close());

  const gateway = crearGateway({ estudiantes: destino, cursos: destino });
  const url = await iniciarServidor(gateway);
  t.after(() => gateway.close());

  const respuesta = await fetch(`${url}/api/estudiantes?pagina=1`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ codigo: 'EST001' })
  });

  assert.equal(respuesta.status, 201);
  assert.deepEqual(await respuesta.json(), {
    metodo: 'POST',
    ruta: '/api/estudiantes?pagina=1',
    cuerpo: { codigo: 'EST001' }
  });

  const rutaDesconocida = await fetch(`${url}/desconocido`);
  assert.equal(rutaDesconocida.status, 404);

  const salud = await fetch(`${url}/health`);
  assert.equal(salud.status, 200);
});
