# Reglas de la auditoría

Tres bloques. Cada regla se comprueba **en el navegador**, sobre la historia abierta en `iframe.html`, y deja su evidencia: el comando y lo que devolvió.

Comandos de `npx agent-browser` que hacen falta (el resto, en `npx agent-browser skills get core --ref commands`):

| Para | Comando |
|---|---|
| Pulsar una tecla | `press Tab`, `press Shift+Tab`, `press Space`, `press Enter`, `press Escape`, `press ArrowRight`, `press Home`… |
| Ver el árbol de accesibilidad | `snapshot` (completo) o `snapshot -i` (solo lo interactivo) |
| Leer algo del DOM o un estilo calculado | `eval "<expresión>"`; para más de una línea, `eval --stdin` |
| Cambiar el ancho de la ventana | `set viewport <ancho> <alto>` |
| Movimiento reducido | `set media light reduced-motion` |
| Pasar axe a la página abierta | `a11y --tags wcag2a,wcag2aa,wcag21aa,wcag22aa`. El `incomplete` de la regla `bypass` sobre `html` es del `iframe.html` de Storybook: no cuenta. |
| Captura como evidencia | `screenshot "$TMPDIR/<nombre>.png"` |

Qué elemento tiene el foco:

```sh
npx agent-browser eval "(e => e === document.body ? 'BODY (nada tiene el foco)' : (e.tagName + ' ' + (e.getAttribute('role') || e.type || '') + ' ' + (e.getAttribute('aria-label') || e.labels?.[0]?.textContent || e.textContent || '').trim()).slice(0, 80))(document.activeElement)"
```

## 1. Teclado

| Regla | Cómo se comprueba | Criterio |
|---|---|---|
| Se llega con el teclado | Con la página recién abierta, `press Tab` hasta la componente. Nunca `focus`. Cada control que se puede pulsar con el ratón recibe el foco. | 2.1.1 |
| El orden del foco es el visual | Recorre con Tab toda la historia y apunta el orden. Coincide con el orden en que se lee. | 2.4.3 |
| Cada tecla del APG hace lo que dice | Una por una, las teclas de tu lista del paso 1: púlsala y mira el resultado en un `snapshot` (estado, valor, foco). También las del contrato que no estén en el APG. | 2.1.1 |
| No hay trampa | `press Shift+Tab` y `press Tab` sacan el foco de la componente en los dos sentidos. | 2.1.2 |
| Los diálogos sí atrapan, y sueltan | Al abrir, el foco cae dentro. Tab y Mayús + Tab no salen. `press Escape` cierra y el foco vuelve al control que lo abrió. | 2.1.2 · 2.4.3 |
| El foco se ve | Con el foco puesto por Tab, lee el `outline` calculado del elemento que pinta el anillo: su grosor es `--focus-width`, su separación `--focus-offset` y su color `--color-focus`. Haz una captura. Un `outline` de `0px` o `none` es bloqueante. | 2.4.7 |
| El foco no queda tapado | En la captura, el anillo se ve entero: nada lo recorta (`overflow: hidden` de un padre) ni lo cubre. | 2.4.11 |
| Desactivado | Tab lo salta o no, según el contrato. Pulsar Espacio o Intro sobre él no hace nada. | 2.1.1 · 4.1.2 |
| Nada depende del ratón | Lo que aparece al pasar por encima aparece también con el foco, y se puede cerrar con Esc sin mover el foco. | 2.1.1 · 1.4.13 |
| Sin atajos de una sola letra | La componente no reacciona a una letra suelta salvo dentro de un campo de texto o si el APG lo pide (búsqueda por letra en listas). | 2.1.4 |

Lee el anillo de foco así, cambiando el selector por el elemento que lo pinta (en Casilla, `.casilla-caja`):

```sh
npx agent-browser eval "(s => [s.outlineStyle, s.outlineWidth, s.outlineOffset, s.outlineColor].join(' | '))(getComputedStyle(document.querySelector('<selector>')))"
npx agent-browser eval "(s => ['--focus-width', '--focus-offset', '--color-focus'].map(v => v + ': ' + s.getPropertyValue(v)).join(' | '))(getComputedStyle(document.documentElement))"
```

