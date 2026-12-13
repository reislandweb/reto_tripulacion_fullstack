# Tests de integración · Módulo User

Suite de tests de integración para la API de usuarios (autenticación y CRUD), escrita con **Jest** y **Supertest** contra la aplicación Express real y una base de datos **PostgreSQL**.

## Qué se está testeando

Se prueba el comportamiento de la API de extremo a extremo: petición HTTP → validación → middleware → controller → modelo → base de datos → respuesta. No se mockea nada, así que los tests detectan problemas de integración reales (por ejemplo, restricciones de la BD que el controller no controla).

Rutas montadas en `/api/user`:

| Ruta | Protegida | Qué se verifica |
|---|---|---|
| `POST /signup` | No | Registro válido (201 + cookie `token`), dominio corporativo obligatorio (403), campos obligatorios y formato (400), correo duplicado, que la contraseña no se devuelva en la respuesta |
| `POST /login` | No | Login correcto (200 + cookie), usuario inexistente y contraseña incorrecta (401), campos faltantes (400) |
| `GET /logout` | No | La cookie `token` se limpia y la sesión deja de ser válida |
| `POST /` | No | Creación de usuario y comportamiento ante body vacío |
| `GET /` | No | Responde 200 con JSON |
| `PUT /` | Sí (JWT) | Sin token y con token inválido (401/403), actualización válida, datos inválidos (400) |
| `DELETE /:email` | Sí (JWT) | Sin token (401/403), email inválido (400), borrado correcto y que el usuario ya no pueda iniciar sesión |

En total son **27 tests** organizados en bloques `describe` por ruta.

## Qué cubre cada capa

- **Validación de entrada** (`express-validator`): campos obligatorios, formato de email, regla de dominio.
- **Autenticación** (JWT en cookie): emisión del token en signup/login, limpieza en logout, rechazo de peticiones sin token o con token manipulado.
- **Autorización**: las rutas `PUT` y `DELETE` pasan por `userMiddleware`, que verifica el JWT.
- **Persistencia**: el registro, la actualización y el borrado se comprueban a través de la API (por ejemplo, tras borrar un usuario, el login pasa a dar 401).

## Decisiones de diseño

- **Datos únicos por ejecución**: los correos se generan con `Date.now()` y un número aleatorio, para que las ejecuciones no choquen entre sí en PostgreSQL.
- **Helpers reutilizables** (`buildUser`, `signupAndGetAgent`, `hasTokenCookie`...): evitan repetir el registro en cada test y mantienen los tests cortos y legibles.
- **Cookie enviada explícitamente** en las rutas protegidas: en vez de depender de que el agente la reenvíe, se extrae del `Set-Cookie` y se manda en la cabecera `Cookie`. Así el test no depende de flags como `secure`, que no aplican sobre HTTP.
- **Tests parametrizados** (`test.each`) para las variantes de datos inválidos, en lugar de duplicar código.
- **Limpieza en `afterAll`**: los usuarios creados se eliminan al terminar (best effort, sin romper la suite si falla).
- **No filtrar información**: se comprueba que "usuario inexistente" y "contraseña incorrecta" devuelven el mismo código, para no revelar qué correos existen.
- **Sin `console.log`**: todo se comprueba con `expect`.

## Qué encontraron los tests

Los tests no solo validan, también destaparon problemas reales en el backend:

- `POST /` aceptaba peticiones sin validar y devolvía una respuesta de éxito aunque PostgreSQL rechazara el insert por `username` nulo. Falta validación y gestión de errores en ese controller.
- La validación de `signup` exigía un campo `confirmPassword` que el diseño no contemplaba; el test de setup falló y llevó a revisarlo.
- `DELETE /:email` rechazaba con 400 peticiones válidas, lo que apunta a un problema en `validateEmail` o en el controller. Está en investigación.

## Cómo ejecutarlo

```bash
# Requiere PostgreSQL levantado y el .env configurado (incluido JWT_SECRET)
npm test

# Solo este archivo
npx jest test/user.test.js

# Un test concreto
npx jest test/user.test.js -t "elimina al usuario autenticado"

# Sin ruido de logs
npx jest test/user.test.js --silent
```

## Pendiente / mejoras

- Cerrar el pool de `pg` en `afterAll` (Jest avisa de que no termina solo).
- Corregir `POST /` y `DELETE /:email` en el backend, y endurecer los tests correspondientes (por ejemplo, que `POST /` con body vacío exija un 400).
- Usar una base de datos de test dedicada en lugar de la de desarrollo, con migraciones y limpieza entre ejecuciones.
- Añadir cobertura (`jest --coverage`) y ejecutar la suite en CI.

## Cómo explicarlo en una entrevista

> "Escribí tests de integración con Jest y Supertest para el módulo de usuarios: registro, login, logout y CRUD protegido con JWT en cookie. No mockeo la base de datos, así que pruebo el flujo completo contra PostgreSQL. Usé helpers y datos únicos por ejecución para que los tests sean independientes, y limpio lo que creo. Además de verificar los casos felices, cubrí validaciones, errores de autenticación y casos límite, y esos tests me hicieron descubrir un bug real: un endpoint devolvía éxito aunque la base de datos hubiera rechazado el insert."