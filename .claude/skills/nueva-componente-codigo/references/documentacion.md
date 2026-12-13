# La ficha en Storybook

Cada componente tiene un `<NombreCodigo>.mdx` que es su ficha. Tiene las mismas secciones que la Ficha del componente de Figma (ver `nueva-componente-figma/references/ficha.md`), pero con la componente real: lo que se ve en la ficha es lo que se usa.

No se usa la página automática de Storybook (`autodocs`): no permite Anatomía ni Haz / No hagas. La ficha MDX se engancha a las historias con `<Meta of={Historias} />` y ocupa su lugar.

## El contrato como datos

El contrato de accesibilidad se guarda en `<NombreCodigo>.contrato.ts`, al lado de la componente, para que la ficha lo pinte y no se escriba dos veces:

```ts
import type { Contrato } from '../_ficha/tipos';

export const contrato: Contrato = {
  patron: { nombre: 'Checkbox', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/' },
  ejemplos: [{ nombre: 'casilla de dos estados', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/examples/checkbox/' }],
  base: 'CheckboxField',
  nombreAccesible: 'El texto de la etiqueta. Por ejemplo, «Acepto las condiciones de venta».',
  teclado: [
    { tecla: 'Tab', accion: 'Mueve el foco a la casilla', fuente: 'Ejemplo del APG · Figma' },
    { tecla: 'Espacio', accion: 'Marca o desmarca', fuente: 'APG · Figma' },
  ],
  atributos: [
    { estado: 'Marcada', elemento: 'input', atributo: 'checked', valor: 'true' },
    { estado: 'Error', elemento: 'input', atributo: 'aria-invalid', valor: 'true' },
  ],
  foco: ['Anillo de foco con los tokens de foco al llegar con el teclado.'],
  criterios: [
    { id: '2.1.1', nombre: 'Teclado', como: 'Tab y Espacio', prueba: 'Teclado' },
    { id: '4.1.2', nombre: 'Nombre, función, valor', como: 'checkbox con aria-invalid', prueba: 'ARIA + axe' },
  ],
  manual: ['Lector de pantalla (VoiceOver y NVDA)', 'Zoom al 200 % y reflujo a 320 px'],
};
```

`prueba` es el nombre de la historia que cubre el criterio, o `Revisión manual`. Esta es la matriz de trazabilidad.

## Plantilla

```mdx
import { Meta, Canvas, Controls, ArgTypes, Source } from '@storybook/addon-docs/blocks';
import { Cabecera, Seccion, Matriz, Anatomia, HazNoHagas, Accesibilidad } from '../_ficha';
import * as Historias from './Casilla.stories';
import { contrato } from './Casilla.contrato';
import { Casilla } from './Casilla';

<Meta of={Historias} />

<Cabecera
  nombre="Casilla"
  estado="Borrador · 0.1"
  descripcion="Recoge un sí o un no…"
  figma="https://www.figma.com/design/cG4LQeErHQzHR46VSAhTt2?node-id=…"
  nota="La accesibilidad está probada automáticamente; falta la revisión con lector de pantalla."
/>

<Seccion titulo="Variantes" frase="Resumen. Propiedades: Marca, Estado.">
  <Matriz
    columnas={['Normal', 'Error', 'Desactivado']}
    filas={[
      { nombre: 'Sin marcar', celdas: [<Casilla etiqueta="…" />, <Casilla etiqueta="…" error />, <Casilla etiqueta="…" desactivado />] },
      { nombre: 'Marcada', celdas: [/* … */] },
    ]}
  />
  <Canvas of={Historias.Normal} />
  <Controls of={Historias.Normal} />
</Seccion>

<Seccion titulo="Anatomía">
  <Anatomia ejemplo={<Casilla etiqueta="…" error />} partes={[
    { nombre: 'Caja', explicacion: 'Muestra la marca. Área pulsable de 44 px (target/min).' },
    { nombre: 'Etiqueta', explicacion: 'Texto visible y nombre accesible.' },
  ]} />
</Seccion>

<Seccion titulo="Uso">
  <HazNoHagas
    haz={{ ejemplo: <Casilla etiqueta="…" />, texto: 'La misma frase que en Figma.' }}
    noHagas={{ ejemplo: <Casilla aria-label="…" etiqueta="" />, texto: 'La misma frase que en Figma.' }}
  />
</Seccion>

<Seccion titulo="Accesibilidad">
  <Accesibilidad contrato={contrato} />
</Seccion>

<Seccion titulo="Código">
  <Source language="tsx" code={`import { Casilla } from './ui';`} />
  <ArgTypes of={Historias} />
</Seccion>
```

