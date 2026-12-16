# Prospección comercial App — Product Spec

> **¿Para qué sirve este documento?**
> Es la "brújula" del proyecto. Define **qué problema resolvemos, para quién y qué queda fuera**.
> Antes de añadir cualquier funcionalidad, comprueba que encaja con lo que dice aquí.
> Si no encaja, o se descarta o se actualiza este documento primero (con acuerdo del equipo).
>
> - **Cuándo se escribe:** lo primero de todo, a partir del briefing (PDF) del reto.
> - **Cuánto cambia:** casi nunca. Si cambia, cambia el rumbo del proyecto.
> - **Quién lo lee:** todo el equipo de Full Stack y, si hace falta, DS y Cyber para entender el objetivo común.

**Estado:** 🟡 Borrador — pendiente de aprobación del equipo Full Stack.

---

## 1. Contexto

Desafío de Tripulaciones (The Bridge, diciembre 2026) con **Hornetsecurity** como cliente.
Hornetsecurity vende soluciones de ciberseguridad para **Microsoft 365** a través de partners y distribuidores.
Ahora quiere llegar directamente a **pymes españolas de ~250-300 empleados**: su equipo comercial capta el lead
y, una vez cerrada la venta, lo deriva a un partner.

El reto se reparte en tres verticales:

| Vertical | Responsabilidad |
|---|---|
| **Data Science** | Genera los datos (sintéticos) y el algoritmo que puntúa cada empresa. Los expone mediante una API. |
| **Ciberseguridad** | Ayuda a entender el negocio, define criterios de seguridad y **aprueba todas las PRs**. |
| **Full Stack** (nosotros) | Front (React) y back (Node + Express) de la app que usa el comercial. Base de datos y despliegue. |

**Fechas clave:** entrega a mentor el **17/12/2026** · presentación (15 min) el **18/12/2026**.

## 2. Problema

El comercial de Hornetsecurity no sabe **qué pymes merece la pena contactar ni qué ofrecerles**.
Necesita saber, sin investigar a mano, si una empresa usa Microsoft 365 (el entorno para el que vende),
si ya trabaja con un competidor y qué producto tiene más opciones de venderle.

## 3. Usuarios

| Usuario | Qué necesita |
|---|---|
| **Comercial de Hornetsecurity** | Encontrar las mejores oportunidades (dónde están, a quién llamar primero), saber qué ofrecer a cada empresa y apuntar el resultado de sus llamadas. |
| **Admin** | En el MVP, lo mismo que el comercial. El rol queda preparado para funciones futuras (p. ej. gestionar usuarios). |

Los roles de la BD y sus permisos están en la decisión D-05.

## 4. Objetivos

La app permite al comercial:

1. **Consultar una empresa por su dominio** y ver si es buen lead, por qué y qué producto ofrecerle.
2. **Ver en un mapa de calor de España** dónde se concentran los mejores leads, filtrando por producto.
3. **Listar y priorizar** las empresas de una zona según su puntuación.
4. **Saber a quién llamar a continuación** y qué productos ofrecerle, nada más entrar en el dashboard.
5. **Registrar el resultado de sus llamadas**, ventas incluidas, y ver en qué punto está cada empresa.

Requisitos técnicos del reto: SPA (sin recargas), *mobile first*, React + Node/Express, desplegada en la nube
y con PRs aprobadas por Ciber.

## 5. Fuera de alcance

- **Generar o calcular** puntuaciones, recomendaciones o datos de empresas: eso es trabajo de Data. Nosotros solo los mostramos.
- **Guardar una copia** de los datos de empresas de Data en nuestra BD (ver decisión D-02).
- Gestión de clientes, de partners/distribuidores y del proceso tras la venta. La app solo registra que la venta se ha hecho y de qué productos.
- Registro de usuarios y pantalla de gestión de cuentas.
- Funciones exclusivas del rol `admin`.
- Empresas fuera de España.

## 6. Relación con otras verticales

```
Data (API / JSON ficticio) ──► Nuestro back ──► Nuestro front ──► Comercial
                                   │
                                   └──► Nuestra BD (usuarios, llamadas)
Ciber ──► revisa y aprueba todas nuestras PRs
```

- **Data nos da:** empresas, señales técnicas (proveedor de correo, competidor…), notas por producto y recomendación (estado, lead score, producto a ofrecer).
  Mientras no esté la API, usamos `backend/services/datosFicticios.json`.
