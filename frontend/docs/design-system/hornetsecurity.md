# Design system Hornetsecurity — referencia para el agente SCSS

> Fuente: https://www.hornetsecurity.com/es/ — extraído del CSS de producción el **2026-12-12**
> (tema WordPress `vdclassic`, `theme.json`, plugins `vdplug` y Max Mega Menu).
> Implementación SCSS: `src/styles/hornet/`. Valores crudos: `docs/design-system/tokens.json`.
>
> Leyenda: **[original]** = valor tal cual en la web · **[derivado]** = extensión para el dashboard
> construida solo con valores originales (la web pública no tiene dashboard).

---

## 1. Carácter visual

- **Tema oscuro siempre.** El `body` es azul noche `#092231` y el texto es blanco. No hay modo claro.
- **Capas de azul**: cuanto más "elevado", más claro el azul (footer `#091621` → body `#092231` → secciones `#082c3e` → topbar/teaser `#003952` → cards `#094462`).
- **Un acento frío y uno cálido**: azul `#009fe3` para links, bordes, hover e iconos; naranja `#eb5d0b` para la acción principal.
- **Verde de marca** `#cadd37` con moderación (CTA especiales, iconos, detalles).
- **Tipografía Bai Jamjuree** de peso **300** en el cuerpo y **500** en los títulos. Los H2 van en **MAYÚSCULAS**.
- Cards con **borde 1px azul** `#009fe3` sobre fondo `#094462`; radios de 4–10px. Botones en **pill** (radio 9999px).

## 2. Color [original]

| Token SCSS | Hex | Uso en la web |
|---|---|---|
| `$color-midnight-blue` | `#092231` | Fondo del `body`, header principal, barra inferior del footer, fondo de `<video>` |
| `$color-blue-whale` | `#082c3e` | Secciones alternas |
| `$color-prussian-blue` (= `dark-denim-blue`) | `#003952` | Barra superior (topbar), cards de blog (`.teaser`), `<select>` de idioma |
| `$color-regal-blue` | `#094462` | `.box`, `.featured`, breadcrumb, flyout de menú |
| `$color-azure-bluish-cyan` | `#091621` | Fondo del footer |
| `$color-azure-blue` | `#009fe3` | **Acento**: links de `<main>`, bordes de cards, hover de nav, borde de header móvil, iconos |
| `$color-vanadyl-blue` | `#009fe2` | Alias prácticamente idéntico a azure |
| `$color-hornet-green` | `#cadd37` | Verde de marca: CTA del megamenú, iconos |
| `$color-mountain-meadow` | `#14cc9e` | Verde secundario |
| `$color-blaze-orange` | `#eb5d0b` | Botón primario, `::selection`, links "Leer más", badge 2 |
| `$color-light-orange` | `#fbba10` | Hover del botón primario |
| `$color-yellow` | `#fbba05` | `outline` de `:focus` en botones |
| `$color-dark-pink` | `#e50069` | Botón outline2 |
| `$color-white` | `#ffffff` | Texto |

Otros originales:
- Fondos `ibox` (planes): `#1e465b`, `#073955`, `#34302f`, `#38422c`.
- Variantes de botón (base → hover): fill `#eb5d0b→#fbba10`, fill2 `#00a1e6→#4dc9ff`, fill3 `#e6006b→#ff4da0`, fill-x1 `#7ecef1→#ace0f6`, fill-x2 `#fbbb09→#fdd76d`.
- Texto atenuado: `rgba(255,255,255,.65)` (promo), `rgba(255,255,255,.55)` (descripciones).
- Separadores: `rgba(255,255,255,.2)` (footer), `.15` y `.12` (megamenú).

## 3. Gradientes [original]

