const { crearGateway } = require('./gateway');

const puerto = Number(process.env.PORT || 3000);
const gateway = crearGateway({
  estudiantes: process.env.ESTUDIANTES_URL || 'http://localhost:3001',
  cursos: process.env.CURSOS_URL || 'http://localhost:3002'
});

const servidor = gateway.listen(puerto, () => {
  console.log('Gateway: puerto ' + puerto);
});

process.once('SIGTERM', () => servidor.close());
process.once('SIGINT', () => servidor.close());
