# Features y criterios de aceptación (MVP)

> **¿Para qué sirve este documento?**
> Traduce el `product.md` en **funcionalidades concretas** y define, para cada una,
> **cuándo se considera terminada** (criterios de aceptación).
>
> - **Cuándo se escribe:** después de cerrar `product.md` y antes de programar.
> - **Cuánto cambia:** a veces, si se ajusta el alcance. Cualquier cambio se acuerda en equipo.
> - **Quién lo usa:** quien implementa una feature (qué construir) y quien la revisa en el PR (qué comprobar).
>
> **Regla de oro:** una feature está hecha cuando **todos sus checkboxes se cumplen**. Ni más, ni menos.
> Si durante el desarrollo aparece algo nuevo, primero se añade aquí y luego se programa.

---

## Cómo se escribe una feature

Cada feature sigue esta plantilla:

```md
### F-XX · Nombre de la feature

**Como** <tipo de usuario>, **quiero** <acción>, **para** <beneficio>.

**Criterios de aceptación**
- [ ] Condición comprobable 1
- [ ] Condición comprobable 2

**Depende de:** F-YY (si aplica) · **Prioridad:** Must / Should / Could
```

- **ID (F-XX):** identificador único. Se usa en Trello, en ramas y en PRs (p. ej. rama `feature/F-01-login`).
- **Historia de usuario:** explica el *para qué*, no el *cómo*.
- **Criterios de aceptación:** frases que se puedan comprobar con un sí/no. Evitar cosas vagas como "que vaya rápido".
- **Prioridad:** *Must* = imprescindible para el MVP; *Should* = importante si da tiempo; *Could* = extra.

## Relación con Trello

Cada feature se convierte en una (o varias) tarjetas de Trello. La tarjeta lleva el ID en el título
(p. ej. `F-01 · Login`) y enlaza a esta sección. El spec dice **qué** hay que hacer; Trello dice **quién y en qué estado**.

---

## Mapa de features

