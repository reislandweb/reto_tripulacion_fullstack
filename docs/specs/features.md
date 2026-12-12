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

**Estado:** 🟡 Pendiente de aprobación del equipo. Todas las features Must están desarrolladas más abajo. F-09 se desarrollará si se llega a la ronda 2.

| ID | Feature | Qué hace | Prioridad |
|---|---|---|---|
| F-01 | Login | Acceso para los roles `admin` y `sales`. Todas las rutas protegidas salvo el login. | Must |
| F-02 | Buscador por dominio | El comercial escribe un dominio (p. ej. `croda.com`) y llega a la ficha de esa empresa. | Must |
| F-03 | Ficha de empresa | Datos de la empresa, estado del lead (llamar / nutrir / excluir), lead score, producto recomendado y motivos. | Must |
| F-04 | Mapa de calor por provincia | Mapa de España coloreado según cuántas empresas hay que llamar en cada provincia. | Must |
| F-05 | Filtro por producto | El mapa cuenta solo las empresas a las que conviene ofrecer el producto elegido. Sirve para "campañas de un producto". | Must |
| F-06 | Lista de empresas por provincia | Al pulsar una provincia, lista de sus empresas ordenadas por lead score, con acceso a la ficha. | Must |
| F-07 | Registro de llamadas | En la ficha, formulario para apuntar una llamada (productos ofrecidos, resultado, notas) y listado del historial. | Must |
| F-08a | Lista de próximas llamadas | Lo primero del dashboard, antes del filtro y el mapa: empresas a las que llamar, por lead score, con los productos que ofrecer. | Must |
| F-08b | Pestañas de la lista | Separa las empresas según su situación: por llamar, seguimiento, interesadas, vendidas y descartadas. | Must (la última en hacerse) |
| F-09 | Más filtros del mapa | Por **estado del lead** (ver también las de `nutrir`) y por **proveedor de correo** (M365, Google, pasarela…). Útil para "campañas contra un competidor". | Should (ronda 2) |

> ❓ **Pendiente:** pedir a Data un lote de datos ficticios más grande. Con 5 empresas el mapa queda casi vacío, y la lista de próximas llamadas solo tendría 2.

---

## Seguridad común a todas las features

