const request = require('supertest');
const { crearApp } = require('../src/app');

const RUTA = '/api/estudiantes';
const datosEjemplo = {
  codigo: 'EST101',
  nombres: 'Lucía',
  apellidos: 'Mendoza',
  correo: 'lucia@example.com',
  carrera: 'Ingeniería de Sistemas'
};
const datosActualizados = { carrera: 'Ingeniería de Software' };
let api;

function crearRepositorioEnMemoria() {
  let registros = [];
  let siguienteId = 1;

  function comprobarDuplicado(datos, idActual) {
    const duplicado = registros.some((registro) =>
      registro.id !== idActual && (registro.codigo === datos.codigo || registro.correo === datos.correo)
    );

    if (duplicado) {
      throw Object.assign(new Error('Registro duplicado'), { code: '23505' });
    }
  }

  return {
    listar: async () => registros,

    buscar: async (id) => registros.find((registro) => registro.id === id) || null,

    crear: async (datos) => {
      comprobarDuplicado(datos);
      const nuevo = { id: siguienteId++, ...datos };
      registros.push(nuevo);
      return nuevo;
    },

    actualizar: async (id, datos) => {
      const indice = registros.findIndex((registro) => registro.id === id);
      if (indice === -1) return null;

      comprobarDuplicado(datos, id);
      registros[indice] = { id, ...datos };
      return registros[indice];
    },

    eliminar: async (id) => {
      const indice = registros.findIndex((registro) => registro.id === id);
      if (indice === -1) return false;

      registros.splice(indice, 1);
      return true;
    }
  };
}

beforeEach(() => {
  api = request(crearApp(crearRepositorioEnMemoria()));
});

test('registra un estudiante y permite consultarlo', async () => {
  const respuesta = await api.post(RUTA).send(datosEjemplo).expect(201);
  expect(respuesta.body.id).toBe(1);
  expect(respuesta.headers.location).toBe(`${RUTA}/1`);

  const consulta = await api.get(`${RUTA}/1`).expect(200);
  expect(consulta.body).toMatchObject(datosEjemplo);
});

test('lista los registros', async () => {
  expect((await api.get(RUTA).expect(200)).body).toEqual([]);
  await api.post(RUTA).send(datosEjemplo).expect(201);
  expect((await api.get(RUTA).expect(200)).body).toHaveLength(1);
});

test('actualiza los datos del registro', async () => {
  await api.post(RUTA).send(datosEjemplo).expect(201);
  const respuesta = await api.put(`${RUTA}/1`)
    .send({ ...datosEjemplo, ...datosActualizados })
    .expect(200);

  expect(respuesta.body).toMatchObject(datosActualizados);
});

test('elimina el registro', async () => {
  await api.post(RUTA).send(datosEjemplo).expect(201);
  await api.delete(`${RUTA}/1`).expect(204);
  await api.get(`${RUTA}/1`).expect(404);
});

test('rechaza registros duplicados', async () => {
  await api.post(RUTA).send(datosEjemplo).expect(201);
  await api.post(RUTA).send(datosEjemplo).expect(409);
});

test('rechaza datos inválidos y campos no permitidos', async () => {
  await api.post(RUTA).send({ ...datosEjemplo, correo: 'correo-invalido' }).expect(400);
  await api.post(RUTA).send({ ...datosEjemplo, id: 3 }).expect(400);
});

test('responde correctamente ante identificadores inválidos o inexistentes', async () => {
  await api.get(`${RUTA}/abc`).expect(400);
  await api.get(`${RUTA}/999`).expect(404);
  await api.put(`${RUTA}/999`).send(datosEjemplo).expect(404);
  await api.delete(`${RUTA}/999`).expect(404);
});

test('responde a la ruta de salud y rechaza rutas desconocidas', async () => {
  await api.get('/health').expect(200);
  await api.get('/otra').expect(404);
});
