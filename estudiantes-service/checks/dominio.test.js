const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validarDatos, validarId } = require('../src/models/validacion');
const { crearServicio } = require('../src/services/servicio');
const { crearRepositorio } = require('../src/repositories/repositorio');

const datosEjemplo = {
  codigo: 'EST101',
  nombres: 'Lucía',
  apellidos: 'Mendoza',
  correo: 'lucia@example.com',
  carrera: 'Ingeniería de Sistemas'
};

test('valida y normaliza los datos', () => {
  const datos = { ...datosEjemplo, codigo: ` ${datosEjemplo.codigo.toLowerCase()} ` };
  assert.deepEqual(validarDatos(datos), datosEjemplo);
});

test('rechaza datos inválidos y campos adicionales', () => {
  assert.throws(() => validarDatos({ ...datosEjemplo, correo: 'correo-invalido' }), { status: 400 });
  assert.throws(() => validarDatos({ ...datosEjemplo, id: 1 }), { status: 400 });
  assert.throws(() => validarDatos(null), { status: 400 });
});

test('valida el identificador', () => {
  assert.equal(validarId('12'), 12);
  for (const id of ['0', '-1', '1.2', 'abc', '2147483648']) {
    assert.throws(() => validarId(id), { status: 400 });
  }
});

test('devuelve 404 cuando no existe el estudiante y permite registrarlo', async () => {
  const servicio = crearServicio({
    buscar: async () => null,
    crear: async (datos) => ({ id: 1, ...datos })
  });

  await assert.rejects(servicio.consultar('1'), { status: 404 });
  assert.deepEqual(await servicio.registrar(datosEjemplo), { id: 1, ...datosEjemplo });
});

test('envía los valores como parámetros en las consultas SQL', async () => {
  const llamadas = [];
  const repositorio = crearRepositorio({
    query: async (sql, parametros) => {
      llamadas.push([sql, parametros]);
      return { rows: [{ id: 1 }], rowCount: 1 };
    }
  });

  await repositorio.crear(datosEjemplo);
  await repositorio.actualizar(1, datosEjemplo);
  await repositorio.buscar(1);
  await repositorio.eliminar(1);

  assert.deepEqual(llamadas[0][1], Object.values(datosEjemplo));
  assert.deepEqual(llamadas[1][1], [1, ...Object.values(datosEjemplo)]);
  assert.deepEqual(llamadas[2][1], [1]);
  assert.deepEqual(llamadas[3][1], [1]);
  assert.ok(llamadas.every(([sql]) => sql.includes('$1')));
});
