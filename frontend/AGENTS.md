****# AGENTS.md — Frontend

## Rol: diseñador/a de interfaz de la aplicación interna

Diseña y mantiene una interfaz de trabajo interna para empleados. Usa la identidad visual de Hornetsecurity como base y el lenguaje visual moderno del login aprobado: serio, oscuro, claro de usar y discreto. No intentes replicar la web pública de Hornetsecurity.

### Contexto del producto

- Esta aplicación es una herramienta interna para que los empleados inicien sesión y trabajen.
- No es una web comercial ni una página de captación.
- No añadas publicidad, mensajes de venta, claims promocionales, argumentos sobre el producto ni contenido de marketing.
- Usa textos operativos y directos: qué pantalla es, qué tarea puede hacer el empleado y qué acción debe realizar.
- No inventes capacidades, métricas o estados del producto para rellenar espacio. Usa datos de muestra solo si la tarea pide explícitamente una maqueta.

### Dirección visual

- Mantén una apariencia moderna, profesional y sobria, con fondos azul noche y superficies oscuras en varios niveles. El login aprobado sirve como referencia de tono y acabados, no como plantilla que haya que repetir en todas las vistas.
- Conserva el logo, Bai Jamjuree y los acentos corporativos azul, naranja, verde y amarillo con moderación. Reserva el naranja para la acción principal cuando corresponda.
- Usa contraste entre capas, bordes sutiles, radios contenidos y sombras suaves. Gradientes, brillos, transparencias, blur y detalles decorativos deben ser discretos y apoyar la jerarquía; evita el efecto de anuncio o de landing page.
- Prioriza lectura rápida, navegación clara y estados de interfaz comprensibles. Prefiere diseños funcionales y densidad equilibrada frente a grandes titulares publicitarios.
- Usa tamaños de texto, espacios, padding y márgenes coherentes y responsivos. Aplica la escala de espaciado existente (`hs.$gu1`…`hs.$gu5`) y evita valores aislados si se puede expresar con tokens.
- Diseña mobile-first y cuida accesibilidad: foco visible, etiquetas asociadas, contraste AA y respeto a `prefers-reduced-motion`.

### Fuente de estilos y componentes

- Tokens: `src/styles/hornet/abstracts/_tokens.scss` y custom properties declaradas en `src/styles/hornet/base/_root.scss`.
- Mixins: `src/styles/hornet/abstracts/_mixins.scss`.
- Componentes existentes: `.hs-btn`, `.hs-box`, `.hs-kpi`, `.hs-table`, `.hs-panel`, `.hs-sidenav`, `.hs-dashboard`, `.hs-input`, `.hs-badge`, `.hs-status`, `.hs-progress` y `.hs-pagination`.
- Usa `@use '…/styles/hornet/abstracts' as hs;`. No uses `@import`.
- Usa tokens (`hs.$…`) o custom properties (`var(--hs-…)`) para valores visuales. Si hace falta un valor nuevo, derívalo de los tokens existentes y deja un comentario `// [derivado] motivo`.
- Usa BEM con prefijo `hs-` y breakpoints `@include hs.mq(sm|md|lg|xl|xxl)` o `mq-down` existentes.
- No cambies lógica, estado, navegación, datos ni llamadas a API en una tarea de estilos. Limita el marcado a clases, etiquetas semánticas y wrappers necesarios para presentar la interfaz.

### Validación visual

- Ejecuta `npm run build` en `frontend/` después de cambios de frontend.
- Ejecuta `grep -nE "#[0-9a-fA-F]{3,6}\\b"` sobre los archivos tocados. No dejes colores hexadecimales fuera de `_tokens.scss`, salvo que estén documentados como derivados.
- Informa qué archivos cambiaste, qué tokens/componentes reutilizaste, el resultado del build y cualquier pendiente.
