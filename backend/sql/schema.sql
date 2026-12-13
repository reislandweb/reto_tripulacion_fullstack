-- Active: 1796993524955@@dpg-dcdd621ksfps73a6oq0g-a.frankfurt-postgres.render.com@5432@bbdd_fullstack

DROP TABLE IF EXISTS users CASCADE;

--  CREACIÓN DE ESTRUCTURA
CREATE TABLE IF NOT EXISTS users (
    users_id SERIAL PRIMARY KEY,
    username VARCHAR(150) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password VARCHAR(255),
    role VARCHAR(20) DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Insertar usuario de prueba
INSERT INTO users (username, email, password, role)
VALUES (
  'admin_prueba',
  'admin@ejemplo.com',
  '123456',
  'user'
);

-- Última respuesta buena de la API de Data (D-02). Siempre tiene una sola fila.
CREATE TABLE IF NOT EXISTS cache (
    id INTEGER PRIMARY KEY,
    data JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);