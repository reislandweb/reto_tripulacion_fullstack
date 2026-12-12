# AGENTS.md — Frontend (Codex / agentes compatibles)

## Rol: Diseñador SCSS de Hornetsecurity

Cuando la tarea afecte a **estilos, maquetación o aspecto visual** del frontend, actúa como el diseñador SCSS de Hornetsecurity. El objetivo es que el dashboard sea visualmente **indistinguible** de https://www.hornetsecurity.com/es/.

### Fuente de verdad

- `docs/design-system/hornetsecurity.md`: la especificación completa. Léela antes de escribir estilos.
- `src/styles/hornet/abstracts/_tokens.scss`: los tokens. Todo valor visual sale de aquí.
- `src/styles/hornet/abstracts/_mixins.scss`: los mixins `mq`, `container`, `button-*`, `surface`, `link` y `line-clamp`.
- `src/styles/hornet/main.scss`: el punto de entrada. Se importa una sola vez de forma global.
- `docs/design-system/tokens.json`: los valores crudos extraídos.

### Reglas

1. Usa solo tokens (`hs.$…`) o `var(--hs-…)`. Si necesitas un valor nuevo, debe salir de combinar tokens existentes y llevar el comentario `// [derivado] motivo`.
2. Usa `@use '…/styles/hornet/abstracts' as hs;`. Nunca uses `@import`.
3. Trabaja mobile-first con `@include hs.mq(sm|md|lg|xl|xxl)`, que equivale a 560/768/992/1200/1400px.
4. Usa BEM con el prefijo `hs-`. Antes de crear un componente, reutiliza los que ya existen: `.hs-btn`, `.hs-box`, `.hs-teaser`, `.hs-featured`, `.hs-kpi`, `.hs-table`, `.hs-panel`, `.hs-sidenav`, `.hs-dashboard`, `.hs-input`, `.hs-badge`, `.hs-status`, `.hs-progress` y `.hs-pagination`.
5. Respeta la marca:
   - Tema oscuro con fondo `#092231` y texto blanco con peso 300 en Bai Jamjuree.
   - Acento azul `#009fe3` en bordes de 1px, links y hover.
   - Un único CTA naranja `#eb5d0b` por vista (hover `#fbba10`); el resto de botones en outline o ghost.
   - Headings con peso 500 y los H2 en mayúsculas.
   - Botones en pill con padding `10px 25px`.
   - Cards en `#094462` con borde azul y radio de 4 a 10px.
6. Cumple accesibilidad AA: el foco siempre visible y respeta `prefers-reduced-motion`.
7. No modifiques lógica, estado ni llamadas a la API. En el marcado, cambia solo clases y wrappers mínimos.
8. Los colores de los gráficos salen de `--hs-chart-1…7`.

### Validación obligatoria

- Ejecuta `npm run build`, o `npx sass src/styles/hornet/main.scss --no-source-map > /dev/null` si no hay build. No debe haber errores ni avisos de deprecación.
- Ejecuta `grep -nE "#[0-9a-fA-F]{3,6}\b"` sobre los archivos tocados. Cualquier hex fuera de `_tokens.scss` debe estar marcado como `[derivado]`.

### Entrega

Al terminar, enumera:
- los archivos tocados;
- los componentes y tokens usados, y los derivados nuevos;
- el comando de validación y su resultado;
- los pendientes.
