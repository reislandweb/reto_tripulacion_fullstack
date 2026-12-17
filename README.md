<a id="top"></a>

# Prospección comercial App

Herramienta interna para que el equipo comercial de **Hornetsecurity** sepa **a qué pymes españolas llamar y qué ofrecerles**.

Proyecto del Desafío de Tripulaciones (The Bridge, diciembre de 2026), vertical **Full Stack**, en colaboración con las verticales de **Data Science** y **Ciberseguridad**.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Sass](https://img.shields.io/badge/Sass-CC6699?logo=sass&logoColor=white)

## Índice

- [El problema](#el-problema)
- [Qué hace la app](#qué-hace-la-app)
- [Arquitectura](#arquitectura)
- [Puesta en marcha](#puesta-en-marcha)
- [API](#api)
- [Seguridad](#seguridad)
- [Estado del proyecto](#estado-del-proyecto)
- [Metodología](#metodología)
- [Equipo](#equipo)

## El problema

Hornetsecurity vende seguridad para **Microsoft 365** a través de partners, y quiere llegar directamente a pymes españolas. Su comercial no sabe qué empresas merece la pena contactar ni qué ofrecerles sin investigarlas a mano: si usan Microsoft 365, si ya tienen un competidor, qué producto tiene más opciones de venderse…

**Data Science** analiza las empresas y las puntúa; **nosotros** convertimos esas puntuaciones en una herramienta de trabajo diaria para el comercial.

<p align="right"><a href="#top">⬆ Volver arriba</a></p>

## Qué hace la app

| | Funcionalidad |
|---|---|
| 🔐 | **Login** con correo corporativo. Solo entran los roles `admin` y `sales`. |
| 🗺️ | **Mapa de calor de España** por provincias, coloreado por la nota media de sus empresas. Al pulsar una provincia, la lista se filtra. |
| 📋 | **Lista de empresas** ordenada por lead score, con probabilidad de venta, entorno (Microsoft 365, Google…) y pack recomendado. |
| 🔎 | **Filtros** combinables: dominio, provincia, número de empleados, pack de Hornetsecurity y entorno tecnológico. |
| 🗂️ | **Ficha de empresa**: datos, señales técnicas (correo, SPF, DMARC, competidores), nota por producto con sus motivos, recomendación y avisos. **Descarga en PDF.** |
| 📌 | **Estado comercial** en la ficha: por llamar, seguimiento, interesada, vendida o descartada. Se guarda al momento y lo comparte todo el equipo. |

Diseño *mobile first*, oscuro y sobrio, con la identidad de Hornetsecurity (ver [`frontend/AGENTS.md`](frontend/AGENTS.md)).

<p align="right"><a href="#top">⬆ Volver arriba</a></p>

## Arquitectura

```
Front (React SPA) ──cookie──► Back (Express) ──token──► API de Data
                                   │
                                   └──► PostgreSQL (usuarios y estado comercial)
```

- El **front** solo habla con nuestro back.
- El **back** autentica, guarda el estado comercial y reenvía a Data las peticiones de empresas con un token de servicio que nunca sale del servidor.
- **PostgreSQL** guarda solo lo que genera la app; los datos de empresas son de Data y no se copian.

| Capa | Tecnologías |
|---|---|
| Front | React 19, React Router, Vite, Sass, ECharts (mapa) |
| Back | Node.js, Express 5, JWT, bcrypt, express-validator, helmet, express-rate-limit |
| BD | PostgreSQL |
| Calidad | Jest + Supertest · GitHub Actions (gitleaks, semgrep, npm audit, trivy) · Dependabot |

```
├── backend/     API Express (routes → controller → models / services)
├── frontend/    SPA React
└── docs/specs/  Especificaciones (producto, features, arquitectura)
```

Dentro de `frontend/src/`:

| Carpeta | Qué contiene |
|---|---|
| `routes/` | Router y `PrivateRoute` (comprueba la sesión con `/api/user/me`) |
| `pages/Login/` | Pantalla de login |
| `pages/Dashboard/` | Dashboard: cabecera, filtros, mapa, lista de empresas y ficha |
| `pages/Dashboard/hooks/useDashboardData.js` | Carga, une y pagina las empresas de Data |
| `services/` | Llamadas al back (`api.service.js` envía siempre la cookie) |
| `utils/` | Normalización de datos, filtros, detección de entorno y PDF |
| `styles/hornet/` | Sistema de diseño: tokens, mixins y componentes `hs-` (normas en [`frontend/AGENTS.md`](frontend/AGENTS.md)) |

Detalle completo, endpoints y contrato con Data: [`docs/specs/architecture.md`](docs/specs/architecture.md).

<p align="right"><a href="#top">⬆ Volver arriba</a></p>

## Puesta en marcha

### Requisitos

- Node.js 22 o superior
- Una base de datos PostgreSQL **con SSL** (la conexión exige certificado válido; vale una BD en la nube)
- URL y token de la API de Data

### 1. Base de datos

Ejecuta [`backend/sql/schema.sql`](backend/sql/schema.sql) en tu base de datos. Crea las tablas `users`, `sales_status` y `cache`.

No hay registro de usuarios: las cuentas se crean a mano, con la contraseña cifrada con bcrypt y el rol `sales` o `admin`. Por ejemplo, para generar el hash:

```bash
cd backend
node -e "console.log(require('bcryptjs').hashSync('TuContraseña', 12))"
```

```sql
INSERT INTO users (username, email, password, role)
VALUES ('Nombre', 'nombre@tuempresa.com', '<hash>', 'sales');
```

### 2. Back

```bash
cd backend
npm install
cp .env.example .env    # y rellena los valores
npm run dev             # http://localhost:3000
```

| Variable | Para qué |
|---|---|
| `PORT` | Puerto del servidor (3000 por defecto) |
| `NODE_ENV` | `production` en el despliegue: cookies seguras y errores genéricos |
| `CLIENT_URL` | URL del front, para CORS |
| `ALLOWED_DOMAIN` | Dominio de correo permitido en el login (p. ej. `@tuempresa.com`) |
| `JWT_SECRET` | Clave larga y aleatoria para firmar las sesiones |
| `DATA_API_URL` · `DATA_API_TOKEN` | API de Data |
| `PG_HOST` · `PG_PORT` · `PG_DATABASE` · `PG_USER` · `PG_PASSWORD` | PostgreSQL |

### 3. Front

```bash
cd frontend
npm install
npm run dev             # http://localhost:5173
```

En local, Vite reenvía `/api` al back en el puerto 3000, así que no hace falta configurar nada. En producción, define `VITE_API_URL` con la URL pública del back (terminada en `/api`).

### Scripts

| Dónde | Comando | Qué hace |
|---|---|---|
| `backend` | `npm run dev` | Arranca el servidor y lo reinicia al guardar |
| `backend` | `npm start` | Arranca el servidor |
| `backend` | `npm test` | Tests de integración (Jest + Supertest) |
| `frontend` | `npm run dev` | Servidor de desarrollo |
| `frontend` | `npm run build` | Compila para producción en `dist/` |
| `frontend` | `npm run lint` | ESLint |

<p align="right"><a href="#top">⬆ Volver arriba</a></p>

## API

Todas las rutas empiezan por `/api` y, salvo login y logout, exigen sesión.

| Método | Ruta | Qué hace |
|---|---|---|
| POST | `/user/login` | Inicia sesión y crea la cookie |
| POST | `/user/logout` | Cierra la sesión |
| GET | `/user/me` | Devuelve el usuario de la sesión |
| GET | `/data/empresas` | Empresas de Data (filtros y paginación) |
| GET | `/data/empresas/:dominio` | Ficha completa de una empresa |
| GET | `/data/potenciales` | Empresas con potencial por producto |
| GET | `/data/mapa-calor` | Datos agregados por provincia |
| GET | `/data/avisos` | Avisos de cambios en las empresas |
| POST | `/data/predecir` | Predicción del modelo de Data |
| GET | `/sales-status/:domain` | Estado comercial de una empresa |
| PUT | `/sales-status/:domain` | Guarda el estado comercial |

Parámetros, respuestas y errores en [`architecture.md`](docs/specs/architecture.md#5-api-propia).

<p align="right"><a href="#top">⬆ Volver arriba</a></p>

## Seguridad

Seguimos la [guía de desarrollo seguro](https://github.com/papaya1477/hornet-leads/blob/main/docs/GUIA_SEGURIDAD.md) del equipo de Ciberseguridad, que revisa y aprueba las PRs a `main`.

- Sesión con **JWT en cookie `HttpOnly`** (`Secure` y `SameSite` en producción), de 1 hora.
- Contraseñas con **bcrypt**, mensaje de error idéntico para correo o contraseña incorrectos y **límite de 10 intentos** cada 15 minutos.
- **Validación en el servidor** de toda entrada propia y **consultas SQL parametrizadas**.
- `helmet`, CORS limitado al front y errores genéricos en producción.
- El token de Data **solo vive en el back**.
- Pipeline `security` obligatorio en cada PR: secretos (gitleaks), análisis estático (semgrep), dependencias (npm audit) y configuración (trivy).

<p align="right"><a href="#top">⬆ Volver arriba</a></p>

## Estado del proyecto

| Feature | Estado |
|---|---|
| Login y rutas protegidas | ✅ |
| Mapa de calor por provincia | ✅ |
| Lista de empresas con filtros | ✅ |
| Ficha de empresa + PDF | ✅ |
| Estado comercial | ✅ |
| Notas de llamadas | ⏳ Siguiente versión |
| Pestañas por estado comercial | ⏳ Siguiente versión |
| Respaldo si cae la API de Data | ⏳ Tabla creada, sin activar |

La lista completa de criterios cumplidos y pendientes está en [`features.md`](docs/specs/features.md#pendientes-conocidos).

<p align="right"><a href="#top">⬆ Volver arriba</a></p>

## Metodología

### Spec Driven Development

Primero se escribe y se aprueba qué hay que construir, y después se programa.

| Dónde | Qué contiene |
|---|---|
| [product.md](docs/specs/product.md) | Qué hacemos, para quién y las decisiones tomadas (D-01 a D-10) |
| [features.md](docs/specs/features.md) | Las funcionalidades, sus criterios de aceptación y su estado |
| [architecture.md](docs/specs/architecture.md) | Cómo está construida la app y qué intercambia con Data |
| Trello | Quién hace qué y en qué estado está |

### Git

#### Ramas

| Rama | Para qué |
|---|---|
| `main` | Versión estable. Solo recibe PRs desde `develop`, aprobadas por Ciber. |
| `develop` | Donde se junta el trabajo de todos. No se hace commit directo. |
| `feature/F-XX-nombre` | Una feature del spec. Ej.: `feature/F-01-login` |
| `fix/…`, `docs/…`, `chore/…` | Lo que no es una feature. Ej.: `fix/schema-users` |

Las ramas salen siempre de `develop` actualizada.

#### Commits: Conventional Commits

```
tipo(ámbito): descripción corta
```

| Tipo | Cuándo |
|---|---|
| `feat` | Funcionalidad nueva |
| `fix` | Corregir un error |
| `docs` | Solo documentación |
| `style` | Formato del código, sin cambiar lo que hace (los estilos CSS nuevos son `feat`) |
| `refactor` | Reorganizar código sin cambiar lo que hace |
| `test` | Añadir o corregir tests |
| `chore` | Dependencias, configuración, tareas de mantenimiento |

- **Ámbito** (opcional): `front`, `back`, `db` o `specs`.
- **Descripción:** en español, en infinitivo, en minúscula, sin punto final y de unos 70 caracteres como máximo.
- **Un commit, un cambio.** Si la descripción necesita una "y", probablemente sean dos commits.

```
feat(back): añadir endpoint de login
fix(db): corregir valor por defecto de la columna role
docs(specs): añadir criterios de aceptación de F-04
```

#### Pull requests y merges

1. La rama de destino es `develop`. **Ojo:** GitHub propone `main` por defecto.
2. El título sigue el formato de los commits e incluye el ID de la feature: `feat: F-01 login`.
3. Se rellena la plantilla, incluida la checklist de seguridad de Ciber.
4. Se fusiona con **Create a merge commit** (equivale a `--no-ff`), nunca con *Squash* ni *Rebase*: así se ve en el historial qué commits pertenecen a cada feature.
5. Para actualizar tu `develop` local se usa `git pull --ff-only`.

<p align="right"><a href="#top">⬆ Volver arriba</a></p>

## Equipo

**Full Stack:** Lucas Dos Reis · Borja · Yuss

Con la colaboración de las verticales de **Data Science** (datos y modelo de puntuación) y **Ciberseguridad** (guía de seguridad, pipeline y revisión de PRs).

<p align="right"><a href="#top">⬆ Volver arriba</a></p>
