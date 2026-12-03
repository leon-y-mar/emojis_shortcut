# emojis_shortcut

App de escritorio (Tauri 2 + Rust) para copiar emojis al portapapeles con un atajo global. Corre en segundo plano.

> Nació como un experimento de vibecoding porque pensé que Windows no tenía un atajo de emojis (sí lo tiene: <kbd>Win</kbd> + <kbd>.</kbd>). Esta versión añade búsqueda bilingüe, recientes y combinaciones.

## Funciones

Interfaz de bolsillo: solo buscador, grilla de emojis y un botón de cerrar (×) arriba a la derecha. Ventana sin marco (sin minimizar/cerrar nativos).

| Función | Cómo funciona |
|---|---|
| **Atajo global** | `Ctrl/Cmd + Shift + E` muestra u oculta la ventana junto al cursor. |
| **Copiar** | Clic en un emoji (o `Enter` sobre el primer resultado) → portapapeles y la ventana se oculta. `Shift` + clic copia sin ocultar. |
| **Búsqueda** | Español e inglés, sin tildes; todos los términos deben coincidir. Se enfoca sola al abrir. `Esc` limpia / oculta. |
| **Recientes** | Los últimos 16 copiados pasan al frente de la grilla (`localStorage`). |
| **Segundo plano** | Cerrar (×) o `Esc` solo oculta; perder el foco no, así `Alt+Tab` funciona normal. Vive en la bandeja; "Salir" desde su menú. Opción "Iniciar con el sistema". |
| **Tema** | Claro/oscuro automático. |

## Uso

Requisitos: [Rust](https://rustup.rs) y los [prerrequisitos de Tauri](https://tauri.app/start/prerequisites/) (en Windows: WebView2, ya incluido en Win 10/11, y Build Tools de C++).

```bash
npm install
npm run dev        # ejecutar
npm run build      # instalador/binario en src-tauri/target/release/
```

### Sin instalar Rust (instalador desde GitHub)

1. En GitHub: pestaña **Actions** → **Build Windows installer** → último run (o **Run workflow**).
2. Al terminar (~10 min la primera vez), baja el artefacto `emojis-windows-installer` (.zip).
3. Descomprime y ejecuta el `.exe` (o el `.msi`).

La carpeta `src/` también abre en un navegador (`src/index.html`) como versión web: copia con `navigator.clipboard`.

> En Linux/Wayland los atajos globales no están soportados por el sistema; funcionan en X11, Windows y macOS.

> Si `Ctrl+Shift+E` ya lo usa otra app, se prueban `Ctrl+Shift+J` y `Ctrl+Alt+Shift+E` (ver `SHORTCUTS` en `main.rs`).

## Rendimiento

- Tauri usa el webview del sistema (WebView2 en Windows): sin Chromium embebido, binario de pocos MB y RAM en reposo muy inferior a Electron.
- Perfil release con `opt-level="s"`, LTO, `panic="abort"` y `strip`.
- Ventana creada una vez y solo oculta/mostrada: apertura instantánea, sin re-render.
- Grilla y búsqueda precalculadas en una pasada; filtrado con `hidden` y un solo `requestAnimationFrame`.
- Frontend sin dependencias, fuentes ni red; CSP estricta; permisos mínimos (`capabilities/default.json`).
- Instancia única.

## Estructura

```
src/                 # frontend estático (sin bundler)
  index.html  style.css  app.js
  data.js            # SETS (categorías) y KW (palabras clave es/en)
src-tauri/
  src/main.rs        # ventana, bandeja, atajo global, autoinicio
  tauri.conf.json    # ventana sin marco, CSP, bundle
  capabilities/      # permisos del frontend
  icons/             # generados con `npm run icons`
assets/icon.png      # ícono fuente
```

## Añadir emojis

1. Agrega el emoji al string de su categoría en `SETS` (`src/data.js`), separado por un espacio.
2. Agrega su entrada en `KW`: `'🦄':'unicornio unicorn magia'`.

## Limitaciones conocidas

- Catálogo curado a mano (~200), no el set completo de Unicode.
- Sin tonos de piel.
- Los emojis se renderizan con la fuente del sistema, así que su aspecto varía por plataforma.

## Roadmap

- [ ] Tonos de piel
- [x] App de escritorio con atajo global
- [ ] Pegar automáticamente en la app anterior
- [ ] Generar `KW` desde datos de CLDR en lugar de a mano

## Referencias

- Atajo nativo de Windows: <kbd>Win</kbd> + <kbd>.</kbd>
- [Unicode Emoji](https://unicode.org/emoji/charts/full-emoji-list.html) · [CLDR annotations](https://github.com/unicode-org/cldr/tree/main/common/annotations) (fuente para keywords multilingües)
- [Clipboard API (MDN)](https://developer.mozilla.org/docs/Web/API/Clipboard_API) · [`light-dark()` (MDN)](https://developer.mozilla.org/docs/Web/CSS/color_value/light-dark)

## Licencia

Pendiente de definir.
