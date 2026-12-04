# La Ficha del componente

Especificación sacada de las fichas existentes (`↳ Botón`, `↳ Campo de texto`, `↳ Casilla`, `↳ Aviso`, `↳ Tarjeta de producto`, `↳ Diálogo`). La «Plantilla de ficha» de la página `Plantillas` ya trae todo esto montado: la skill solo rellena. Usa esta referencia para rellenar y para comprobar.

Abreviaturas: «sec.» = `color/text/secondary`, «card» = `color/background/card`, «page» = `color/background/page`.

## Marco

| Capa | Tipo | Auto layout | Tokens |
|---|---|---|---|
| Ficha del componente | FRAME en x=0, y=0 | Vertical, ancho fijo 1600, alto hug | padding y gap `space/7`; relleno page |

Hijos, en este orden: `Cabecera`, `Variantes` (una por maestro), `Anatomía`, `Uso`, `Accesibilidad y código`.

Cada sección (salvo Cabecera) es vertical, FILL × HUG, gap `space/4`, y empieza por:

- Título de sección: TEXT, estilo `Título 2`, `color/text/primary`. Nombre de capa = texto.
- Frase de sección (solo Variantes): TEXT, estilo `Cuerpo`, sec.

## 1. Cabecera

Vertical, gap `space/3`.

| Capa | Contenido | Estilo y tokens |
|---|---|---|
| Componente | «Componente» (fijo) | `Pequeño`, `color/brand` |
| Título | Horizontal, gap `space/3` | |
| ↳ (texto) | Nombre de la componente | `Título 1`, `color/text/primary` |
| ↳ Estado | Chip: «Borrador · 0.1» o «Estable · 1.0» | Chip: padding `space/1` (vertical) / `space/2` (horizontal), radio `radius/control`, relleno card. Texto `Pequeño`, sec. |
| (descripción) | Una frase: para qué sirve | `Cuerpo`, sec. Es la misma frase que abre la `description` del maestro. |
| Nota (opcional) | Una advertencia corta | Chip: padding `space/2` / `space/3`, `radius/control`, card. Texto `Pequeño`, sec. |

Estado de la ficha: una componente nueva empieza en **Borrador · 0.1**. Pasa a **Estable · 1.0** solo cuando el usuario lo diga. Si la accesibilidad aún no está revisada, dilo en la Nota (p. ej. «La accesibilidad sale del patrón TextField de React Aria y aún no está revisada.»).

## 2. Variantes

| Capa | Contenido |
|---|---|
| Variantes (título) | «Variantes» |
| (frase) | Resumen + «Propiedades: A, B y C.» con todas las propiedades del maestro, en el orden del panel |
| Matriz | Vertical, FILL, gap `space/3` |

Matriz:

- **Columnas**: horizontal, gap `space/3`. Primer hijo `esquina` (176 px de ancho, 1 px de alto, vacío). Después un frame por columna, FILL, nombrado como su texto, con un TEXT `Pequeño`, sec. (p. ej. «Normal», «Con ayuda: sí»).
- **Una fila por valor**: horizontal, FILL, gap `space/3`, nombre = valor. Hijos:
  - `etiqueta`: 176 px, con un TEXT `Pequeño`, sec. (el valor de la fila).
  - Una celda por columna, nombrada «‹fila› ‹columna›» (p. ej. «Principal Foco»): FILL × FILL, relleno card, radio `radius/card`, padding `space/5`, contenido centrado, con **una instancia** del maestro en esa combinación.

Cómo elegir filas y columnas:

- Filas = la propiedad que cambia el aspecto (Variante, Tipo, Marca…). Si solo hay Estado, filas = Estado.
- Columnas = Estado. Si las filas ya son Estado, columnas = el booleano más visible («Con ayuda: sí / no»), o una sola columna.
- Componentes con un único diseño (Diálogo): una sola celda y la frase lo dice («Un solo diseño. Cambian el título y el texto…»).
- Con tres o cuatro columnas las celdas miden unos 308 px y una instancia de 320 no cabe: pon la instancia con `layoutSizingHorizontal = 'FILL'` dentro de la celda (el maestro debe aguantar anchos variables).
- Si hay un segundo maestro (como «Botón de peligro»), duplica la sección completa, con su nombre como título y una frase que diga dónde está su maestro.

## 3. Anatomía

