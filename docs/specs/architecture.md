# Arquitectura y contratos

> **¿Para qué sirve este documento?**
> Explica **cómo está construida** la app y **qué intercambia** con la API de Data.
> Lo que iba a ser `contracts.md` está aquí, en [Contrato con la API de Data](#contrato-con-la-api-de-data).
>
> - **Cuándo se escribe:** después de `product.md` y `features.md`. Este se ha escrito al final, a partir del código entregado (17/12/2026).
> - **Cuánto cambia:** cada vez que se añade un endpoint, una tabla o una variable de entorno.
> - **Quién lo lee:** quien se incorpora al proyecto o tiene que tocar el back o la conexión con Data.

---

## 1. Visión general

```
┌──────────────┐  cookie HttpOnly   ┌────────────────────┐  Bearer token   ┌──────────────┐
│  Front       │ ─────────────────► │  Back              │ ──────────────► │  API de Data │
│  React + Vite│ ◄───────────────── │  Node + Express    │ ◄────────────── │  (empresas,  │
│  (SPA)       │       JSON         │  /api/...          │      JSON       │  mapa, etc.) │
└──────────────┘                    └─────────┬──────────┘                 └──────────────┘
                                              │ pg (SSL)
                                              ▼
                                    ┌────────────────────┐
                                    │  PostgreSQL        │
                                    │  users             │
                                    │  sales_status      │
                                    │  cache (sin usar)  │
                                    └────────────────────┘
```

- El **front** nunca habla con Data ni con la BD: solo con nuestro back.
- El **back** hace tres cosas: autenticar (JWT en cookie), guardar lo que es nuestro (estado comercial) y reenviar a Data las peticiones de datos de empresas añadiendo el token de servicio (D-07).
- **PostgreSQL** solo guarda datos propios de la app (D-02, D-03).

## 2. Stack

| Capa | Tecnología |
|---|---|
| Front | React 19, React Router, Vite, Sass (sistema de diseño `hs-` propio), ECharts + `es-atlas` para el mapa |
| Back | Node.js, Express 5, `jsonwebtoken`, `bcryptjs`, `express-validator`, `express-rate-limit`, `helmet`, `cors`, `cookie-parser`, `morgan` |
| BD | PostgreSQL (`pg`), conexión con SSL |
| Tests | Jest + Supertest (back) |
| CI | GitHub Actions `security`: gitleaks, semgrep, npm audit y trivy. Dependabot semanal |

## 3. Estructura de carpetas

```
backend/
├── server.js              # Arranca el servidor (PORT)
├── app.js                 # Express: helmet, CORS, parseo, logs y rutas
├── config/db_pgsql.js     # Pool de PostgreSQL
├── routes/                # Rutas: user, data, salesStatus
├── controller/            # Lógica de cada endpoint
├── models/                # Acceso a la BD
├── sql/                   # schema.sql, consultas parametrizadas y datos ficticios
├── services/data.service.js  # Cliente de la API de Data (timeout 5 s)
├── middlewares/           # verifyToken, role, rateLimit, runValidation, errores
├── validation/            # Reglas de express-validator
├── helpers/               # validDomain, formatUrl
└── test/                  # Tests de integración

frontend/src/
├── main.jsx · routes/     # Router y ruta privada
├── Layouts/App.jsx        # Header + Dashboard + Footer
├── pages/Login/           # Pantalla de login
├── pages/Dashboard/       # Dashboard: topbar, filtros, mapa, lista y ficha
│   ├── components/
│   └── hooks/useDashboardData.js   # Carga, unión y paginación de empresas
├── services/              # Llamadas a nuestro back (api, auth, data, salesStatus)
├── utils/                 # Normalización de datos, filtros, entorno, PDF
└── styles/hornet/         # Sistema de diseño (tokens, mixins, componentes)
```

## 4. Flujo de una petición

**Ejemplo: el comercial abre el dashboard.**

1. `PrivateRoute` llama a `GET /api/user/me`. Si responde 401, redirige a `/login`.
2. `useDashboardData` pide a la vez `GET /api/data/mapa-calor`, `GET /api/data/empresas` y `GET /api/data/potenciales` (lotes de 25).
3. En el back, `verifyToken` comprueba la cookie, y `data.controller` llama a `fetchFromApi`, que añade `Authorization: Bearer DATA_API_TOKEN` y corta a los 5 s.
4. El front une `empresas` y `potenciales` por dominio, normaliza cada registro (`utils/dashboardDataMapper.js`) y, en segundo plano, pide el detalle de cada dominio para completar el entorno (máx. 6 peticiones a la vez).
5. Los filtros y la ordenación se aplican en el front sobre lo ya cargado.

**Ejemplo: el comercial cambia el estado comercial.**

`PUT /api/sales-status/:domain` → `verifyToken` → `role` → validación de dominio y estado → `INSERT … ON CONFLICT DO UPDATE` en `sales_status`.

## 5. API propia

Todas las rutas cuelgan de `/api`. Las respuestas son JSON.

### Usuarios — `/api/user`

| Método | Ruta | Protección | Qué hace |
|---|---|---|---|
| POST | `/login` | Rate limit (10 / 15 min por IP) + validación | Comprueba email (dominio permitido), contraseña y rol. Crea la cookie `token` (1 h) y devuelve `{ id, username, email, role }`. |
| POST | `/logout` | — | Borra la cookie. |
| GET | `/me` | Sesión | Devuelve el usuario de la sesión. Lo usa el front para saber si hay sesión. |

### Datos de empresas — `/api/data` (reenvío a Data)

| Método | Ruta | Protección | Parámetros que usa el front |
|---|---|---|---|
| GET | `/empresas` | Sesión | `provincia`, `sector`, `estado`, `limit`, `offset` |
| GET | `/empresas/:dominio` | Sesión + dominio válido | — |
| GET | `/potenciales` | Sesión | `producto`, `provincia`, `sector`, `segmento`, `nota_min`, `limit`, `offset` |
| GET | `/mapa-calor` | Sesión | `producto` |
| GET | `/avisos` | Sesión | `desde`, `tipo`, `limit`, `offset` |
| POST | `/predecir` | Sesión | Cuerpo JSON que se reenvía tal cual |

El back reenvía los parámetros de consulta sin modificarlos (pendiente P-03 en `features.md`).

### Estado comercial — `/api/sales-status`

| Método | Ruta | Protección | Qué hace |
|---|---|---|---|
| GET | `/:domain` | Sesión + rol `admin`/`sales` + dominio válido | Devuelve `{ domain, status }`. Si no hay fila, `status` es `to_call`. |
| PUT | `/:domain` | Igual + `status` en la lista permitida | Cuerpo `{ "status": "follow_up" }`. Guarda y devuelve `{ domain, status, updated_at }`. |

### Errores

| Código | Cuándo |
|---|---|
| 400 | Validación fallida (`runValidation`) |
| 401 | Sin sesión, sesión caducada, credenciales incorrectas o rol sin acceso |
| 404 | Ruta que no existe |
| 429 | Demasiados intentos de login |
| _El de Data_ | Si la API de Data responde con error, `/api/data/*` devuelve el mismo código (p. ej. 404 si no tiene ese dominio) |
| 500 | Error interno, o Data no responde en 5 s. En producción, el mensaje es genérico |

## 6. Contrato con la API de Data

**Conexión:** URL base en `DATA_API_URL` y token en `DATA_API_TOKEN` (solo en el `.env` del back). Tiempo máximo de espera: 5 s.

**Forma de las respuestas.** Los listados llegan como `{ datos: [...] }` (el front también acepta un array directo). Cada registro puede traer los objetos `empresa` y `recomendacion`, o los campos de empresa en la raíz.

`GET /empresas/:dominio` devuelve la ficha completa:

| Bloque | Campos que usamos |
|---|---|
| `empresa` | `dominio`, `razon_social`, `provincia`, `sector`, `cnae`, `forma_juridica`, `empleados`, `facturacion_eur`, `fuente_facturacion`, `crecimiento_ventas`, `resultado_eur`, `origen`, `actualizado_en` |
| `senales` | `proveedor_correo`, `pasarela`, `mx_principal`, `grupo_hornet`, `spf_*`, `dmarc_politica`, `dmarc_pct`, `m365_verificado`, `tenant_tipo`, `autodiscover`, `intune`, `teams`, `adfs`, `competidor_awareness`, `competidor_dmarc` |
| `puntuaciones[]` | `producto`, `nota`, `motivos[]`, `calculado_en` |
| `recomendacion` | `estado`, `nba`, `siguientes_productos[]`, `plan_recomendado`, `prob_venta`, `lead_score`, `segmento`, `calculado_en` |
| `avisos[]` | `id`, `fecha`, `tipo` (`sube_nota`, `paso_a_m365`…), `detalle`, `nota_antes`, `nota_despues` |

`GET /mapa-calor` devuelve `{ datos: [...] }` con una fila por provincia (y producto): `provincia`, `nota_media`, `empresas_llamar`, `segmento_alta`.

**Valores de Data que mostramos traducidos**

| Código | Texto |
|---|---|
| `plan_1_essential` … `plan_4_compliance_awareness` | Plan 1 · Essential … Plan 4 · Compliance & Awareness |
| `total_protection`, `total_backup`, `dmarc_manager`, `security_awareness` | Total Protection, Total Backup, DMARC Manager, Security Awareness |
| `proveedor_correo` / motivos con `m365`, `google`, `windows`, `mac` | Microsoft 365, Google Workspace, Windows, Mac (`utils/companyEnvironment.js`) |

**Lo que podríamos dar a Data:** el estado comercial de cada empresa (`sales_status`), para mejorar el modelo. No está hecho.

## 7. Base de datos

Script: [`backend/sql/schema.sql`](../../backend/sql/schema.sql).

| Tabla | Para qué | Columnas clave |
|---|---|---|
| `users` | Cuentas de acceso | `users_id`, `username`, `email` (único), `password` (hash bcrypt), `role` (`admin` / `sales` / `user`, D-05) |
| `sales_status` | Estado comercial, una fila por dominio (D-04) | `domain` (PK), `status` (con `CHECK` de los 5 valores), `updated_at` |
| `cache` | Última respuesta buena de Data (D-02). **Creada pero sin usar** (D-07) | `id` (siempre 1), `data` (JSONB), `updated_at` |

`backend/sql/datos_ficticios.sql` crea y rellena con 5 empresas unas tablas que imitan las de Data (`empresas`, `senales`, `puntuaciones`, `recomendaciones`, `avisos`, `resultados_llamadas`). Se usó para desarrollar antes de tener la API y no se usa en producción.

## 8. Variables de entorno

**Back** (`backend/.env`, ver `backend/.env.example`)

| Variable | Para qué |
|---|---|
| `PORT` | Puerto del servidor (por defecto 3000) |
| `NODE_ENV` | `production` activa cookies `Secure` + `SameSite=None` y oculta el detalle de los errores |
| `CLIENT_URL` | Origen del front permitido por CORS |
| `ALLOWED_DOMAIN` | Dominio de correo con el que se puede entrar (p. ej. `@empresa.com`) |
| `JWT_SECRET` | Clave para firmar las sesiones |
| `DATA_API_URL` · `DATA_API_TOKEN` | URL y token de la API de Data |
| `PG_HOST` · `PG_PORT` · `PG_DATABASE` · `PG_USER` · `PG_PASSWORD` | Conexión a PostgreSQL |

**Front** (`frontend/.env`)

| Variable | Para qué |
|---|---|
| `VITE_API_URL` | URL del back en producción (p. ej. `https://…/api`). En local no hace falta: Vite reenvía `/api` a `http://localhost:3000`. |

## 9. Seguridad aplicada

Resumen; el detalle por criterio está en `features.md`.

- Sesión en JWT dentro de cookie `HttpOnly`, `Secure` y `SameSite` en producción. Nunca en `localStorage`.
- Contraseñas con bcrypt. Mismo mensaje para email o contraseña incorrectos. Rate limit en el login.
- Validación en el servidor con `express-validator`; dominios validados con `helpers/validDomain.js`.
- Consultas SQL parametrizadas (`$1`, `$2`…), nunca concatenadas.
- `helmet`, `x-powered-by` desactivado, CORS limitado a `CLIENT_URL`.
- Errores genéricos en producción.
- El token de Data solo vive en el back.
- Pipeline `security` obligatorio en las PRs: gitleaks (secretos), semgrep (SAST), npm audit (dependencias) y trivy.
