CREATE TABLE IF NOT EXISTS estudiantes (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo VARCHAR(30) NOT NULL UNIQUE CHECK (length(btrim(codigo)) > 0),
  nombres VARCHAR(100) NOT NULL CHECK (length(btrim(nombres)) > 0),
  apellidos VARCHAR(100) NOT NULL CHECK (length(btrim(apellidos)) > 0),
  correo VARCHAR(150) NOT NULL UNIQUE CHECK (length(btrim(correo)) > 0),
  carrera VARCHAR(120) NOT NULL CHECK (length(btrim(carrera)) > 0)
);
