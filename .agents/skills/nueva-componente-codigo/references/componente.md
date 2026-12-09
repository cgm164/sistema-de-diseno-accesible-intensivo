# La componente

## Archivos

```
src/ui/<NombreCodigo>/
  <NombreCodigo>.tsx
  <NombreCodigo>.css
  <NombreCodigo>.stories.tsx
  <NombreCodigo>.mdx
src/ui/index.ts          ← export { <NombreCodigo> } from './<NombreCodigo>/<NombreCodigo>.tsx';
```

`<NombreCodigo>` es el «Nombre en código» de la ficha de Figma (tarjeta «En código»), en PascalCase y sin tildes: `CampoTexto`, `Boton`, `TarjetaProducto`.

## Nombres de las props

Las props se llaman como las propiedades de Figma, en español y en camelCase, sin tildes:

| Figma | Tipo | Código |
|---|---|---|
| `Variante=Principal \| Secundario` | VARIANT | `variante?: 'principal' \| 'secundario'` |
| `Tipo=Informativo \| Éxito \| Error` | VARIANT | `tipo?: 'informativo' \| 'exito' \| 'error'` |
| `Con ayuda` | BOOLEAN | No es una prop: se muestra la ayuda si `ayuda` tiene valor |
| `Mostrar icono` + `Icono` | BOOLEAN + INSTANCE_SWAP | `icono?: ReactNode`; se muestra si tiene valor |
| `Etiqueta`, `Valor`, `Ayuda`, `Título` | TEXT | `etiqueta`, `valor`, `ayuda`, `titulo` |
| `Texto de error` o `Error` (texto) | TEXT | `error?: string` |

Reglas:

- **Valores de variante**: en minúsculas, sin tildes, con guiones en lugar de espacios, igual que los tokens (`Éxito` → `'exito'`, `Sin marcar` → `'sin-marcar'`). El valor por defecto es el primero del panel de Figma.
- **Un booleano de Figma que solo muestra u oculta una parte de texto** no es una prop: la parte se pinta si su texto tiene valor. Si oculta algo que no es texto, es un booleano en camelCase (`Se puede cerrar` → `sePuedeCerrar`).
- **El texto principal** (Etiqueta de un botón, Texto de un aviso) puede ser `children` si así lo hace la base de React Aria. Dilo en el brief.

### La propiedad `Estado`

`Estado` **nunca** es una prop. Cada valor sale de otra parte:

| Figma | En código |
|---|---|
| Normal | Sin nada |
| Sobre | `[data-hovered]` de React Aria, en CSS |
| Foco | `[data-focus-visible]` de React Aria, en CSS |
| Pulsado (si existe) | `[data-pressed]` |
| Error | La prop `error`. Si la componente tiene texto de error, el estado de error se activa cuando ese texto tiene valor (y la base recibe `isInvalid`). Si no tiene texto, `error?: boolean`. |
| Desactivado | `desactivado?: boolean`, que pasa a `isDisabled` |

Las historias sí tienen un ejemplo de cada estado (ver [historias.md](historias.md)).

### Variantes que son estado de uso

Algunas variantes de Figma no son un diseño que se elige, sino algo que cambia quien usa la componente: `Marca` de la Casilla (marcada o no), abierto o cerrado en un Diálogo, el valor de un Deslizador. En código usan la API de estado de React Aria, controlada y no controlada, con sus nombres: `isSelected` / `defaultSelected` / `onChange`, `isOpen` / `defaultOpen` / `onOpenChange`, `value` / `defaultValue`. Así funcionan con teclado sin que nadie las controle. Dilo en el brief.

### Props de accesibilidad

Además de las de Figma, deja pasar a la base las que necesita el contrato: `aria-label`, `aria-labelledby`, `aria-describedby` y los callbacks (`onPress`, `onChange`). Con su nombre de React Aria, en inglés: son la API de la plataforma, no propiedades de Figma.

## La componente

El ejemplo completo y probado es `src/ui/Casilla/Casilla.tsx`. Un esquema:

