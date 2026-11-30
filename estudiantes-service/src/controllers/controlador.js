function crearControlador(servicio) {
  return {
    listar: async (req, res) => {
      const registros = await servicio.listar();
      res.json(registros);
    },

    consultar: async (req, res) => {
      const registro = await servicio.consultar(req.params.id);
      res.json(registro);
    },

    registrar: async (req, res) => {
      const nuevo = await servicio.registrar(req.body);
      res.location(`/api/estudiantes/${nuevo.id}`).status(201).json(nuevo);
    },

    actualizar: async (req, res) => {
      const actualizado = await servicio.actualizar(req.params.id, req.body);
      res.json(actualizado);
    },

    eliminar: async (req, res) => {
      await servicio.eliminar(req.params.id);
      res.status(204).end();
    }
  };
}

module.exports = { crearControlador };
