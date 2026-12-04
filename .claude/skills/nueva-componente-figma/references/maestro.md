# El maestro (COMPONENT_SET)

Patrón sacado de Campo de texto, Casilla, Aviso, Tarjeta de producto en la cesta y Botón de peligro.

## Dónde va

- En la página `↳ Nombre`, en x=1760, y=0 (a la derecha de la ficha de 1600 px).
- Nombre del set = nombre de la componente en Figma, idéntico al título de la ficha.
- El set: auto layout vertical, padding y gap `space/5`, radio `radius/card`. Sin relleno, o relleno enlazado a una variable (nunca un color suelto: el set de Campo de texto lo tiene y es un desajuste conocido).

## Propiedades

Nombres en español, con mayúscula inicial y sin abreviar. Orden en el panel: variantes primero, luego booleanos y textos.

| Tipo | Nombres usados hasta ahora | Notas |
|---|---|---|
| VARIANT | `Estado`, `Variante`, `Tipo`, `Marca`, `Miniatura` | Estado va siempre el último en el nombre de la variante |
| BOOLEAN | `Con ayuda`, `Mostrar icono`, `Mostrar texto`, `Se puede cerrar` | Controla la visibilidad de una capa |
| TEXT | `Etiqueta`, `Texto`, `Valor`, `Ayuda`, `Error`, `Texto de error`, `Título`, `Autoría`, `Precio` | Enlazada a la capa de texto correspondiente |
| INSTANCE_SWAP | `Icono` | Para iconos intercambiables, con instancias de `Icono/…` |

Variantes con el formato `Propiedad=Valor, Estado=Valor` (p. ej. `Variante=Principal, Estado=Foco`, `Marca=Sin marcar, Estado=Foco`).

Valores de `Estado`, siempre en este orden y solo los que apliquen: **Normal · Sobre · Foco · Error · Desactivado**. Usa los mismos valores que las demás componentes; no inventes sinónimos («Hover», «Deshabilitado», «Focused»).

Los valores por defecto de los textos son contenido real de la tienda de arte: «Pagar», «Quitar», «Correo electrónico», «ana@correo.es», «Arco», precios en euros.

## Capas internas

En minúscula y en español, describiendo su papel: `etiqueta`, `campo`, `valor`, `ayuda`, `error`, `icono`, `texto`, `caja`, `marca`, `foco`. La leyenda de la anatomía usa estos mismos nombres con mayúscula inicial.

## Tokens

- Cada variante: auto layout, sin medidas sueltas.
- Rellenos y trazos: variables de `Roles` (`color/action`, `color/on-action`, `color/border`, `color/error`, `color/background/page`…). Nunca `Paleta`.
- Espacios: `space/1` … `space/8`. Radios: `radius/control` (controles) y `radius/card` (contenedores).
- Altura mínima de cualquier control pulsable: `minHeight` enlazado a `target/min` (44 px).
- Textos: estilo de texto siempre (`Botón` para etiquetas y textos de botón, `Cuerpo` para valores, `Pequeño` para ayudas y errores).

## Mostrar u ocultar partes: booleano mejor que variante

Si una opción solo añade o quita capas (un segundo tirador, un icono, un texto de ayuda), usa una propiedad **BOOLEAN** enlazada a la visibilidad (`componentPropertyReferences = { visible: clave }`). En el panel sale como un interruptor y no duplica variantes. Monta el auto layout para que, al ocultar esas capas, el resto se recoloque solo. Ejemplo del Deslizador: `hueco inicio` + `tirador inicio` se ocultan con `Rango` y el `relleno` (FILL) pasa a empezar en el borde.

## Formas redondas

Para círculos (tiradores, puntos, anillos de foco redondos) usa `ELLIPSE`: no necesita radio y evita forzar un token de radio que no existe. Si el elemento redondo necesita hijos (como el anillo de foco), mételo en un frame sin relleno de su tamaño, con `clipsContent = false`.

## Foco

En la variante `Estado=Foco` hay una capa `foco`:

- Rectángulo con posicionamiento absoluto, sin relleno, que rodea el control.
- Trazo `color/focus`, grosor enlazado a `focus/width` en los cuatro lados.
- Separado del control `focus/offset` (2 px) por cada lado.

Sin efectos ni sombras: el sistema no tiene estilos de efecto. Si el control es redondo, el anillo es una `ELLIPSE` de (tamaño + 2 × (offset + width)) colocada en −(offset + width), con `strokeWeight` enlazado a `focus/width`.

## Capas en posición absoluta

Una capa absoluta dentro de un auto layout (como la `pista` detrás del relleno) se coloca **después** de que el padre tenga su tamaño final: primero añade todos los hijos y fija alturas mínimas; luego `resize` y `x`/`y` de la capa absoluta, con `constraints` para que siga al padre. Si la colocas antes, se queda arriba del todo.

## Desactivado y error

- Desactivado: colores de `color/text/tertiary` y `color/text/secondary`; no bajes la opacidad de la capa. **Compruébalo sobre `color/background/card`**: las celdas de la ficha son crema, y un gris o un crema que se ve sobre blanco puede desaparecer ahí (le pasó a la pista del Deslizador con `color/background/card`).
- Error: borde `color/error` y un bloque `error` con instancia `Icono/Alerta` + texto `Pequeño` `color/error`. El error nunca depende solo del color.

## Descripción

`description` del COMPONENT_SET, siempre con este formato:

> ‹Frase de la cabecera de la ficha›. En código: ‹NombreCodigo› (‹Base› de React Aria).

Ejemplos reales:

- «Recoge un dato corto que quien compra escribe, como su correo o su código postal. En código: CampoTexto (TextField de React Aria).»
- «Activa o desactiva una opción que no depende de otras. En código: Casilla (Checkbox de React Aria).»
- Composición: «Una obra en la cesta: miniatura, datos, cantidad y botón de quitar. Se compone con CampoCantidad y Boton.»

## Composiciones

Si la componente se monta con otras del sistema (como Tarjeta de producto en la cesta), usa instancias de esas componentes dentro de las variantes. No las redibujes.