| Capa | Detalles |
|---|---|
| Anatomía (título) | «Anatomía» |
| Anatomía (cuerpo) | Horizontal, FILL, gap `space/7` |
| ↳ Lienzo | 720 px, alto hug, relleno card, `radius/card`, padding `space/8` vertical / `space/7` horizontal. Contiene una instancia del maestro en la variante más completa (la que muestra todas las partes, p. ej. Error con ayuda) |
| ↳ Leyenda | 704 px, vertical, gap `space/3` (como mínimo) |

Marcadores del lienzo (uno por parte, posicionamiento absoluto):

- `número`: 24 × 24, relleno `color/action`, radio `radius/card`; texto con el número, `Pequeño`, `color/on-action`.
- `guía`: rectángulo de 1 px de ancho, relleno `color/text/primary`, del número a la parte.
- `punto`: elipse 7 × 7, `color/text/primary`, donde la guía toca la parte.

Coloca los números arriba (y = 48) o abajo (debajo de la instancia) para que las guías no se crucen. Numera de arriba abajo y de izquierda a derecha.

Leyenda: una fila por parte, horizontal, gap `space/3`, nombrada como la parte:

- `número` (igual que en el lienzo).
- `texto`: vertical, gap `space/1`, FILL. Nombre de la parte en `Botón`, `color/text/primary`; explicación en `Pequeño`, sec.

Usa para el lienzo la variante que enseña más partes (en el Deslizador, Rango activado). Calcula la posición de cada marcador a partir del `absoluteBoundingBox` de la capa dentro de la instancia menos el del Lienzo; hay un script en [scripts.md → Marcadores de anatomía](scripts.md#marcadores-de-anatomía).

Las partes se llaman como las capas del maestro, con mayúscula inicial («Etiqueta», «Contenedor», «Icono»). Contenedor dice siempre su altura mínima (44 px, `target/min`).

## 4. Uso

| Capa | Detalles |
|---|---|
| Uso (título) | «Uso» |
| Uso (cuerpo) | Horizontal, FILL, gap `space/5` |
| ↳ Haz / No hagas | 720 px cada una, vertical, borde `color/border`, radio `radius/card`, recorta contenido |

Cada tarjeta:

- `ejemplo`: horizontal, FILL, relleno card, padding `space/5`, gap `space/3`, centrado. Instancias del maestro (o de otras componentes del sistema) que muestran el caso.
- `texto`: vertical, padding `space/4`, gap `space/2`.
  - `cabecera`: horizontal, gap `space/2`: instancia `Icono/Correcto` + «Haz» (`Botón`, `color/success`), o `Icono/Alerta` + «No hagas» (`Botón`, `color/error`).
  - Frase en `Cuerpo`, `color/text/primary`.

El «No hagas» muestra el error de verdad con instancias (dos botones principales, un campo sin etiqueta…), no lo describe solo con texto.

## 5. Accesibilidad y código

| Capa | Detalles |
|---|---|
| Accesibilidad y código (título) | «Accesibilidad y código» |
| guía | Rejilla 2 × 2 de tarjetas de 720 px, gap `space/5` |

Las cuatro tarjetas tienen **alto fijo**, igual por filas. Si añades teclas o texto, pásalas a HUG, mide, y vuelve a fijar las dos de cada fila al alto mayor ([scripts.md → Alto de las tarjetas](scripts.md#alto-de-las-tarjetas)).

Cada tarjeta: vertical, relleno card, `radius/card`, padding `space/4`, gap `space/2`, título en `Botón`, `color/text/primary`. En este orden:

1. **Nombre accesible**: de dónde sale, con un ejemplo entre «comillas españolas». `Cuerpo`, sec.
2. **Teclado**: una fila `tecla · X` por tecla, horizontal, gap `space/3`:
   - `celda` de 136 px con el chip `tecla`: padding `space/1` / `space/2`, relleno page, borde `color/border`, `radius/control`; texto `Pequeño`, `color/text/primary`.
   - Qué hace, `Pequeño`, sec.
   Nombres de teclas: Tab, Mayús + Tab, Intro, Espacio, Intro o Espacio, Esc, Flechas, Escribir.
3. **Estados**: los estados del maestro y qué atributo ARIA cambia en cada uno (aria-invalid, aria-disabled, aria-checked…). `Cuerpo`, sec.
4. **En código**:
   - Caja `código`: padding `space/2` / `space/3`, relleno page, borde `color/border`, `radius/control`; texto `import { NombreCodigo } from './ui'`, `Pequeño`, `color/text/primary`.
   - Frase: «‹Base› de React Aria: ‹qué resuelve›.» `Pequeño`, sec.