- La Cabecera, la Variantes, la Anatomía y el Uso dicen lo mismo que la ficha de Figma: copia los textos; no los reescribas.
- La matriz tiene las mismas filas y columnas que la de Figma, salvo Foco: el foco no se puede pintar quieto, así que la frase remite a la historia Foco.
- `Controls` y `ArgTypes` llevan `include` con las props de Figma y las de uso (`defaultSelected`, `onChange`…). Sin él, salen las decenas de props de React Aria y entierran la ficha.
- Ejemplo completo: `src/ui/Casilla/Casilla.mdx`.
- Haz / No hagas enseña el caso con la componente de verdad, igual que en Figma. Si el «No hagas» es inaccesible a propósito (un campo sin etiqueta), no lo pintes: usa la captura de esa tarjeta de Figma (`get_screenshot`) como imagen, con un `alt` que describa el error.
- `nota` dice siempre qué falta de revisión manual mientras la ficha esté en Borrador.
- La ficha también se publica en Markdown para los agentes que instalan el paquete (`dist/docs/componentes/<NombreCodigo>.md`, con `npm run build`). Usa solo las piezas de `_ficha` y los bloques `Canvas`, `Controls`, `ArgTypes` y `Source`: el generador (`scripts/docs-agentes/`) sabe traducirlos. Si necesitas una pieza nueva, añade también su traductor en `scripts/docs-agentes/traductores.mjs`; si no, el build falla.

## Piezas compartidas

En `src/ui/_ficha/` (créalas la primera vez; después, solo se reutilizan):

| Pieza | Qué pinta |
|---|---|
| `Cabecera` | «Componente» · nombre en `Título 1` · chip de estado · frase · nota · enlace a Figma |
| `Seccion` | Título en `Título 2` y frase opcional en `Cuerpo` |
| `Matriz` | Rejilla: fila de columnas, una fila por valor con su etiqueta, celdas con fondo `card`, radio `radius/card` y padding `space/5` |
| `Anatomia` | Lienzo con el ejemplo y leyenda numerada (número en círculo `color/action`), igual que en Figma |
| `HazNoHagas` | Dos tarjetas con borde `color/border`: ejemplo arriba; abajo, «Haz» en `color/success` o «No hagas» en `color/error`, con icono y texto, nunca solo color |
| `Accesibilidad` | Patrón del APG con enlace · nombre accesible · tabla de teclado con las teclas como chips · tabla de atributos · foco · criterios WCAG con la prueba que los cubre · lista de revisión manual |
| `tipos.ts` | El tipo `Contrato` |
| `ficha.css` | Estilos de todas las piezas, solo tokens |
| `index.ts` | Exporta las piezas |

Reglas de las piezas:

- Envuelve cada pieza en `Unstyled` de `@storybook/addon-docs/blocks` y reutiliza `Bloque` e `Insignia` de `src/docs/fundamentos/componentes/comunes.tsx`.
- Solo tokens, igual que las componentes. Los textos con las variables de los estilos de texto.
- Las propias piezas son accesibles: tablas con `<th scope>`, encabezados reales (`h2`, `h3`), enlaces con texto que se entiende fuera de contexto.
