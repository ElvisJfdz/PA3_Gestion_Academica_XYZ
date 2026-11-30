// Las consultas parametrizadas evitan insertar datos directamente en el SQL.
function crearRepositorio(db) {
  const columnas = 'id, codigo, nombre, creditos, docente';

  return {
    async listar() {
      const resultado = await db.query(
        `SELECT ${columnas} FROM cursos ORDER BY id`
      );
      return resultado.rows;
    },

    async buscar(id) {
      const resultado = await db.query(
        `SELECT ${columnas} FROM cursos WHERE id = $1`,
        [id]
      );
      return resultado.rows[0] || null;
    },

    async crear(datos) {
      const resultado = await db.query(
        `INSERT INTO cursos (codigo, nombre, creditos, docente)
         VALUES ($1, $2, $3, $4)
         RETURNING ${columnas}`,
        [datos.codigo, datos.nombre, datos.creditos, datos.docente]
      );
      return resultado.rows[0];
    },

    async actualizar(id, datos) {
      const resultado = await db.query(
        `UPDATE cursos
         SET codigo = $2, nombre = $3, creditos = $4, docente = $5
         WHERE id = $1
         RETURNING ${columnas}`,
        [id, datos.codigo, datos.nombre, datos.creditos, datos.docente]
      );
      return resultado.rows[0] || null;
    },

    async eliminar(id) {
      const resultado = await db.query(
        'DELETE FROM cursos WHERE id = $1',
        [id]
      );
      return resultado.rowCount > 0;
    }
  };
}

module.exports = { crearRepositorio };
