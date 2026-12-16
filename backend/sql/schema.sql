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

-- Última respuesta buena de la API de Data (D-02). Siempre tiene una sola fila.
CREATE TABLE IF NOT EXISTS cache (
    id INTEGER PRIMARY KEY,
    data JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Situación comercial de cada empresa (F-07 simplificada). Una fila por dominio.
CREATE TABLE IF NOT EXISTS sales_status (
    domain VARCHAR(255) PRIMARY KEY,
    status VARCHAR(20) NOT NULL DEFAULT 'to_call'
        CHECK (status IN ('to_call', 'follow_up', 'interested', 'sold', 'discarded')),
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);