Salen de la [guía de desarrollo seguro](https://github.com/papaya1477/hornet-leads/blob/main/docs/GUIA_SEGURIDAD.md) de Ciber. Se cumplen en **todas** las features, además de sus propios criterios.

- [ ] Cada endpoint comprueba en el servidor la sesión y el rol. Si no se cumplen, deniega el acceso.
- [ ] El servidor valida toda la entrada (tipo, formato, longitud y valores permitidos), aunque el front ya lo haga.
- [ ] Las consultas a la BD van parametrizadas.
- [ ] Los errores devuelven un mensaje genérico. El detalle solo queda en el log del servidor.
- [ ] Los textos se pintan con `{}` de React, nunca con `dangerouslySetInnerHTML`.
- [ ] El front nunca llama a la API de Data: lo hace el back, con un token de servicio guardado en `.env`.
- [ ] No hay contraseñas, claves ni tokens en el repositorio ni en el front.

---

## Detalle de features

### F-01 · Login

**Como** comercial, **quiero** entrar con mi email y contraseña, **para** que solo el equipo de ventas vea la información.

**Criterios de aceptación**
- [ ] Se entra con email y contraseña, y al entrar se llega al dashboard.
- [ ] Solo pueden entrar los roles `admin` y `sales`. Una cuenta `user` que escribe bien su contraseña ve el mensaje "Tu cuenta no tiene acceso".
- [ ] Si el email o la contraseña fallan, el mensaje es el mismo en ambos casos, sin decir cuál de los dos es.
- [ ] Sin sesión, cualquier ruta del front lleva al login y cualquier endpoint del back (salvo el de login) responde 401.
- [ ] Si una cuenta pasa a `user` con la sesión abierta, su siguiente petición se rechaza.
- [ ] La sesión se mantiene al recargar la página.
- [ ] Hay un botón de cerrar sesión que lleva al login.
- [ ] Las contraseñas se guardan con hash bcrypt (coste 12 o más), nunca en texto plano.

**Cuentas de ejemplo (seed)**
- [ ] Un comando (`npm run seed`) crea una cuenta `admin`, dos `sales` y una `user`, con emails ficticios.
- [ ] Se puede ejecutar varias veces sin duplicar cuentas ni borrar otros datos, y devuelve a las cuentas de ejemplo su rol y contraseña originales.
- [ ] Las contraseñas se leen del `.env`, no están en el código. En `.env.example` solo aparecen los nombres de las variables.
- [ ] Con las cuentas `admin` y `sales` se puede entrar; con la cuenta `user`, no.

**Seguridad propia del login**
- [ ] La sesión es un JWT firmado, con algoritmo fijo, emisor y caducidad, guardado en una cookie `HttpOnly`, `Secure` (en producción) y `SameSite`. Nunca en `localStorage`.
- [ ] La sesión caduca tras un tiempo corto sin actividad y se renueva mientras se usa la app. Al caducar, se vuelve al login.
- [ ] Tras 10 intentos de login en 15 minutos desde la misma IP, se bloquean los siguientes.
- [ ] Ningún endpoint devuelve contraseñas, ni siquiera con hash.
- [ ] No hay endpoints para crear o listar usuarios.

**Depende de:** — · **Prioridad:** Must

> ❓ **Pendiente de acordar con Ciber:** la duración de la sesión. Su guía pone 15 minutos como ejemplo, pero una llamada puede durar más y el comercial perdería la sesión antes de apuntar el resultado. Propuesta: 60 minutos.

### F-02 · Buscador por dominio

**Como** comercial, **quiero** escribir el dominio de una empresa, **para** saber si es un buen lead.

**Criterios de aceptación**
- [ ] El buscador está visible en el dashboard.
- [ ] Al buscar un dominio que existe en los datos de Data, se abre la ficha de esa empresa.
- [ ] Acepta el dominio escrito de varias formas: `croda.com`, `CRODA.com`, `www.croda.com` y `https://www.croda.com/` llevan a la misma ficha.
- [ ] El front limpia lo que se escribe y al back le llega solo el dominio. El back rechaza cualquier otra cosa: URLs completas, IPs, puertos o rutas.
- [ ] Si el texto no es un dominio válido, se avisa sin llegar a hacer la búsqueda.
- [ ] Si Data no tiene esa empresa, se muestra "No tenemos datos de este dominio".
- [ ] Mientras se busca, se ve un indicador de carga.

**Depende de:** F-01, F-03 · **Prioridad:** Must

> ❓ **Pendiente de preguntar a Data y a Ciber:** si se busca un dominio que no está en los datos, ¿se puede analizar en el momento? La guía de Ciber menciona una `recon-api` que consulta dominios.

### F-03 · Ficha de empresa

**Como** comercial, **quiero** ver en una pantalla todo lo importante de una empresa, **para** preparar la llamada.

**Criterios de aceptación**
- [ ] Cada empresa tiene su propia URL, que incluye el dominio.
- [ ] Muestra los datos de la empresa: nombre, dominio, provincia, sector, empleados y facturación.
- [ ] Muestra la recomendación de Data: `estado`, `lead_score` y `segmento`.
- [ ] Indica si usa Microsoft 365 y si ya tiene otra solución de seguridad de correo (`pasarela`).
- [ ] Muestra los productos que ofrecer, primero `nba` y después `siguientes_productos`, con su nota y sus motivos.
- [ ] Los códigos de Data se muestran con texto legible (p. ej. `total_protection` → "Total Protection").
- [ ] Si falta un dato, pone "Sin datos" en lugar de dejar un hueco o mostrar `null`.
- [ ] Si la empresa está en `excluir_grupo` o `sin_datos`, se explica con una frase por qué no hay recomendación.
- [ ] Si la API de Data falla, se muestran los datos de respaldo con el aviso descrito en D-02.

**Depende de:** F-01 · **Prioridad:** Must

### F-04 · Mapa de calor por provincia

**Como** comercial, **quiero** ver en un mapa dónde hay más empresas a las que llamar, **para** decidir en qué zona centrarme.

**Criterios de aceptación**
- [ ] Muestra todas las provincias de España, incluidas Baleares y Canarias, además de Ceuta y Melilla.
- [ ] El color de cada provincia depende de cuántas de sus empresas están en estado `llamar`: cuantas más, más intenso.
- [ ] Las provincias sin empresas que llamar se ven en un color neutro.
- [ ] Una leyenda explica qué cantidad representa cada color.
- [ ] Al pulsar una provincia, o pasar el ratón por encima, se ven su nombre y su número de empresas.
- [ ] Las empresas sin provincia no rompen el mapa, y se indica cuántas han quedado fuera.
- [ ] En móvil, el mapa cabe a lo ancho de la pantalla sin desplazamiento horizontal.
- [ ] Si la API de Data falla, se aplica el respaldo de D-02.

**Depende de:** F-01 · **Prioridad:** Must

### F-05 · Filtro por producto

**Como** comercial, **quiero** filtrar el mapa por un producto, **para** preparar una campaña de ese producto.

**Criterios de aceptación**
- [ ] Hay un selector con los 6 productos y la opción "Todos", que es la inicial.
- [ ] Al elegir un producto, el mapa cuenta solo las empresas en estado `llamar` que lo tienen en `nba` o en `siguientes_productos`.
- [ ] El mapa, la leyenda y la lista de la provincia (F-06) se actualizan sin recargar la página.
- [ ] El filtro no afecta a la lista de próximas llamadas (F-08a).
- [ ] Si ninguna empresa encaja con el producto, se muestra un mensaje.

**Depende de:** F-04 · **Prioridad:** Must

### F-06 · Lista de empresas por provincia

**Como** comercial, **quiero** ver las empresas de una provincia, **para** elegir a cuál llamar en esa zona.

**Criterios de aceptación**
- [ ] Al pulsar una provincia en el mapa aparece su lista de empresas, sin salir del dashboard.
- [ ] La provincia también se puede elegir en un desplegable, porque en móvil las pequeñas son difíciles de pulsar.
- [ ] La lista contiene las mismas empresas que cuenta el mapa, con el filtro de producto aplicado.
- [ ] Se ordena de mayor a menor `lead_score`.
- [ ] Cada fila muestra nombre, lead score y productos que ofrecer.
- [ ] Al pulsar una empresa se abre su ficha.
- [ ] Al volver de la ficha se conservan la provincia y el producto elegidos.
- [ ] Si la provincia no tiene empresas, se muestra un mensaje.

**Depende de:** F-03, F-04, F-05 · **Prioridad:** Must

### F-07 · Registro de llamadas

**Como** comercial, **quiero** apuntar en la ficha qué ha pasado en cada llamada, **para** saber en qué punto está cada empresa.

| Resultado | Cuándo se usa | Dato extra obligatorio |
|---|---|---|
| `sin_respuesta` | No han contestado | — |
| `volver_a_llamar` | Piden que se les llame más adelante | Fecha de la próxima llamada |
| `interesado` | Les interesa, pero aún no han comprado | — |
| `vendido` | Se ha cerrado la venta | Productos vendidos |
| `no_interesado` | Rechazan la oferta | — |

**Criterios de aceptación**
- [ ] El formulario está en la ficha de la empresa y pide productos ofrecidos, resultado y notas (opcionales).
- [ ] Se pueden marcar varios productos en la misma llamada.
- [ ] Los productos recomendados por Data (`nba` y `siguientes_productos`) aparecen ya marcados.
- [ ] Cada llamada tiene un único resultado, elegido de la tabla anterior.
- [ ] No se puede guardar si falta el resultado o su dato extra obligatorio.
- [ ] Al guardar se registran también el dominio, el usuario y la fecha. El usuario se toma de la sesión, no de lo que envía el front.
- [ ] El back solo acepta los resultados de la tabla y los 6 productos conocidos, y limita la longitud de las notas.
- [ ] Todos los comerciales ven las llamadas de una empresa, con el nombre de quien hizo cada una (ver D-06).
- [ ] La llamada nueva aparece en el historial de la ficha sin recargar la página.
- [ ] El historial muestra las llamadas de la más reciente a la más antigua.

**Depende de:** F-01, F-03 · **Prioridad:** Must

### F-08a · Lista de próximas llamadas

**Como** comercial, **quiero** ver al entrar a qué empresas llamar y qué ofrecerles, **para** empezar por las mejores oportunidades.

**Criterios de aceptación**
- [ ] Es lo primero que se ve en el dashboard, antes del filtro y el mapa.
- [ ] Incluye las empresas que Data recomienda `llamar`, de mayor a menor `lead_score`.
- [ ] Cada empresa aparece una sola vez, aunque tenga varios productos con potencial.
- [ ] Cada fila muestra nombre, provincia, lead score y productos que ofrecer: primero `nba` y después `siguientes_productos`.
- [ ] Al pulsar una empresa se abre su ficha.
- [ ] Si no hay empresas, se muestra un mensaje en lugar de una lista vacía.

**Depende de:** F-01, F-03 · **Prioridad:** Must

### F-08b · Pestañas de la lista

**Como** comercial, **quiero** separar las empresas según cómo han ido las llamadas, **para** no volver a ver como pendientes las que ya he trabajado.

| Último resultado (sin contar `sin_respuesta`) | Pestaña |
|---|---|
| Ninguno | **Por llamar** |
| `volver_a_llamar` | **Seguimiento** |
| `interesado` | **Interesadas** |
| `vendido` | **Vendidas** |
| `no_interesado` | **Descartadas** |

**Criterios de aceptación**
- [ ] El dashboard abre en la pestaña "Por llamar".
- [ ] Cada empresa está en una sola pestaña, según la tabla anterior.
- [ ] Una llamada `sin_respuesta` no cambia a la empresa de pestaña.
- [ ] Al registrar una llamada en la ficha y volver al dashboard, la empresa está en su nueva pestaña.
- [ ] "Seguimiento" se ordena por fecha de próxima llamada, la más cercana primero.
- [ ] "Vendidas" muestra los productos vendidos.
- [ ] Las empresas con llamadas registradas aparecen en su pestaña aunque Data no las recomendara `llamar`.
- [ ] La ficha y la lista por provincia (F-06) muestran la misma situación que la pestaña.

**Depende de:** F-07, F-08a · **Prioridad:** Must, pero se hace cuando el resto de Must esté terminado