## 2. Lector de pantalla

Un agente no escucha VoiceOver ni NVDA. Lo que sí puede comprobar es **lo que el navegador le entrega al lector**: el árbol de accesibilidad. Si el árbol está bien, el anuncio casi siempre lo está; lo que queda (pronunciación, orden de lo que se dice, diferencias entre lectores) es la revisión manual, y para ella dejas el guion.

| Regla | Cómo se comprueba | Criterio |
|---|---|---|
| Rol correcto | En el `snapshot` de cada historia de estado, el rol de cada control es el del APG. Un `div` o un `generic` que es **el control** (se pulsa y no tiene dentro un control con rol y nombre) es bloqueante. No cuenta un contenedor `clickable` que envuelve a un control nativo, como el `label` de una casilla. | 4.1.2 |
| Nombre accesible | Cada control tiene nombre en el `snapshot`, y es el que dice el contrato. Un control sin nombre es bloqueante. | 4.1.2 |
| El nombre contiene el texto visible | El nombre accesible empieza por el texto que se ve o lo contiene. Un `aria-label` distinto del texto visible falla. | 2.5.3 |
| Los estados están en el árbol | En cada estado de Figma (marcada, indeterminada, error, desactivada, expandido, seleccionado…), el atributo de tu lista aparece en el `snapshot` o en `eval` con el valor esperado. | 4.1.2 |
| El estado **cambia** en el árbol | Interactúa con el teclado y compara el `snapshot` de antes y el de después. Si cambia lo visual pero no el árbol, es bloqueante. | 4.1.2 |
| Descripción asociada | La ayuda y el mensaje de error son la descripción accesible del control: el `id` de `aria-describedby` existe y su texto es el visible. | 1.3.1 · 3.3.1 · 3.3.2 |
| Relaciones reales | Los grupos llevan `role="group"` (o `fieldset`) con nombre; los títulos son encabezados; las listas, listas. | 1.3.1 |
| Lo decorativo no se anuncia | Iconos y adornos llevan `aria-hidden="true"` y no reciben foco. Un icono que **sí** informa tiene alternativa en texto. | 1.1.1 |
| Nada con foco está oculto | Ningún elemento que recibe foco está dentro de `aria-hidden="true"`. | 4.1.2 |
| Mensajes de estado | Lo que aparece sin mover el foco (aviso, error al enviar, resultado) está en una región `role="status"` o `role="alert"` que ya existía en el DOM, o se anuncia por la descripción del control. | 4.1.3 |
| Orden de lectura | El orden del `snapshot` completo es el orden en que se entiende el contenido. | 1.3.2 |
| Idioma | Si la componente pinta texto en otro idioma, lleva `lang`. | 3.1.2 |

Nombre y descripción calculados de un control:

```sh
npx agent-browser eval "(e => JSON.stringify({ nombre: e.labels?.[0]?.textContent?.trim() || e.getAttribute('aria-label'), describedby: (e.getAttribute('aria-describedby') || '').split(' ').filter(Boolean).map(id => document.getElementById(id)?.textContent ?? 'NO EXISTE: ' + id), invalid: e.getAttribute('aria-invalid'), disabled: e.disabled, checked: e.checked, indeterminate: e.indeterminate }))(document.querySelector('<selector>'))"
```

### El guion

Por cada estado, escribe cómo se llega y qué debería decir el lector, con este orden: **nombre, rol, estado, descripción**. Por ejemplo:

| Estado | Cómo llegar | Anuncio esperado |
|---|---|---|
| Sin marcar | Tab hasta la casilla | «Es para regalo, casilla de verificación, sin marcar» |
| Marcada | Espacio | «marcada» |
| Error | Tab hasta la casilla de la historia Error | «Es para regalo, casilla de verificación, sin marcar, datos no válidos, Marca la casilla para continuar» |

