-- Active: 1796993524955@@dpg-dcdd621ksfps73a6oq0g-a.frankfurt-postgres.render.com@5432@bbdd_fullstack

DROP TABLE IF EXISTS users CASCADE;

--  CREACIÓN DE ESTRUCTURA
CREATE TABLE IF NOT EXISTS users (W
    users_id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Insertar usuario de prueba
INSERT INTO users (username, email, password)
VALUES (
  'admin_prueba',
  'admin@cosmosvault.test',
  '123456'
)