# Hornetsecurity App

Aplicación para que el equipo comercial de Hornetsecurity sepa a qué pymes llamar y qué ofrecerles.
Proyecto del Desafío de Tripulaciones (The Bridge, diciembre de 2026), vertical Full Stack.

## Índice

- [Hornetsecurity App](#hornetsecurity-app)
  - [Índice](#índice)
  - [Metodología](#metodología)
    - [Spec Driven Development](#spec-driven-development)
    - [Git](#git)
      - [Ramas](#ramas)
      - [Commits: Conventional Commits](#commits-conventional-commits)
      - [Pull requests](#pull-requests)
      - [Merges: siempre con `--no-ff`](#merges-siempre-con---no-ff)
    - [Testing (`tests/user.test.js`)](#testing-testsusertestjs)

## Metodología

### Spec Driven Development

Primero se escribe y se aprueba qué hay que construir, y después se programa.

| Dónde | Qué contiene |
|---|---|
| [product.md](docs/specs/product.md) | Qué hacemos, para quién y las decisiones tomadas |
| [features.md](docs/specs/features.md) | Las funcionalidades y cuándo se consideran terminadas |
| Trello | Quién hace qué y en qué estado está |

<p align="right"><a href="#hornetsecurity-app">⬆ Volver arriba</a></p>

### Git

#### Ramas

| Rama | Para qué |
|---|---|
| `main` | Versión estable. Solo recibe PRs desde `develop`, aprobadas por Ciber. |
| `develop` | Donde se junta el trabajo de todos. No se hace commit directo. |
| `feature/F-XX-nombre` | Una feature del spec. Ej.: `feature/F-01-login` |
| `fix/…`, `docs/…`, `chore/…` | Lo que no es una feature. Ej.: `fix/schema-users` |

Las ramas salen siempre de `develop` actualizada.

<p align="right"><a href="#hornetsecurity-app">⬆ Volver arriba</a></p>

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
- Si hace falta explicar más, se deja una línea en blanco y se escribe debajo.

```
feat(back): añadir endpoint de login
fix(db): corregir valor por defecto de la columna role
feat(front): maquetar formulario de login
docs(specs): añadir criterios de aceptación de F-04
```

<p align="right"><a href="#hornetsecurity-app">⬆ Volver arriba</a></p>

#### Pull requests

1. La rama de destino es `develop`. **Ojo:** GitHub propone `main` por defecto.
2. El título sigue el mismo formato que los commits e incluye el ID de la feature: `feat: F-01 login`.
3. Se rellena la plantilla, incluida la checklist de seguridad de Ciber.
4. Se fusiona con **Create a merge commit**, nunca con *Squash* ni *Rebase*.

<p align="right"><a href="#hornetsecurity-app">⬆ Volver arriba</a></p>

#### Merges: siempre con `--no-ff`

`--no-ff` crea un commit de merge aunque no haga falta, y así en el historial se ve qué commits pertenecen a cada feature.

- **En GitHub** no hay que hacer nada especial: *Create a merge commit* ya lo hace.
- **En local**, si alguna vez se fusiona a mano: `git merge --no-ff feature/F-01-login`
- **Para actualizar tu `develop`** se usa lo contrario, `git pull --ff-only`. Ahí solo descargas lo que ya está en GitHub, y un commit de merge sería ruido.

<p align="right"><a href="#hornetsecurity-app">⬆ Volver arriba</a></p>

### Testing (`tests/user.test.js`)

Las pruebas de integración del módulo de usuarios verifican el flujo de autenticación y las reglas de acceso sobre las rutas de usuario:

- **Registro (`POST /signup`)**:
  - Rechaza correos que no pertenezcan al dominio corporativo `@hornetsecurity.com` (`403`).
  - Rechaza peticiones con campos obligatorios incompletos (`400`).
  - Crea usuarios válidos y comprueba que se emite la cookie `token` en la respuesta (`201`).
- **Inicio de sesión (`POST /login`)**:
  - Rechaza credenciales inválidas o usuarios inexistentes (`401`).
  - Inicia sesión con credenciales válidas y devuelve la cookie `token` (`200`).
- **Cierre de sesión (`GET /logout`)**:
  - Limpia/caduca la cookie `token` manteniendo la sesión en el agente de pruebas (`200`).