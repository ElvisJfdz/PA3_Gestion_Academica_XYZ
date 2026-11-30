// Las consultas parametrizadas evitan insertar datos directamente en el SQL.
function crearRepositorio(db) {
  const columnas = 'id, codigo, nombres, apellidos, correo, carrera';

  return {
    async listar() {
      const resultado = await db.query(
        `SELECT ${columnas} FROM estudiantes ORDER BY id`
      );
      return resultado.rows;
    },

    async buscar(id) {
      const resultado = await db.query(
        `SELECT ${columnas} FROM estudiantes WHERE id = $1`,
        [id]
      );
      return resultado.rows[0] || null;
    },

    async crear(datos) {
      const resultado = await db.query(
        `INSERT INTO estudiantes (codigo, nombres, apellidos, correo, carrera)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING ${columnas}`,
        [datos.codigo, datos.nombres, datos.apellidos, datos.correo, datos.carrera]
      );
      return resultado.rows[0];
    },

    async actualizar(id, datos) {
      const resultado = await db.query(
        `UPDATE estudiantes
         SET codigo = $2, nombres = $3, apellidos = $4, correo = $5, carrera = $6
         WHERE id = $1
         RETURNING ${columnas}`,
        [id, datos.codigo, datos.nombres, datos.apellidos, datos.correo, datos.carrera]
      );
      return resultado.rows[0] || null;
    },

    async eliminar(id) {
      const resultado = await db.query(
        'DELETE FROM estudiantes WHERE id = $1',
        [id]
      );
      return resultado.rowCount > 0;
    }
  };
}

module.exports = { crearRepositorio };
