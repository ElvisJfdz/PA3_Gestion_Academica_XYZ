CREATE TABLE IF NOT EXISTS cursos (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo VARCHAR(30) NOT NULL UNIQUE CHECK (length(btrim(codigo)) > 0),
  nombre VARCHAR(150) NOT NULL CHECK (length(btrim(nombre)) > 0),
  creditos INTEGER NOT NULL CHECK (creditos BETWEEN 1 AND 20),
  docente VARCHAR(120) NOT NULL CHECK (length(btrim(docente)) > 0)
);