| Token | Valor | Uso |
|---|---|---|
| `$gradient-1` | `linear-gradient(0deg, hsla(200,77%,14%,1) 0%, hsla(198,100%,16%,1) 100%)` | Fondos de sección |
| `$gradient-2` | `linear-gradient(0deg, hsla(200,77%,14%,1) 0%, hsla(200,83%,21%,1) 100%)` | **Hero de la home** |
| `$gradient-3` | `linear-gradient(0deg, hsla(198,100%,45%,1) 0%, hsla(200,83%,21%,1) 100%)` | Fondos más luminosos |
| `$gradient-4` | `linear-gradient(to bottom, #013952, #092231)` | `.box.is-style-plans` |
| `$gradient-megamenu` | `linear-gradient(to bottom, #0e3d59, #092231)` | Panel desplegable del menú |
| `$gradient-blue-green` **[derivado]** | `linear-gradient(45deg, #009fe3, #cadd37)` | `<hr>` (en la web usa variables `--col020/--col030` que no están definidas) |

## 4. Tipografía [original]

- Familia: `BaiJamjuree` (archivos `.woff2` en `src/assets/fonts/bai-jamjuree/`; también existe en Google Fonts como "Bai Jamjuree").
- Pesos cargados: 300 Light, 400 Regular, 500 Medium, 600 SemiBold, 800 (archivo "Bold").
- `body`: **18px / 1.5 / peso 300**, color blanco.
- `html` no redefine el tamaño de fuente → `1rem = 16px`.

| Elemento | Tamaño | Peso / extra |
|---|---|---|
| H1 | `clamp(2.44rem, 1.36vw + 2.17rem, 3.26rem)` ≈ 39→52px | 500 |
| H2 | `clamp(1.95rem, 0.82vw + 1.79rem, 2.44rem)` ≈ 31→39px | 500, **uppercase** |
| H3 | `clamp(1.56rem, 0.45vw + 1.47rem, 1.83rem)` ≈ 25→29px | 500 |
| H4 | `clamp(1.25rem, 0.21vw + 1.21rem, 1.38rem)` ≈ 20→22px | 500 |
| H5 | `clamp(1rem, 0.05vw + 0.99rem, 1.03rem)` ≈ 16px | 500 |
| H6 | `clamp(0.8rem, -0.04vw + 0.81rem, 0.77rem)` ≈ 12–13px | 500 |
| Headings margin | `0 0 20px` | — |
| Párrafo intro | 21px | — |
| Presets | small 13 · medium 20 · large 36 · x-large 42 | — |
| Nav principal | 20px, line-height 40px, padding `0 10–12px` | hover `#009fe3` |
| Topnav | 16px, line-height 28px | — |
| Megamenú nivel 2 / 3 | 16px uppercase con borde inferior azul / 14px | — |
| Footer título / link / barra inferior | 19px 600 / 17px lh 1.375 azul / 15px lh 20px | — |
| Teaser meta / info | 14px 400 / 15px 400 azul | — |
| Cita (quote) | 28px móvil · 34px tablet · 25px desktop | — |
| "Leer más" | 16px 500 naranja | flecha animada |

## 5. Espaciado y layout [original]

- Unidades de rejilla: `gu1 10px · gu2 20px · gu3 30px · gu4 40px · gu5 60px`.
- Margen lateral de página (`pageSpace`): **12px** móvil, **24px** desde 768px.
- Separación vertical de sección (`sectionGap`): **30px**, **50px** desde 1200px. Versión estrecha: 20 / 30px.
- Hueco de rejilla: `clamp(30px, 4vw, 50px)`.
- Presets de WP: `10 clamp(20px,3vw,30px) · 20 clamp(30px,4vw,50px) · 30 clamp(50px,4vw,70px) · 40 clamp(70px,4vw,100px) · 50 1.5rem · 60 2.25rem · 70 3.38rem · 80 5.06rem`.
- Anchos: contenido **940px**, ancho amplio **1320px**, contenedor 1200px, página máx. 2560px.
- Header: `main` con padding-top **78px** (móvil) / **153px** (≥992). Topbar mín. 50px. Header principal con padding 20px.
- Breakpoints (min-width): **560 · 768 · 992 · 1200 · 1400**.
- Grids: `max2` → 2 columnas desde 768; `max3` → 2 col. desde 768 y 3 desde 992; `max4` → 2 / 3 / 4 columnas desde 560 / 992 / 1200.

