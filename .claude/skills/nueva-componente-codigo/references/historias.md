# Las historias

Antes de escribir, ejecuta `npx storybook skills write-stories` y sigue su salida: manda sobre esta referencia en la sintaxis (CSF Factories, imports, `play`). Aquí está lo propio del sistema: **qué** historias hay y **cómo se prueba el contrato de accesibilidad**.

## Qué historias hay

En este orden en el archivo:

1. **Una por cada valor de variante** de Figma, con el resto por defecto: `Principal`, `Secundario`.
2. **Una por cada valor de `Estado`** que no sea Normal:
   - `Sobre`: `play` con `userEvent.hover(...)`.
   - `Foco`: `play` con `userEvent.tab()` y la comprobación de que el foco está ahí.
   - `ErrorState` con `name: 'Error'` (nunca exportes `Error`, es un global).
   - `Desactivado` o `Desactivada`, concordando con el nombre de la componente.
3. **Una por cada booleano o parte opcional** que cambie lo que se ve: `ConAyuda`, `ConIcono`.
4. **`Teclado`**: recorre la tabla de teclado del contrato.
5. **`ARIA`**: comprueba la tabla de roles, estados y propiedades del contrato, el nombre accesible y el área de pulsación.

Los textos de los `args` son contenido real de la tienda de arte, los mismos que los valores por defecto del maestro de Figma («Pagar», «Correo electrónico», precios en euros). Los callbacks van con `fn()`.

axe se pasa solo en todas las historias (`a11y.test: 'error'` en `preview.tsx`). No lo desactives en ninguna.

## Teclado

Una prueba con un `step` por fila de la tabla de teclado, con el nombre de la tecla y lo que hace. Cada paso pulsa la tecla y comprueba el **resultado visible o accesible**, no el detalle interno.

```tsx
export const Teclado = meta.story({
  play: async ({ canvas, userEvent, args, step }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Acepto las condiciones de venta' });

    await step('Tab: el foco entra en la casilla y se ve', async () => {
      await userEvent.tab();
      await expect(casilla).toHaveFocus();
      await expect(casilla.closest('label')).toHaveAttribute('data-focus-visible');
    });

    await step('Espacio: marca la casilla', async () => {
      await userEvent.keyboard(' ');
      await expect(casilla).toBeChecked();
      await expect(args.onChange).toHaveBeenCalledWith(true);
    });

    await step('Espacio otra vez: la desmarca', async () => {
      await userEvent.keyboard(' ');
      await expect(casilla).not.toBeChecked();
    });

    await step('Mayús + Tab: el foco sale hacia atrás', async () => {
      await userEvent.tab({ shift: true });
      await expect(casilla).not.toHaveFocus();
    });
  },
});
```

Reglas:

- **Empieza siempre con `userEvent.tab()`**, nunca con `element.focus()`: así se prueba también que la componente está en el orden de tabulación.
- Teclas: `userEvent.keyboard('{Enter}')`, `' '` (Espacio), `'{Escape}'`, `'{ArrowRight}'`, `'{Home}'`, `'{End}'`, `'{PageUp}'`, `'{PageDown}'`; Mayús + Tab con `userEvent.tab({ shift: true })`.
- Cada tecla del contrato tiene su `step`, también las opcionales del APG que se aceptaron en el brief.
- **Foco**: en los diálogos, comprueba dónde cae al abrir, que Tab y Mayús + Tab no salen del diálogo, y que al cerrar con Esc el foco vuelve al botón que lo abrió.
- **Desactivado**: comprueba `toBeDisabled()` (o `aria-disabled`) y que, según el contrato, Tab se lo salta o no. No hagas clic en él.
- Lo que React Aria pinta en un portal (Modal, Popover) no está en `canvas`: búscalo con `screen` de `storybook/test`.
- Estados mixtos: `toBePartiallyChecked()`. Errores: `toBeInvalid()` o `toHaveAttribute('aria-invalid', 'true')`.
- Si una variante solo tiene sentido dentro de un conjunto (Indeterminada en una casilla madre), añade una historia con ese conjunto y prueba el teclado en él.
- El foco visible (`data-focus-visible`) solo aparece si la ventana tiene el foco. Si lo compruebas a mano, hazlo con agent-browser (`npx agent-browser open "http://localhost:6006/iframe.html?id=<historia>"`, luego `npx agent-browser press Tab` y `npx agent-browser screenshot`): en el gestor de Storybook la historia Foco puede verse sin anillo aunque la prueba pase.

## ARIA

Una historia que pinta la componente en el estado más completo (o una prueba por estado si cambian atributos) y comprueba:

```tsx
export const ARIA = meta.story({
  args: { error: true },
  play: async ({ canvas, step }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Acepto las condiciones de venta' });

    await step('Nombre accesible: el texto de la etiqueta', async () => {
      await expect(casilla).toHaveAccessibleName('Acepto las condiciones de venta');
    });

    await step('Error: aria-invalid', async () => {
      await expect(casilla).toHaveAttribute('aria-invalid', 'true');
    });

    await step('Área de pulsación de al menos --target-min', async () => {
      const minimo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--target-min'));
      const { width, height } = casilla.closest('label')!.getBoundingClientRect();
      await expect(width).toBeGreaterThanOrEqual(minimo);
      await expect(height).toBeGreaterThanOrEqual(minimo);
    });
  },
});
```

- Busca siempre **por rol y nombre** (`getByRole('button', { name: 'Pagar' })`). Si no lo encuentras así, la componente está mal, no la consulta.
- Una aserción por fila de la tabla de roles del contrato: `toHaveAttribute`, `toBeChecked`, `toBeDisabled`, `toHaveAccessibleName`, `toHaveAccessibleDescription` (ayuda y error), `toHaveAttribute('aria-valuetext', …)`.
- `toHaveAccessibleDescription` comprueba que la ayuda y el mensaje de error están asociados al control (3.3.1, 3.3.2).

## Ejecutar

```sh
npx storybook tools test run src/ui/<NombreCodigo>
```

Todo en verde. Si una prueba falla, arregla la componente. Solo cambia la prueba si estaba mal escrita respecto al contrato, y dilo en el resumen.