**Estado:** 🟢 Revisado el 17/12/2026 contra el código entregado. Los criterios marcados con `[x]` se cumplen; los que siguen con `[ ]` están en [Pendientes conocidos](#pendientes-conocidos).

**Leyenda:** ✅ hecha · 🟡 hecha en parte o de otra forma · ⏳ no hecha

| ID | Feature | Qué hace | Prioridad | Estado |
|---|---|---|---|---|
| F-01 | Login | Acceso para los roles `admin` y `sales`. Todas las rutas protegidas salvo el login. | Must | 🟡 |
| F-02 | Buscador por dominio | El comercial escribe un dominio y la lista se queda con las empresas que coinciden. | Must | 🟡 |
| F-03 | Ficha de empresa | Datos de la empresa, señales técnicas, nota por producto con motivos, recomendación de Data y avisos. Se descarga en PDF. | Must | ✅ |
| F-04 | Mapa de calor por provincia | Mapa de España coloreado según la nota media de cada provincia (D-08). | Must | ✅ |
| F-05 | Filtro por pack / producto | El mapa y la lista se quedan con las empresas a las que conviene ofrecer el pack elegido. | Must | ✅ |
| F-06 | Lista de empresas por provincia | Al pulsar una provincia, la lista muestra solo sus empresas, ordenadas por lead score. | Must | ✅ |
| F-07a | Estado comercial | En la ficha, el comercial marca la situación de la empresa: por llamar, seguimiento, interesada, vendida o descartada. | Must | ✅ |
| F-07b | Notas de llamadas | En la ficha, añadir notas de cada llamada y ver su historial. | Should | ⏳ |
| F-08a | Lista de empresas priorizada | Lista única ordenada por lead score, con filtros (D-10). Sustituye a "próximas llamadas". | Must | 🟡 |
| F-08b | Pestañas por estado comercial | Separa las empresas según su situación comercial. | Must → pasa a siguiente versión (D-10) | ⏳ |
| F-09 | Más filtros | Por **número de empleados** y por **entorno** (Microsoft 365, Google Workspace, Windows, Mac). | Should | 🟡 |

---

## Seguridad común a todas las features

Salen de la [guía de desarrollo seguro](https://github.com/papaya1477/hornet-leads/blob/main/docs/GUIA_SEGURIDAD.md) de Ciber. Se cumplen en **todas** las features, además de sus propios criterios.

- [ ] Cada endpoint comprueba en el servidor la sesión y el rol. Si no se cumplen, deniega el acceso.
  _Hoy: todos comprueban la sesión. El rol se comprueba en el login y en `/api/sales-status`, pero no en `/api/data/*` (P-01)._
- [ ] El servidor valida toda la entrada (tipo, formato, longitud y valores permitidos), aunque el front ya lo haga.
  _Hoy: se validan login, dominio y estado comercial. Los parámetros de `/api/data/*` y el cuerpo de `/predecir` se reenvían a Data sin validar (P-03)._
- [x] Las consultas a la BD van parametrizadas.
- [x] Los errores devuelven un mensaje genérico. El detalle solo queda en el log del servidor (en producción).
- [x] Los textos se pintan con `{}` de React, nunca con `dangerouslySetInnerHTML`. El PDF también inserta los datos como texto.
- [x] El front nunca llama a la API de Data: lo hace el back, con un token de servicio guardado en `.env`.
- [x] No hay contraseñas, claves ni tokens en el repositorio ni en el front (lo vigila `gitleaks` en el pipeline `security`).
- [x] Cabeceras de seguridad con `helmet`, `x-powered-by` desactivado y CORS limitado al origen de `CLIENT_URL` con credenciales.

---

## Detalle de features

### F-01 · Login — 🟡

**Como** comercial, **quiero** entrar con mi email y contraseña, **para** que solo el equipo de ventas vea la información.

**Criterios de aceptación**
- [x] Se entra con email y contraseña, y al entrar se llega al dashboard.
- [x] Solo se aceptan correos del dominio de la empresa (`ALLOWED_DOMAIN` en `.env`).
- [x] Solo pueden entrar los roles `admin` y `sales`. Una cuenta `user` recibe el mismo mensaje que unas credenciales incorrectas, para no revelar qué cuentas existen.
- [x] Si el email o la contraseña fallan, el back responde el mismo mensaje en ambos casos.
- [ ] El front muestra ese mensaje en el formulario (hoy solo va a la consola, P-04).
- [x] Sin sesión, cualquier ruta del front lleva al login y cualquier endpoint del back (salvo login y logout) responde 401.
- [ ] Si una cuenta pasa a `user` con la sesión abierta, su siguiente petición se rechaza (hoy sigue entrando hasta que caduca el token, P-01).
- [x] La sesión se mantiene al recargar la página (`GET /api/user/me`).
- [x] Hay un botón de cerrar sesión que borra la cookie y lleva al login.
- [x] Las contraseñas se guardan con hash bcrypt, nunca en texto plano. Las cuentas se crean a mano en la BD (no hay registro).

**Seguridad propia del login**
- [x] La sesión es un JWT firmado y con caducidad de 1 hora, guardado en una cookie `HttpOnly`, `Secure` en producción y `SameSite` (`lax` en local, `none` en producción porque front y back están en dominios distintos). Nunca en `localStorage`.
- [ ] El JWT fija el algoritmo y el emisor al firmarlo y al verificarlo (P-05).
- [ ] La sesión se renueva mientras se usa la app y, al caducar, se vuelve al login (P-05).
- [x] Tras 10 intentos de login en 15 minutos desde la misma IP, se bloquean los siguientes.
- [x] Ningún endpoint devuelve contraseñas, ni siquiera con hash.
- [x] No hay endpoints para crear o listar usuarios (están comentados hasta que haya panel de admin).

**Depende de:** — · **Prioridad:** Must

> ✅ **Resuelto con Ciber:** la sesión dura **60 minutos**. Su guía ponía 15 como ejemplo, pero una llamada puede durar más y el comercial perdería la sesión antes de apuntar el resultado.

### F-02 · Buscador por dominio — 🟡

**Como** comercial, **quiero** escribir el dominio de una empresa, **para** encontrarla rápido.

> **Cambio respecto al plan:** el buscador no abre la ficha directamente: filtra la lista mientras se escribe, y la ficha se abre con **+ info** (D-09, D-10).

**Criterios de aceptación**
- [x] El buscador está visible en la cabecera del dashboard.
- [x] Al escribir, la lista se queda con las empresas cuyo dominio contiene el texto, sin recargar la página.
- [x] Si no hay coincidencias, se muestra un mensaje en lugar de una lista vacía.
- [ ] Busca en todas las empresas de Data, no solo en los lotes ya cargados en la lista (P-06).
- [ ] Acepta el dominio escrito de varias formas: `CRODA.com`, `www.croda.com` y `https://www.croda.com/` encuentran `croda.com` (hoy solo funciona sin `www.` ni protocolo).
- [x] El back solo acepta dominios válidos en `GET /api/data/empresas/:dominio`: rechaza URLs completas, IPs, puertos o rutas (`helpers/validDomain.js`).
- [x] Ese rechazo responde 400 con el mensaje "Dominio inválido".

**Depende de:** F-01, F-08a · **Prioridad:** Must

### F-03 · Ficha de empresa — ✅

**Como** comercial, **quiero** ver en una pantalla todo lo importante de una empresa, **para** preparar la llamada.

> **Cambio respecto al plan:** la ficha es una ventana dentro del dashboard, no una página con URL propia (D-09).

**Criterios de aceptación**
- [x] Se abre con el botón **+ info** de cada tarjeta, sin salir del dashboard ni perder los filtros.
- [x] Pide a Data el detalle por dominio (`GET /api/data/empresas/:dominio`) y, mientras llega, muestra "Actualizando ficha...".
- [x] **Datos de la empresa:** razón social, dominio, provincia, sector, CNAE, forma jurídica, empleados, facturación, crecimiento, resultado, origen y fecha.
- [x] **Señales técnicas:** proveedor de correo, pasarela de seguridad, MX, SPF, DMARC, Microsoft 365 verificado, Teams, Intune, competidores…
- [x] **Puntuaciones por producto:** nota de cada producto con sus motivos.
- [x] **Recomendación:** estado, siguiente producto a ofrecer (`nba`), productos posteriores, plan recomendado, probabilidad de venta, lead score y segmento.
- [x] **Avisos** de Data (p. ej. "Pasa a Microsoft 365", "Sube la nota"), si los hay.
- [x] Los códigos de Data se muestran con texto legible (p. ej. `total_protection` → "Total Protection"), los importes en euros y los booleanos como Sí/No.
- [x] Si falta un dato, se ve "—" en lugar de un hueco o de `null`.
- [x] El botón **Descargar PDF** abre una versión imprimible de la ficha.
- [x] Incluye el estado comercial (F-07a).
- [ ] La cabecera de la ficha muestra la prioridad y la nota de la empresa (hoy aparece "undefined", P-07).
- [ ] Si la API de Data falla, se muestran los datos de respaldo con el aviso de D-02 (respaldo sin activar, D-07).

**Depende de:** F-01 · **Prioridad:** Must

### F-04 · Mapa de calor por provincia — ✅

**Como** comercial, **quiero** ver en un mapa dónde están las mejores oportunidades, **para** decidir en qué zona centrarme.

> **Cambio respecto al plan:** el color depende de la nota media de la provincia, no del número de empresas a llamar (D-08).

**Criterios de aceptación**
- [x] Muestra todas las provincias de España. Canarias se dibuja recolocada bajo la península para que el mapa quepa entero.
- [x] El color de cada provincia depende de su `nota_media` en `/mapa-calor`: segmento alto (80–100), medio (50–79) o bajo (0–49).
- [x] Las provincias sin datos se ven en un color neutro.
- [x] Una leyenda explica qué rango representa cada color.
- [x] Al pasar el ratón por una provincia se resalta y se ve su nombre.
- [x] Al pulsar una provincia se filtra la lista (F-06); al pulsarla otra vez, o en "Quitar filtro", se quita.
- [x] En móvil, el mapa cabe a lo ancho de la pantalla sin desplazamiento horizontal.
- [ ] Al pasar el ratón se ve también el número de empresas de la provincia (el dato llega, pero el tooltip está desactivado).
- [ ] Si la API de Data falla, se aplica el respaldo de D-02 (sin activar, D-07).

**Depende de:** F-01 · **Prioridad:** Must

### F-05 · Filtro por pack / producto — ✅

**Como** comercial, **quiero** filtrar por un pack de Hornetsecurity, **para** preparar una campaña de ese pack.

**Criterios de aceptación**
- [x] Hay un selector con los 4 planes (Essential, Growth, Enterprise, Compliance & Awareness) y la opción "Todos los packs", que es la inicial.
- [x] Al elegir un pack, el mapa se vuelve a pedir a Data con ese producto (`/mapa-calor?producto=`).
- [x] La lista se queda con las empresas que tienen ese pack como plan recomendado, como `nba` o en `siguientes_productos`.
- [x] El mapa, la leyenda y la lista se actualizan sin recargar la página.
- [x] Si ninguna empresa encaja, se muestra un mensaje.
- [x] Un botón "Limpiar filtros" aparece cuando hay algún filtro activo y los quita todos.

**Depende de:** F-04 · **Prioridad:** Must

### F-06 · Lista de empresas por provincia — ✅

**Como** comercial, **quiero** ver las empresas de una provincia, **para** elegir a cuál llamar en esa zona.

**Criterios de aceptación**
- [x] Al pulsar una provincia en el mapa, la lista muestra solo sus empresas, sin salir del dashboard. El título cambia a "Empresas en …".
- [x] La lista pide a Data las empresas de esa provincia y respeta el resto de filtros.
- [x] Se ordena de mayor a menor `lead_score` (y, a igualdad, por probabilidad de venta y por empleados).
- [x] Cada tarjeta muestra nombre, probabilidad de venta, lead score, dominio, provincia, empleados, entorno, pack recomendado y estado de Data.
- [x] Al pulsar **+ info** se abre su ficha, y al cerrarla se conservan la provincia y los filtros.
- [x] Si la provincia no tiene empresas, se muestra un mensaje.
- [ ] La provincia también se puede elegir en un desplegable, para móvil.

**Depende de:** F-03, F-04, F-05 · **Prioridad:** Must

### F-07a · Estado comercial — ✅

**Como** comercial, **quiero** marcar en la ficha en qué punto está cada empresa, **para** saber con cuáles he hablado y cómo ha ido.

| Valor guardado | Texto en pantalla |
|---|---|
| `to_call` | Por llamar (si la empresa no tiene estado guardado) |
| `follow_up` | Seguimiento |
| `interested` | Interesada |
| `sold` | Vendida |
| `discarded` | Descartada |

**Criterios de aceptación**
- [x] Al abrir la ficha (botón **+ info**) aparece el estado comercial como opciones de selección única.
- [x] Si la empresa no tiene estado guardado, aparece marcado "Por llamar".
- [x] Al marcar una opción se guarda sin pulsar ningún botón, y se muestra "Guardado" o un mensaje de error.
- [x] Al cerrar y volver a abrir la ficha, se mantiene el estado guardado.
- [x] Se guarda un único estado por dominio, en la tabla `sales_status`.
- [x] `GET` y `PUT /api/sales-status/:domain` exigen sesión y rol `admin` o `sales`.
- [x] El back valida el dominio y solo acepta los 5 valores de la tabla. La BD también los restringe con un `CHECK`.

**Depende de:** F-01, F-03 · **Prioridad:** Must · **Estado:** hecha (16/12/2026)

### F-07b · Notas de llamadas — ⏳

**Como** comercial, **quiero** apuntar en la ficha notas de cada llamada, **para** recordar qué se habló con la empresa.

**Criterios de aceptación**
- [ ] En la ficha hay un campo de texto para añadir una nota de llamada.
- [ ] Al guardar se registran también el dominio, el usuario y la fecha. El usuario se toma de la sesión, no de lo que envía el front.
- [ ] El back exige que la nota no esté vacía y limita su longitud.
- [ ] La ficha muestra el historial de notas, de la más reciente a la más antigua, con quien escribió cada una (ver D-06).
- [ ] La nota nueva aparece en el historial sin recargar la página.

**Depende de:** F-07a · **Prioridad:** Should · **Estado:** no se ha hecho por falta de tiempo

### F-08a · Lista de empresas priorizada — 🟡

**Como** comercial, **quiero** ver al entrar a qué empresas llamar y qué ofrecerles, **para** empezar por las mejores oportunidades.

> **Cambio respecto al plan:** en lugar de una lista aparte de "próximas llamadas", hay una sola lista con filtros (D-10).

**Criterios de aceptación**
- [x] Al entrar, el dashboard muestra la lista global de empresas junto al mapa.
- [x] Junta las empresas de `/empresas` y `/potenciales` de Data, sin repetir ninguna (se unen por dominio).
- [x] Se ordena de mayor a menor `lead_score`. Las de lead score 100 se destacan.
- [x] Cada tarjeta muestra el pack recomendado; la ficha, los productos en orden (`nba` y después `siguientes_productos`).
- [x] Carga por lotes: muestra 50 y el botón "Cargar más empresas" pide los siguientes.
- [x] Al pulsar **+ info** se abre la ficha.
- [x] Mientras carga se ve un indicador; si no hay empresas o falla Data, un mensaje.
- [ ] Separa las empresas que Data recomienda `llamar` del resto (hoy se ven todas y el estado de Data aparece en la tarjeta).

**Depende de:** F-01, F-03 · **Prioridad:** Must

### F-08b · Pestañas por estado comercial — ⏳

**Como** comercial, **quiero** separar las empresas según su estado comercial, **para** no volver a ver como pendientes las que ya he trabajado.

| Estado comercial (F-07a) | Pestaña |
|---|---|
| `to_call` o sin estado | **Por llamar** |
| `follow_up` | **Seguimiento** |
| `interested` | **Interesadas** |
| `sold` | **Vendidas** |
| `discarded` | **Descartadas** |

**Criterios de aceptación**
- [ ] El dashboard abre en la pestaña "Por llamar".
- [ ] Cada empresa está en una sola pestaña, según la tabla anterior.
- [ ] Al cambiar el estado en la ficha y volver al dashboard, la empresa está en su nueva pestaña.
- [ ] Las empresas con estado guardado aparecen en su pestaña aunque Data no las recomendara `llamar`.
- [ ] La ficha y la lista por provincia (F-06) muestran la misma situación que la pestaña.

**Depende de:** F-07a, F-08a · **Prioridad:** pasa a la siguiente versión (D-10). Necesita un endpoint que devuelva todos los estados guardados de una vez.

### F-09 · Más filtros — 🟡

**Como** comercial, **quiero** filtrar por tamaño y por entorno tecnológico, **para** hacer campañas más precisas (p. ej. contra un competidor).

**Criterios de aceptación**
- [x] Filtro por número de empleados: 1–10, 11–50, 51–200 y más de 200.
- [x] Filtro por entorno: Microsoft 365, Google Workspace, Windows y Mac. El entorno se deduce del proveedor de correo y de los motivos de las puntuaciones de Data.
- [x] Los filtros se combinan entre sí y con la provincia, el dominio y el pack.
- [ ] Filtro por estado de Data (`llamar`, `nutrir`, `excluir_grupo`, `sin_datos`).
- [ ] Filtro por pasarela de seguridad / competidor.

**Depende de:** F-08a · **Prioridad:** Should

---

## Pendientes conocidos

Lo que queda por hacer, ordenado de más a menos importante. Cada punto se referencia arriba como `P-XX`.

| ID | Qué falta | Dónde | Feature |
|---|---|---|---|
| P-01 | `/api/data/*` no usa el middleware de rol, y el rol se lee del token, así que una cuenta que pasa a `user` sigue entrando hasta que caduca (máx. 1 h). Solución: añadir `role` en `data.routes.js` y comprobar el rol en la BD en `verifyToken`. | `backend/routes/data.routes.js`, `backend/middlewares/verifyToken.js` | F-01, seguridad |
| ~~P-02~~ | ✅ Resuelto el 17/12/2026 (PR #59): un dominio no válido en `GET /api/data/empresas/:dominio` responde 400. | `backend/controller/data.controller.js` | F-02 |
| P-03 | Los parámetros de `/api/data/*` y el cuerpo de `POST /api/data/predecir` se reenvían a Data sin validar. Solución: validar con `express-validator` solo los parámetros que acepta cada endpoint. | `backend/routes/data.routes.js` | Seguridad |
| P-04 | El formulario de login no muestra el error al usuario: solo lo escribe en la consola. | `frontend/src/pages/Login/Login.jsx` | F-01 |
| P-05 | El JWT no fija algoritmo ni emisor, y no se renueva: a la hora caduca aunque se esté usando la app, y el front no redirige al login cuando una petición da 401. | `backend/controller/user.controller.js`, `frontend/src/services/api.service.js` | F-01 |
| P-06 | El buscador solo busca en las empresas ya cargadas en la lista. | `frontend/src/pages/Dashboard/Dashboard.jsx` | F-02 |
| P-07 | La cabecera de la ficha usa `_priority` y `_score`, que ya no se calculan: se ve "undefined (undefined/100)". | `frontend/src/pages/Dashboard/components/CompanyDetailModal.jsx` | F-03 |
| P-08 | El respaldo de D-02 está sin activar: la tabla `cache` existe, pero el código que la usa está comentado. | `backend/services/data.service.js` | D-02, D-07 |
| P-09 | Los tests de `backend/test/user.test.js` prueban endpoints que ya no existen (registro y CRUD de usuarios). Hay que reescribirlos para login, `me`, logout y `sales-status`. | `backend/test/` | — |