```tsx
import { Checkbox, type CheckboxProps } from 'react-aria-components';
import './Casilla.css';

export interface CasillaProps extends Omit<CheckboxProps, 'children' | 'isDisabled' | 'isInvalid'> {
  /** Texto visible y nombre accesible. Figma: Etiqueta. */
  etiqueta: string;
  /** Figma: Estado=Error. */
  error?: boolean;
  /** Figma: Estado=Desactivado. */
  desactivado?: boolean;
}

/** Recoge un sí o un no… (la frase de la Cabecera de la ficha de Figma). */
export function Casilla({ etiqueta, error = false, desactivado = false, ...props }: CasillaProps) {
  return (
    <Checkbox {...props} className="casilla" isInvalid={error} isDisabled={desactivado}>
      <span className="casilla-caja" aria-hidden="true">{/* icono */}</span>
      <span className="casilla-etiqueta">{etiqueta}</span>
    </Checkbox>
  );
}
```

- Cada prop lleva un comentario JSDoc con su nombre en Figma. Sale en la tabla de props de la ficha.
- El comentario de la componente es la frase de la Cabecera de la ficha de Figma.
- Las partes que solo decoran llevan `aria-hidden="true"`. Un icono que da información lleva texto accesible.
- Nada de `div` con `onClick`: lo interactivo es siempre un componente de React Aria o un elemento nativo.
- No pongas a mano roles ni `aria-*` que React Aria ya pone. Si tienes que añadir alguno, explica en un comentario qué línea del contrato cubre.
- Usa las piezas de campo de React Aria cuando existan (`CheckboxField` + `CheckboxButton` + `FieldError`, `TextField` + `FieldError`): `FieldError` asocia el mensaje de error con `aria-describedby` sin que lo cablees tú.
- Pasa `validationBehavior="aria"` cuando el error venga de una prop: así React Aria pone `aria-invalid` en lugar de usar la validación nativa del navegador.
- Los iconos de Figma (`Icono/…`) se copian como SVG en línea, en su rejilla de 24 (`viewBox="0 0 24 24"`), con `stroke="currentColor"` para que se vean en alto contraste.

## Estilos

- Un archivo `.css` por componente, con clases en minúsculas y el nombre de la componente como prefijo: `.casilla`, `.casilla-caja`, `.casilla-etiqueta`. Las partes se llaman como las capas del maestro de Figma.
- **Solo tokens de rol**: `var(--color-…)`, `var(--space-…)`, `var(--radius-…)`, `var(--target-min)`, `var(--focus-…)`, y los textos con las seis variables de su estilo (`--texto-boton-familia`, `-tamano`, `-peso`, `-interlineado`, `-espaciado`, `-decoracion`). Nunca la paleta (`--tinta-900`) ni valores en crudo. Se permiten `0`, `100%`, `auto`, `1fr` y multiplicar un token (`calc(var(--space-2) * 2)`), como en `fundamentos.css`.
- Los estados van con los atributos de React Aria: `.casilla[data-hovered]`, `.casilla[data-focus-visible]`, `.casilla[data-invalid]`, `.casilla[data-disabled]`, `.casilla[data-selected]`.
- **Foco**, igual que Fundamentos → Foco y accesibilidad. Nunca `outline: none` sin otra señal de foco:

  ```css
  .casilla[data-focus-visible] .casilla-caja {
    outline: var(--focus-width) solid var(--color-focus);
    outline-offset: var(--focus-offset);
  }
  ```

- **Área de pulsación**: todo lo que se pulsa tiene `min-block-size: var(--target-min)` y `min-inline-size: var(--target-min)`. Si la parte visible es más pequeña (la caja de la casilla), el área pulsable la rodea.
- Nada de alturas fijas en elementos con texto (1.4.4, 1.4.12).
- `@media (prefers-reduced-motion: reduce)` anula cualquier transición o animación.
- `@media (forced-colors: active)`: los bordes y el foco se ven en modo de alto contraste. Usa `border` en lugar de solo `background` para separar el control del fondo.