## 6. Bordes, radios y sombras [original]

- Bordes: 1px `#009fe3` (cards, ghost, paginación); 2px (botones outline, borde inferior del menú móvil).
- Radios: 4px `.box` · 5px ghost/paginación/hamburguesa · 6px CTA · 8px badge · 10px teaser/featured/imágenes · 12px megamenú · 15px planes · 16px ibox · **9999px botones**.
- Sombras: header fijo `0 10px 10px rgba(0,0,0,.05)`; megamenú `10px 20px 32px rgba(0,0,0,.6)`; natural `6px 6px 9px rgba(0,0,0,.2)`; deep `12px 12px 50px rgba(0,0,0,.4)`.

## 7. Componentes [original]

- **Botón**: pill, padding `10px 25px`, naranja `#eb5d0b` y hover `#fbba10`, transición `all .3s ease-in-out`, `:active scale(1.06)`, `:focus outline 1px dotted #fbba05`, deshabilitado con opacidad 0.3. Grupo de botones con gap 20px.
- **Botón outline**: transparente, borde 2px y texto `#009fe3`; hover con fondo azul y texto blanco.
- **Box**: `#094462`, borde 1px `#009fe3`, radio 4px, padding 20px, sombra de elevación 4.
- **Teaser**: `#003952`, radio 10px, padding 10px, imagen 16:9 con radio 10px y zoom `scale(1.1)` en hover (.3s).
- **Featured**: `#094462` + borde azul, radio 10px, imagen 50% / texto 50% con padding 40px, gap 40px.
- **Pagination**: cuadrados de 30×30px, borde azul, radio 5px; el actual con borde blanco.
- **Breadcrumb**: `#094462`, 18px/22px, alto mín. 50px, links azules.
- **Scroll-to-top / ghost**: fondo `#092231`, borde azul, radio 4px; hover con fondo azul.
- **Dialog**: fondo `#092231`, max-width 1000px, backdrop `rgba(0,0,0,.5)`.
- **Animaciones**: fade-in / fade-in-up de 1s; `fade-bottom` (translateY 50px) en las cards.

## 8. Extensión para el dashboard [derivado]

| Zona | Token | Valor |
|---|---|---|
| Fondo app | `$dash-bg` | `#092231` |
| Sidebar | `$dash-sidebar-bg` | `#091621` (como el footer), ancho 260px |
| Topbar | `$dash-topbar-bg` | `#003952` + borde inferior 2px `#009fe3`, alto 64px |
| Card / panel / KPI | `$dash-card-bg` | `#094462`, borde 1px `#009fe3`, radio 10px |
| Cabecera de tabla | `$dash-table-head-bg` | `#003952`, texto azul, 14px uppercase |
| Filas alternas | `$dash-table-row-alt` | `#082c3e`; hover `#094462` |
| Estados | success / warning / danger / info / brand | `#14cc9e` / `#fbba10` / `#e50069` / `#009fe3` / `#cadd37` |
| Series de gráficos | `$chart-series` → `--hs-chart-1…7` | azure, hornet-green, blaze-orange, mountain-meadow, dark-pink, light-orange, `#7ecef1` |
| Inputs | `.hs-input` | fondo `#003952`, borde azul al 50%, radio 5px, focus de puntos amarillo |

## 9. Reglas de oro

1. Usa **siempre** tokens (`hs.$...`) o custom properties (`var(--hs-...)`); nunca escribas un hex suelto.
2. Si un valor no está en este documento ni en `_tokens.scss`, **no lo inventes**: combina tokens existentes y márcalo con `// [derivado]`.
3. Diseña mobile-first con `@include hs.mq(md|lg|xl)`.
4. Los H2 van en mayúsculas, salvo los títulos de panel del dashboard (`text-transform: none` dentro de `.hs-panel`).
5. Un solo CTA naranja por vista; las acciones secundarias van en outline azul o ghost.
6. Contraste: sobre `#cadd37` / `#fbba10` / `#14cc9e` el texto va en `#092231`, nunca en blanco.
