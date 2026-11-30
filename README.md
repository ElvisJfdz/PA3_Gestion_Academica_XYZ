# Universidad Tecnológica XYZ | Gestión académica

Producto académico N.° 3. Backend REST para registrar, consultar, actualizar, eliminar y listar estudiantes y cursos mediante microservicios independientes.

## 1. Tecnologías

Node.js 22, Express, PostgreSQL 16, `pg`, Docker Compose, Jest, Supertest, Git/GitHub. El API Gateway usa el módulo HTTP nativo de Node.js. No se requiere una interfaz gráfica: el alcance es backend.

## 2. Arquitectura

```mermaid
flowchart LR
    C[Cliente / Postman] --> G[API Gateway :3000]
    G --> E[Estudiantes :3001]
    G --> R[Cursos :3002]
    E --> DE[(PostgreSQL estudiantes_db)]
    R --> DR[(PostgreSQL cursos_db)]
```

Cada servicio contiene su propio `package.json`, Dockerfile, esquema SQL, servidor, rutas, controladores, lógica de servicio, repositorio y pruebas. Las bases de datos tienen volúmenes independientes. Ningún servicio accede a las tablas del otro.

| Componente | Puerto local |
|---|---:|
| Gateway | 3000 |
| Estudiantes | 3001 |
| Cursos | 3002 |
| PostgreSQL estudiantes | 5433 |
| PostgreSQL cursos | 5434 |

## 3. Estructura

```text
PA3_Gestion_Academica_XYZ/
├── .github/workflows/pruebas.yml
├── api-gateway/
├── estudiantes-service/
│   ├── database/init.sql
│   ├── src/ (config, models, controllers, repositories, routes, services, middlewares)
│   ├── tests/ (Jest + Supertest)
│   ├── checks/ (pruebas unitarias nativas)
│   └── Dockerfile
├── cursos-service/ (misma organización)
├── docs/ (informe y colección Postman)
├── scripts/verificar.js
├── requests.http
├── docker-compose.yml
└── README.md
```

## 4. Ejecutar en Windows (recomendado)

