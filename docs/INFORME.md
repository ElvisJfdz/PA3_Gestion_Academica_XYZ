# Informe del Producto Académico N.° 3

**Proyecto:** Plataforma backend de gestión académica – Universidad Tecnológica XYZ  
**Modalidad:** Individual  
**Estudiante:** completar  
**Asignatura y docente:** completar  
**Fecha:** completar

## 1. Introducción

El crecimiento de la Universidad Tecnológica XYZ exige una solución que facilite la administración de estudiantes y cursos. Una aplicación dividida en microservicios permite organizar las funciones en componentes independientes, de modo que cada uno tenga responsabilidades claras y pueda mantenerse sin modificar necesariamente el otro. En este proyecto se propone una plataforma backend que ofrece servicios REST para las operaciones académicas indicadas en el enunciado.

## 2. Objetivos

**General:** implementar una solución backend basada en microservicios para gestionar estudiantes y cursos utilizando servicios RESTful y bases de datos relacionales.

**Específicos:**
- Implementar las cinco operaciones CRUD de cada recurso.
- Organizar el código por capas y separar las bases de datos.
- Centralizar el acceso mediante un API Gateway.
- Incorporar validación, manejo de errores, pruebas y control de versiones.

## 3. Análisis y alcance

El servicio de estudiantes administra ID, código, nombres, apellidos, correo y carrera. El servicio de cursos administra ID, código, nombre, créditos y docente. Ambos permiten registrar, listar, consultar por ID, actualizar y eliminar. No se incluyen matrículas ni autenticación porque no fueron solicitadas en el alcance de esta implementación.

## 4. Tecnologías seleccionadas

| Tecnología | Función |
|---|---|
| Node.js | Entorno de ejecución de JavaScript |
| Express.js | Rutas y solicitudes HTTP |
| PostgreSQL | Persistencia relacional |
| pg | Conexión y consultas SQL |
| Docker Compose | Arranque coordinado de componentes |
| Jest y Supertest | Pruebas automatizadas HTTP |
| Git y GitHub | Control de versiones y repositorio |
| Postman | Verificación manual de servicios |

## 5. Diseño e implementación

```mermaid
flowchart TD
    P[Cliente REST] --> G[Gateway :3000]
    G --> E[Estudiantes :3001]
    G --> C[Cursos :3002]
    E --> A[(estudiantes_db)]
    C --> B[(cursos_db)]
```

La arquitectura divide los dominios en dos aplicaciones Express autónomas. El gateway dirige las solicitudes según el prefijo de la ruta y conserva los métodos y códigos de respuesta del servicio correspondiente. Cada servicio posee su propia base de datos, configuración, dependencias y contenedor, lo que favorece la independencia de despliegue.

El flujo interno sigue la secuencia ruta → controlador → servicio → repositorio → PostgreSQL. Las rutas asignan los métodos HTTP; el controlador interpreta las solicitudes y devuelve respuestas; el servicio valida las entradas y verifica la existencia de los recursos; el repositorio contiene consultas SQL parametrizadas. El módulo de errores traduce excepciones en respuestas HTTP coherentes.

## 6. Modelo de datos

| Tabla | Campo | Tipo / restricción |
|---|---|---|
| estudiantes | id | INTEGER, identidad, clave primaria |
| estudiantes | codigo | VARCHAR(30), único |
| estudiantes | nombres, apellidos | VARCHAR(100), obligatorios |
| estudiantes | correo | VARCHAR(150), único |
| estudiantes | carrera | VARCHAR(120), obligatorio |
| cursos | id | INTEGER, identidad, clave primaria |
| cursos | codigo | VARCHAR(30), único |
| cursos | nombre | VARCHAR(150), obligatorio |
| cursos | creditos | INTEGER, 1 a 20 |
| cursos | docente | VARCHAR(120), obligatorio |

Las dos tablas residen en bases distintas. La restricción de créditos es una decisión propuesta de implementación, no una regla institucional indicada en el enunciado. Los valores de prueba son ficticios.

## 7. Servicios REST

| Operación | Método | Ruta estudiantes | Ruta cursos |
|---|---|---|---|
| Registrar | POST | /api/estudiantes | /api/cursos |
| Listar | GET | /api/estudiantes | /api/cursos |
| Consultar | GET | /api/estudiantes/:id | /api/cursos/:id |
| Actualizar | PUT | /api/estudiantes/:id | /api/cursos/:id |
| Eliminar | DELETE | /api/estudiantes/:id | /api/cursos/:id |

El servidor responde 201 cuando crea un recurso, 200 al consultar o actualizar y 204 al eliminar. Se contemplan respuestas 400 para entradas inválidas, 404 para recursos inexistentes y 409 para duplicados. El identificador se genera en la base de datos.

## 8. Estrategia de pruebas

Las pruebas nativas revisan la validación de datos, los identificadores, la lógica de los servicios, las consultas SQL y el reenvío de solicitudes mediante el gateway. También se incluyen pruebas con Jest y Supertest para comprobar los endpoints usando repositorios en memoria.

| Prueba | Herramienta | Qué comprueba |
|---|---|---|
| Validación y reglas del servicio | Node.js Test Runner | Datos obligatorios, formatos e identificadores |
| Consultas del repositorio | Node.js Test Runner | Uso de parámetros en las consultas SQL |
| Endpoints de estudiantes y cursos | Jest y Supertest | Registro, consulta, listado, actualización y eliminación |
| Comunicación del gateway | Node.js Test Runner | Reenvío de solicitudes y respuesta para rutas desconocidas |
| CRUD con base de datos | Script de verificación y PostgreSQL | Operaciones completas a través del gateway |

Para comprobar el funcionamiento integral, se deben ejecutar las pruebas desde la computadora donde se presentará el proyecto. Los comandos están detallados en el README. Los resultados de Postman, Docker y GitHub Actions pueden incorporarse como evidencias de ejecución.

## 9. Control de versiones y buenas prácticas

El repositorio incluye un README, exclusiones de archivos sensibles, configuración de ejemplo y un flujo de integración continua. La separación por capas simplifica el mantenimiento. El uso de consultas parametrizadas evita concatenar entradas externas en SQL y las restricciones de unicidad en PostgreSQL impiden registros duplicados. Esta es una implementación académica y no está destinada al uso con información personal real sin controles de seguridad adicionales.

## 10. Conclusiones

La solución implementada organiza los procesos de estudiantes y cursos en componentes independientes y proporciona las operaciones REST solicitadas. PostgreSQL permite aplicar restricciones a los datos, mientras que el gateway ofrece un acceso centralizado sin unir las responsabilidades internas. El proyecto incluye pruebas para revisar la lógica de los servicios, las rutas y la comunicación con la base de datos. La ejecución completa debe realizarse en el equipo donde se hará la demostración. El proyecto puede ampliarse sin modificar su separación de dominios.

## 11. Material técnico de consulta

- Node.js: https://nodejs.org/docs/latest-v22.x/api/
- Express: https://expressjs.com/
- PostgreSQL: https://www.postgresql.org/docs/16/
- node-postgres: https://node-postgres.com/
- Docker Compose: https://docs.docker.com/compose/
- Jest: https://jestjs.io/docs/getting-started
- Supertest: https://github.com/ladjs/supertest
- GitHub Actions: https://docs.github.com/actions
