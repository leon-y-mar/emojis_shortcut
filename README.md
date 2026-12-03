# emojis_shortcut

App de escritorio (Electron) para copiar emojis al portapapeles con un atajo global. Corre en segundo plano.

> Nació como un experimento de vibecoding porque pensé que Windows no tenía un atajo de emojis (sí lo tiene: <kbd>Win</kbd> + <kbd>.</kbd>). Esta versión añade búsqueda bilingüe, recientes y combinaciones.

## Funciones

Interfaz de bolsillo: solo buscador, grilla de emojis y un botón de cerrar (×) arriba a la derecha. Ventana sin marco (sin minimizar/cerrar nativos).

| Función | Cómo funciona |
|---|---|
| **Atajo global** | `Ctrl/Cmd + Shift + Espacio` muestra u oculta la ventana junto al cursor. |
| **Copiar** | Clic en un emoji (o `Enter` sobre el primer resultado) → portapapeles y la ventana se oculta. `Shift` + clic copia sin ocultar. |
| **Búsqueda** | Español e inglés, sin tildes; todos los términos deben coincidir. Se enfoca sola al abrir. `Esc` limpia / oculta. |
| **Recientes** | Los últimos 16 copiados pasan al frente de la grilla (`localStorage`). |
| **Segundo plano** | Cerrar (×), `Esc` o perder el foco solo oculta. Vive en la bandeja; "Salir" desde su menú. Opción "Iniciar con el sistema". |
| **Tema** | Claro/oscuro automático. |

## Uso

```bash
npm install
npm start          # ejecutar
npm run dist       # .exe portable (Windows) en dist/
```

La carpeta `src/` también abre en un navegador (`src/index.html`) como versión web: copia con `navigator.clipboard`.

## Rendimiento

- Aceleración por hardware desactivada (UI estática).
- Ventana creada una vez y solo oculta/mostrada: apertura instantánea, sin re-render.
- Grilla y búsqueda precalculadas en una pasada; filtrado con `hidden` y un solo `requestAnimationFrame`.
- Sin fuentes ni recursos de red; CSP estricta; renderer con `sandbox` y `contextIsolation`.
- Instancia única. Electron en reposo ronda ~60–100 MB de RAM; bajar de ahí implica migrar a Tauri (webview del sistema, ~10 MB).

## Estructura

```
main.js       # proceso principal: ventana, bandeja, atajo global
preload.js    # puente seguro (copy, hide, onShow)
src/
  index.html  style.css  app.js
  data.js     # SETS (categorías) y KW (palabras clave es/en)
assets/       # icon.png, tray.png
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