- **Nosotros podríamos darle a Data:** el estado comercial de cada empresa (vendida, descartada…), por si les sirve para mejorar el modelo.
- **Ciber nos da:** la [guía de desarrollo seguro](https://github.com/papaya1477/hornet-leads/blob/main/docs/GUIA_SEGURIDAD.md), la checklist de la plantilla de PR y los análisis automáticos en GitHub. Lo que nos afecta está recogido en `features.md`.

El detalle técnico de qué se intercambia irá en `contracts.md`.

## 7. Decisiones tomadas

> Cada decisión explica **qué** se decidió y **por qué**, para que nadie tenga que volver a discutirla sin motivo.
> Estado: 🟡 propuesta · 🟢 aprobada · 🔴 descartada.

### D-01 · El mapa de calor es un mapa de España por provincias — 🟢 aprobada (11/12/2026)
Cada provincia se colorea según cuántas de sus empresas recomienda Data `llamar`. Al pulsar una provincia se ve la lista de empresas y, desde ahí, su ficha.
**Por qué:** responde a la pregunta del comercial ("¿dónde están mis oportunidades y a quién llamo?") y Data ya nos da la `provincia` de cada empresa.

### D-02 · Full Stack no modela los datos de empresas; solo guarda los suyos y un respaldo — 🟢 aprobada (12/12/2026)
Los datos de empresas se piden a Data. En nuestra BD guardamos lo que genera la app: **usuarios** y **llamadas**.
La ficha de empresa la monta el back juntando ambas fuentes, unidas por el **dominio**.

**Respaldo si la API de Data falla:**
1. El back llama a Data con un tiempo máximo de espera (p. ej. 5 s).
2. Si responde bien → se usa y se guarda **tal cual** (bloque JSON) en una tabla `cache` como "última respuesta buena".
3. Si falla → se devuelve la última respuesta guardada en `cache`.
4. Si tampoco hay caché → se devuelve un JSON estático del repo (`datosFicticios.json` o similar).
5. En los casos 3 y 4, el front muestra un aviso: *"Mostrando datos guardados del dd/mm a las hh:mm"*.

**Por qué:**
- Data puede añadir campos en cualquier momento. Como no copiamos sus tablas (solo guardamos sus respuestas en bruto), esos cambios no nos rompen nada y nuestra BD queda pequeña y estable.
- La app sigue funcionando aunque la API de Data se caiga, algo clave el día de la presentación.
- **Descartado:** sincronizar una copia completa de los datos de Data en tablas propias (demasiado acoplamiento para el tiempo disponible).

### D-03 · Base de datos: PostgreSQL — 🟢 aprobada (12/12/2026) (cambia el consenso previo de usar Mongo)
**Por qué:** con D-02 nuestra BD solo tiene unas pocas tablas pequeñas y relacionadas (una llamada pertenece a un usuario). PostgreSQL ya está montado y conectado con la tabla `users`, y usar una sola BD evita duplicar conexión, despliegue y revisión de seguridad.
**Descartado:** usar Mongo, solo o junto a PostgreSQL.

### D-04 · La situación comercial se elige en la ficha — 🟢 aprobada (16/12/2026) (cambia la versión del 12/12/2026)
El comercial marca en la ficha de la empresa su situación comercial con un selector de opciones. Se guarda una fila por dominio en la tabla `sales_status`. Si una empresa no tiene fila, está "por llamar". El historial de llamadas con notas queda para la segunda parte (F-07b en `features.md`) y ya no decide la situación.
No hay que confundir dos datos distintos:
- **Recomendación de Data** (`llamar`, `nutrir`, `excluir_grupo`, `sin_datos`): lo que el algoritmo aconseja. No la modificamos.
- **Situación comercial** (por llamar, seguimiento, interesada, vendida, descartada): lo que ha pasado de verdad con la empresa. Es nuestra.

**Por qué:** por falta de tiempo, un selector es mucho más sencillo de hacer y de usar que calcular la situación a partir del historial de llamadas. Además, la lista y la ficha no pueden contradecirse porque leen el mismo dato.
**Descartado (por ahora):** calcular la situación a partir del resultado de cada llamada (la versión anterior de esta decisión).

### D-05 · Tres roles: `admin`, `sales` y `user` — 🟢 aprobada (12/12/2026)

| Rol | Quién es | Acceso en el MVP |
|---|---|---|
| `sales` | Comercial | Toda la app |
| `admin` | Administrador | Toda la app, igual que `sales`. Reservado para funciones futuras |
| `user` | Cuenta con el acceso revocado | Ninguno: no puede entrar |

`user` es el rol **por defecto** de cualquier cuenta nueva.
**Por qué:** para quitar el acceso a alguien basta con cambiarle el rol, sin borrar la cuenta ni perder las llamadas que registró. Y si una cuenta se crea sin indicar el rol, no entra por error.

### D-06 · Las empresas y sus llamadas se comparten entre todos los comerciales — 🟢 aprobada (12/12/2026)
Cualquier cuenta `sales` o `admin` ve todas las empresas y todas las llamadas. Cada llamada guarda quién la hizo, y en el MVP no se puede editar ni borrar.
**Por qué:** es un único equipo de ventas, y así nadie llama a una empresa que ya ha atendido otra persona. Queda por escrito porque la guía de Ciber pide controlar quién accede a cada dato: aquí el acceso compartido es intencionado, no un descuido.

---

## Documentos relacionados

| Archivo | Responde a |
|---|---|
| `product.md` (este) | ¿Qué hacemos y por qué? |
| `features.md` | ¿Qué debe hacer la app exactamente? |
| `architecture.md` _(por crear)_ | ¿Cómo lo construimos técnicamente? |
| `contracts.md` _(por crear)_ | ¿Qué intercambiamos con DS y Cyber? |
| Trello | ¿Quién hace qué y en qué estado está? |