1. Instalar [Docker Desktop](https://www.docker.com/products/docker-desktop/). En Windows puede requerir WSL 2; seguir las indicaciones del instalador y abrir Docker Desktop hasta que el motor esté activo.
2. Instalar [Visual Studio Code](https://code.visualstudio.com/) si se desea editar el código, y [Postman](https://www.postman.com/downloads/) para realizar solicitudes gráficas.
3. Extraer el ZIP. Abrir la carpeta `PA3_Gestion_Academica_XYZ` en VS Code o PowerShell. Debe contener `docker-compose.yml`.
4. Ejecutar:

```powershell
docker compose up -d --build
docker compose ps
```

La primera ejecución necesita conexión a internet para descargar imágenes y dependencias. La base de datos se inicializa automáticamente. Si se desea modificar la contraseña local, copiar `.env.example` a `.env` antes del primer arranque y usar una contraseña alfanumérica para que sea válida en la URI de conexión. Las credenciales de ejemplo son exclusivamente de desarrollo. No se necesita instalar Node.js ni PostgreSQL por separado con Docker.

Comprobar en el navegador:

- http://localhost:3000/health
- http://localhost:3001/health
- http://localhost:3002/health
- http://localhost:3000/api/estudiantes
- http://localhost:3000/api/cursos

Las listas inicialmente están vacías (`[]`). Si un servicio no está listo, esperar a que `docker compose ps` indique que está en ejecución y revisar `docker compose logs estudiantes cursos`.

Para detener el sistema sin borrar sus datos: `docker compose down`. No usar `down -v` si se desea conservar registros.

## 5. API REST

URL base común: `http://localhost:3000`. También se puede acceder directamente a cada microservicio por su puerto.

| Método | Estudiantes | Cursos | Éxito |
|---|---|---|---|
| POST | /api/estudiantes | /api/cursos | 201 |
| GET | /api/estudiantes | /api/cursos | 200 |
| GET | /api/estudiantes/:id | /api/cursos/:id | 200 |
| PUT | /api/estudiantes/:id | /api/cursos/:id | 200 |
| DELETE | /api/estudiantes/:id | /api/cursos/:id | 204 |

Los ID son enteros positivos autogenerados. `PUT` reemplaza todos los campos editables, no es actualización parcial. Código único por entidad y correo único en estudiantes. Créditos enteros de 1 a 20 (regla de diseño propuesta). El código se normaliza a mayúsculas y el correo a minúsculas. No se aceptan campos extra.

Errores: 400 datos/ID inválidos, 404 recurso inexistente, 409 duplicado, 500 error inesperado, 502 microservicio no disponible desde el gateway, 503 base de datos no disponible en la ruta de salud.

Ejemplo de estudiante:

```json
{"codigo":"EST101","nombres":"Lucía","apellidos":"Mendoza","correo":"lucia@example.com","carrera":"Ingeniería de Sistemas"}
```

Ejemplo de curso:

```json
{"codigo":"CUR101","nombre":"Diseño de APIs","creditos":4,"docente":"Andrea Ruiz"}
```

## 6. Pruebas

### Postman
Importar `docs/Universidad_XYZ.postman_collection.json`. Con el sistema iniciado, ejecutar en orden Registrar, Listar, Consultar, Actualizar, Eliminar y Comprobar eliminación para cada recurso. La colección captura el ID devuelto al registrar. Si quedan registros de una ejecución anterior, utilizar códigos/correos nuevos o eliminar solo los registros de prueba existentes. También se incluye `requests.http` para la extensión REST Client de VS Code; actualizar los ID según las respuestas.

### Jest y Supertest
Con [Node.js](https://nodejs.org/) instalado, desde la raíz:

```powershell
npm --prefix estudiantes-service install
npm --prefix cursos-service install
npm --prefix estudiantes-service test
npm --prefix cursos-service test
```

Las pruebas HTTP usan repositorios en memoria para aislar los casos y no requieren PostgreSQL. La comprobación real de SQL es independiente:

```powershell
docker compose up -d --build
node scripts/verificar.js
```

Las comprobaciones nativas no requieren dependencias externas:

```powershell
npm --prefix estudiantes-service run test:unit
npm --prefix cursos-service run test:unit
npm --prefix api-gateway test
```

GitHub Actions ejecuta las pruebas de ambos servicios, las del gateway y la integración con PostgreSQL al publicar cambios. Revisar la pestaña Actions para obtener evidencia real.

Antes de presentar el proyecto, ejecutar las pruebas indicadas y comprobar que finalicen correctamente. Para la validación completa, iniciar los contenedores y ejecutar `node scripts/verificar.js`. Se pueden guardar capturas de la terminal, Postman y GitHub Actions como evidencia de funcionamiento.

## 7. GitHub sin compartir credenciales

Crear un repositorio vacío en https://github.com/new con nombre `PA3_Gestion_Academica_XYZ`. Se recomienda privado al principio; no agregar README ni otros archivos al crearlo si se usará la opción Git.

Opción recomendada (preserva archivos ocultos y facilita cambios): instalar [Git](https://git-scm.com/downloads), abrir PowerShell en la carpeta extraída y ejecutar:

```powershell
git init -b main
git add .
git commit -m "Implementar plataforma académica XYZ"
git remote add origin https://github.com/TU_USUARIO/PA3_Gestion_Academica_XYZ.git
git push -u origin main
```

Reemplazar `TU_USUARIO` por el usuario real. Si Git solicita identidad, configurar el nombre y correo que se desee asociar al commit. Iniciar sesión con el mecanismo oficial de Git cuando lo solicite. No subir `.env` ni `node_modules`.

Opción por navegador: extraer el ZIP, entrar al repositorio vacío y elegir **uploading an existing file**. Arrastrar el contenido de la carpeta, no el ZIP ni la carpeta contenedora. Comprobar que también se hayan subido `.github/workflows/pruebas.yml`, `.gitignore`, `.env.example` y los demás archivos ocultos. Si el navegador omite alguno, preferir la opción Git. Confirmar cambios con un commit.

GitHub almacena el código y puede correr las pruebas mediante Actions, pero no mantiene las API backend en ejecución permanente. Para la demostración se usa Docker local o un hosting de backend aparte.

## 8. Alcance y mejoras

Sistema académico de demostración. No incluye matrículas, autenticación, roles, frontend ni datos personales reales. Para producción sería necesario añadir autenticación, autorización, HTTPS, límites de solicitudes, respaldos, gestión de secretos, migraciones y monitoreo. El API Gateway implementa enrutamiento, no autorización.

Informe: [docs/INFORME.md](docs/INFORME.md).
