# Accesibilidad: investigación y contrato

Este paso es **bloqueante**: sin contrato no hay código.

Dos fuentes, cada una con su papel:

- **APG**, el ARIA Authoring Practices Guide del W3C (https://www.w3.org/WAI/ARIA/apg/patterns/), dice **cómo se comporta** la componente: teclas, roles, estados, propiedades y foco.
- **WCAG 2.2**, nivel AA (https://www.w3.org/TR/WCAG22/), dice **qué tiene que cumplir**. El sistema ya va más allá en el área de pulsación: 44 × 44 px (`--target-min`), nivel AAA de 2.5.5.

React Aria implementa los patrones del APG, pero **no te fías: lo compruebas**. El contrato se escribe a partir del APG y las pruebas demuestran que React Aria lo cumple.

## Componentes del sistema

Componentes que hay en Figma y su patrón. Actualiza esta tabla cuando pases una componente nueva a código.

| Figma | Código | Patrón del APG | Base de React Aria | Notas |
|---|---|---|---|---|
| Botón, Botón de peligro | Boton, BotonPeligro | [button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) | Button | Si navega a otra página es un enlace ([link](https://www.w3.org/WAI/ARIA/apg/patterns/link/)), no un botón. |
| Campo de texto | CampoTexto | Ninguno: control nativo | TextField (Label, Input, Text `slot="description"`, FieldError) | Los criterios son WCAG 1.3.1, 1.3.5, 3.3.1, 3.3.2 y 4.1.2. |
| Casilla | Casilla | [checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) | CheckboxField + CheckboxButton + FieldError | **Hecha** (`src/ui/Casilla`). Indeterminada solo en una casilla madre de un grupo (`aria-controls`). Un grupo lleva `role="group"` con nombre. |
| Campo de cantidad | CampoCantidad | [spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/) | NumberField | Flechas arriba y abajo, Re Pág y Av Pág opcionales, Inicio y Fin al mínimo y máximo. |
| Enlace | Enlace | [link](https://www.w3.org/WAI/ARIA/apg/patterns/link/) | Link | Intro lo activa. El texto se entiende fuera de contexto (2.4.4). |
| Aviso | Aviso | [alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) | Ninguna: `role="alert"` o `role="status"` | `alert` solo para lo urgente; para la confirmación de una acción, `status`. Un aviso que se puede cerrar lleva un Boton con nombre accesible. Nunca se cierra solo (2.2.1). |
| Tarjeta de producto | TarjetaProducto | Composición: [link](https://www.w3.org/WAI/ARIA/apg/patterns/link/) + [button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) | Link, Button | Un solo enlace principal por tarjeta; el resto de controles, por separado. Con encabezado (1.3.1). |
| Diálogo | Dialogo | [dialog-modal](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | DialogTrigger, ModalOverlay, Modal, Dialog, Heading `slot="title"` | Si pide confirmar algo destructivo: [alertdialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/). |
| Deslizador | Deslizador | [slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) y, con Rango, [slider-multithumb](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/) | Slider, SliderTrack, SliderThumb, SliderOutput, Label | `aria-valuetext` cuando el número solo no se entiende («12 €»). |

## Cómo elegir el patrón

1. Mira la lista de patrones (https://www.w3.org/WAI/ARIA/apg/patterns/). Hay 30. Los slugs que más se usan: accordion, alert, alertdialog, breadcrumb, button, carousel, checkbox, combobox, dialog-modal, disclosure, feed, grid, landmarks, link, listbox, menubar, menu-button, meter, radio, slider, slider-multithumb, spinbutton, switch, table, tabs, toolbar, tooltip, treeview, treegrid, windowsplitter.
2. Elige por **lo que hace**, no por cómo se ve. Un interruptor que se ve como una casilla sigue siendo un switch si aplica el cambio al momento. Un «botón» que lleva a otra URL es un link.
3. Si la componente junta varias piezas (tarjeta, cabecera, formulario), aplica el patrón de cada pieza interactiva y [landmarks](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/) si es una región de la página.
4. Si es un control nativo sin patrón (campo de texto, área de texto, selección nativa), el contrato sale de WCAG y de la documentación de React Aria.
5. Si dudas entre dos patrones, o ninguno encaja, para y pregunta con las opciones y lo que cambia entre ellas.

## Qué leer

1. **La página del patrón**: «About This Pattern», «Keyboard Interaction» (con su «Note») y «WAI-ARIA Roles, States, and Properties». Las teclas marcadas como *optional* se deciden en el brief: por defecto se incluyen si React Aria las soporta.
2. **Al menos un ejemplo** del patrón (sección «Examples»). Sus tablas «Keyboard Support» y «Role, Property, State, and Tabindex Attributes» concretan lo que la página del patrón deja abierto, como cuánto salta Re Pág en un deslizador. Su sección «Accessibility Features» suele traer detalles de foco y contraste.
3. **La documentación de la base en React Aria** (https://react-spectrum.adobe.com/react-aria/). Busca qué pone sola (roles, `aria-*`, teclas) y qué te toca: la etiqueta, `aria-label` cuando no hay texto visible, la descripción, el mensaje de error y `aria-valuetext`.
4. **La ficha de Figma**, tarjeta «Accesibilidad y código».

Lee las páginas en esta sesión. Si el APG cambió respecto a esta referencia, manda el APG; avisa al final para actualizar la tabla.

## El contrato de accesibilidad

Formato fijo. Va en el brief, en la sección Accesibilidad de la ficha MDX (como datos, ver [documentacion.md](documentacion.md)) y en la matriz de trazabilidad.

```md
### Contrato de accesibilidad: <Nombre en Figma>

Patrón: <patrón del APG con enlace> · Ejemplo consultado: <enlace> · Base: <React Aria>

**Nombre accesible**
- De dónde sale (etiqueta visible, aria-label, aria-labelledby). Ejemplo: «Acepto las condiciones».
- Descripción (aria-describedby): ayuda y mensaje de error.

**Teclado**
| Tecla | Qué hace | Fuente |
|---|---|---|
| Tab | Mueve el foco a la casilla | APG |
| Espacio | Marca o desmarca | APG |

**Roles, estados y propiedades**
| Estado (Figma) | Elemento | Atributo | Valor |
|---|---|---|---|
| Normal | input | role / tipo | checkbox |
| Marcada | input | checked / aria-checked | true |
| Error | input | aria-invalid | true |
| Desactivado | input | disabled | true |

**Foco**
- Dónde cae al entrar, a dónde va al salir y si queda atrapado (diálogos). Al cerrar, a dónde vuelve.
- Anillo de foco visible con los tokens de foco (2.4.7, 2.4.11/2.4.13).

**Criterios WCAG 2.2 AA**
| Criterio | Cómo se cumple | Prueba |
|---|---|---|
| 2.1.1 Teclado | Todas las teclas de la tabla | Historia Teclado |
| 4.1.2 Nombre, función, valor | Roles y atributos de la tabla | Historia ARIA + axe |

**Diferencias con la ficha de Figma**
- Ninguna / lista.
```

## Criterios que se revisan siempre

Para cada componente, di si aplica y cómo se cumple:

| Criterio | Qué mirar |
|---|---|
| 1.3.1 Información y relaciones | Etiquetas asociadas, grupos con nombre, encabezados reales |
| 1.4.1 Uso del color | El error o el estado no se comunica solo con color: también con icono o texto |
| 1.4.3 Contraste (texto) · 1.4.11 Contraste (no texto) | Los roles de color se usan sobre los fondos para los que están pensados (Fundamentos → Foco y accesibilidad → Contraste) |
| 1.4.4 Cambio de tamaño · 1.4.10 Reflujo · 1.4.12 Espaciado del texto | Nada de alturas fijas que corten texto; auto layout |
| 2.1.1 Teclado · 2.1.2 Sin trampas de teclado | Toda la tabla de teclado; solo los diálogos atrapan el foco, y se salen con Esc |
| 2.4.3 Orden del foco · 2.4.7 Foco visible · 2.4.11 Foco no tapado | Orden del DOM igual al visual; anillo siempre visible |
| 2.5.3 Etiqueta en el nombre | El nombre accesible empieza por el texto visible |
| 2.5.8 Tamaño del objetivo | `min-block-size` y `min-inline-size` a `var(--target-min)` |
| 3.3.1 Identificación de errores · 3.3.2 Etiquetas o instrucciones | Mensaje de error en texto, asociado con aria-describedby |
| 4.1.2 Nombre, función, valor | Roles y estados de la tabla |
| 4.1.3 Mensajes de estado | Avisos con `role="status"` o `role="alert"` |
