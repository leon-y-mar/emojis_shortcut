# emojis_shortcut

Selector de emojis de una sola página: tocas un emoji y se copia al portapapeles. Sin build, sin dependencias, un solo archivo HTML.

> Nació como un experimento de vibecoding porque pensé que Windows no tenía un atajo de emojis (sí lo tiene: <kbd>Win</kbd> + <kbd>.</kbd>). Esta versión añade búsqueda bilingüe, recientes y combinaciones.

## Funciones

| Función | Cómo funciona |
|---|---|
| **Copiar con un toque** | Clic/tap en un emoji → portapapeles + aviso "copiado". |
| **Búsqueda** | Español e inglés, sin tildes. Todos los términos deben coincidir. Atajos: `/` enfoca el buscador, `Enter` copia el primer resultado, `Esc` limpia. |
| **Modo Combinar** | Arma una secuencia (ej. `🔥🚀✨`), con ⌫ borrar último, Limpiar y Copiar. |
| **Recientes** | Los últimos 16 copiados, guardados en `localStorage`. |
| **Copiar todos** | Copia una categoría completa. |
| **9 categorías** | Caras, Manos, Corazones, Trabajo, Diseño y tech, Reacciones, Flechas y símbolos, Comida, Naturaleza (~200 emojis). |
| **Tema** | Claro/oscuro automático (`prefers-color-scheme`). |
| **Accesibilidad** | Botones con `aria-label`, foco visible, `prefers-reduced-motion` respetado. |

## Uso

Abre `index.html` en el navegador. No requiere servidor ni instalación.

```bash
# opcional: servirlo localmente
python3 -m http.server 8000
```

Requisitos: navegador moderno (usa `light-dark()` de CSS, soportado desde 2024). La fuente (Outfit + Inter) se carga de Google Fonts; sin conexión cae a `system-ui`.

> El portapapeles asíncrono (`navigator.clipboard`) requiere HTTPS o `localhost`. Desde `file://` se usa un respaldo con `execCommand('copy')`.

## Estructura

```
index.html   # app completa: HTML + CSS + JS
README.md
```

Dentro de `index.html`, el script define:

- `SETS` — categorías: `[id, nombre, "emoji emoji …"]` (emojis separados por espacio).
- `KW` — palabras clave por emoji (es + en) usadas por la búsqueda.
- `filter()` — normaliza (minúsculas, sin acentos) y oculta lo que no coincide.
- `copy()` — Clipboard API con respaldo.

## Añadir emojis

1. Agrega el emoji al string de su categoría en `SETS` (separado por un espacio).
2. Agrega su entrada en `KW`: `'🦄':'unicornio unicorn magia'`.

Sin entrada en `KW`, el emoji se muestra pero solo se encuentra por el nombre de su categoría.

## Limitaciones conocidas

- Catálogo curado a mano (~200), no el set completo de Unicode.
- Sin tonos de piel.
- Los emojis se renderizan con la fuente del sistema, así que su aspecto varía por plataforma.

## Roadmap

- [ ] Tonos de piel
- [ ] Empaquetar como app de escritorio/PWA con atajo global
- [ ] Generar `KW` desde datos de CLDR en lugar de a mano

## Referencias

- Atajo nativo de Windows: <kbd>Win</kbd> + <kbd>.</kbd>
- [Unicode Emoji](https://unicode.org/emoji/charts/full-emoji-list.html) · [CLDR annotations](https://github.com/unicode-org/cldr/tree/main/common/annotations) (fuente para keywords multilingües)
- [Clipboard API (MDN)](https://developer.mozilla.org/docs/Web/API/Clipboard_API) · [`light-dark()` (MDN)](https://developer.mozilla.org/docs/Web/CSS/color_value/light-dark)

## Licencia

Pendiente de definir.