Es el anuncio **esperado**, no uno que hayas oído: dilo así en el informe. Cada lector usa sus palabras.

## 3. Criterios básicos de WCAG 2.2 AA

Parte de la tabla [Criterios que se revisan siempre](../../nueva-componente-codigo/references/accesibilidad.md#criterios-que-se-revisan-siempre): di de cada uno si aplica y cómo queda. Varios de los que el contrato suele dejar en «Revisión manual» se pueden medir aquí:

| Criterio | Cómo se comprueba |
|---|---|
| 1.4.1 Uso del color | En las historias de error y de cada estado, hay un texto o un icono que dice lo mismo que el color. |
| 1.4.3 Contraste del texto | `npx agent-browser a11y` sobre cada historia, y `node scripts/sincronizar-figma.mjs contraste` para los roles de color. |
| 1.4.11 Contraste no textual | Lee con `eval` el color calculado del borde del control, de la marca y del anillo de foco, y el del fondo sobre el que están. Calcula el contraste: tiene que ser de 3:1 o más. Compruébalo sobre `page` y sobre `card` si la componente se usa en los dos. |
| 1.4.4 Cambio de tamaño | `set viewport 640 480` (equivale a un zoom del 200 % sobre 1280) y captura: no se corta ni se solapa texto, y todo sigue funcionando. Usa una etiqueta larga con `&args=etiqueta:<texto largo>` en la URL, y prueba también una palabra muy larga. `&args=` solo cambia los args que la historia ya declara; lo demás se ignora sin avisar, así que parte de la historia que ya tiene el estado (la de Error para etiqueta larga más error). |
| 1.4.10 Reflujo | `set viewport 320 640`: no hay scroll horizontal (`document.documentElement.scrollWidth <= innerWidth`) ni texto cortado. |
| 1.4.12 Espaciado del texto | Inyecta el espaciado de la prueba y captura: no se corta ni se solapa nada. |
| 2.5.8 Tamaño del objetivo | El rectángulo que se puede pulsar mide al menos `--target-min` de ancho y de alto (`getBoundingClientRect()`). El sistema exige 44 px, por encima de los 24 del criterio. |
| 2.3.3 · movimiento | Con `set media light reduced-motion`, las transiciones de la componente se quitan o se acortan. Es AAA: si falla, es un hallazgo menor. |

Devuelve la ventana a su tamaño al terminar: `set viewport 1280 720`.

Espaciado del texto (1.4.12):

```sh
cat <<'EOF' | npx agent-browser eval --stdin
const s = document.createElement('style');
s.textContent = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }';
document.head.append(s);
EOF
```

Contraste entre dos colores. Cada color se pinta en un `canvas` y se lee el píxel, así vale cualquier formato (`#rrggbb`, `rgb(...)`, `oklch(...)`). El fondo se toma de los tokens `--color-background-page` y `--color-background-card`, **no** del `body`: en `iframe.html` el fondo calculado es transparente y el resultado saldría mal sin dar error.

```sh
cat <<'EOF' | npx agent-browser eval --stdin
const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
const rgb = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
const lum = (c) => { const [r, g, b] = rgb(c).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return ((x + 0.05) / (y + 0.05)).toFixed(2); };
const token = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const color = getComputedStyle(document.querySelector('<selector>')).borderTopColor;
JSON.stringify({ color, page: contraste(color, token('--color-background-page')), card: contraste(color, token('--color-background-card')) });
EOF
```

Un color con transparencia (o un elemento con `opacity`) no se mide así: deja el criterio en **No verificable** con el valor leído.

### Lo que no se puede medir aquí

Va siempre a «Pendiente manual», con el motivo:

- **VoiceOver y NVDA**: el anuncio real. Para eso está el guion.
- **Modo de alto contraste** (`forced-colors`): `agent-browser` no lo emula.
- **Zoom real del navegador** y ampliadores de pantalla: la prueba del ancho de 640 px es una aproximación.
- **Entrada por voz y por pulsador**: se apoyan en el nombre accesible y en el teclado, que sí has comprobado.
