import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Casilla } from './Casilla';

const meta = preview.meta({
  component: Casilla,
  args: {
    etiqueta: 'Es para regalo',
    onChange: fn(),
  },
});

// ---------- Marca ----------

export const SinMarcar = meta.story({
  name: 'Sin marcar',
});

export const Marcada = meta.story({
  args: { defaultSelected: true },
});

export const Indeterminada = meta.story({
  args: { isIndeterminate: true },
  play: async ({ canvas }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Es para regalo' });
    // aria-checked="mixed": el input nativo expone indeterminate.
    await expect(casilla).toBePartiallyChecked();
  },
});

// ---------- Estado ----------

export const Foco = meta.story({
  play: async ({ canvas, userEvent }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Es para regalo' });
    await userEvent.tab();
    await expect(casilla).toHaveFocus();
    await expect(casilla.closest('label')).toHaveAttribute('data-focus-visible');
  },
});

export const Desactivada = meta.story({
  args: { desactivada: true },
  play: async ({ canvas, userEvent, args }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Es para regalo' });
    await expect(casilla).toBeDisabled();
    // Desactivada sale del orden de tabulación.
    await userEvent.tab();
    await expect(casilla).not.toHaveFocus();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
});

export const ErrorState = meta.story({
  name: 'Error',
  args: { error: 'Marca la casilla para continuar' },
  play: async ({ canvas }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Es para regalo' });
    await expect(casilla).toBeInvalid();
    await expect(canvas.getByText('Marca la casilla para continuar')).toBeVisible();
  },
});

// ---------- Contrato de accesibilidad ----------

export const Teclado = meta.story({
  play: async ({ canvas, userEvent, args, step }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Es para regalo' });

    await step('Tab: lleva el foco a la casilla y el anillo de foco se ve', async () => {
      await userEvent.tab();
      await expect(casilla).toHaveFocus();
      await expect(casilla.closest('label')).toHaveAttribute('data-focus-visible');
    });

    await step('Espacio: la marca', async () => {
      await userEvent.keyboard(' ');
      await expect(casilla).toBeChecked();
      await expect(args.onChange).toHaveBeenLastCalledWith(true);
    });

    await step('Espacio otra vez: la desmarca', async () => {
      await userEvent.keyboard(' ');
      await expect(casilla).not.toBeChecked();
      await expect(args.onChange).toHaveBeenLastCalledWith(false);
    });

    await step('Mayús + Tab: el foco sale de la casilla (no hay trampa de teclado)', async () => {
      await userEvent.tab({ shift: true });
      await expect(casilla).not.toHaveFocus();
    });
  },
});

export const ARIA = meta.story({
  args: { defaultSelected: true, error: 'Marca la casilla para continuar' },
  play: async ({ canvas, step }) => {
    const casilla = canvas.getByRole('checkbox', { name: 'Es para regalo' });

    await step('Función: checkbox nativo', async () => {
      await expect(casilla).toHaveAttribute('type', 'checkbox');
    });

    await step('Nombre accesible: la etiqueta visible', async () => {
      await expect(casilla).toHaveAccessibleName('Es para regalo');
    });

    await step('Marcada: checked', async () => {
      await expect(casilla).toBeChecked();
    });

    await step('Error: aria-invalid y el texto de error como descripción', async () => {
      await expect(casilla).toHaveAttribute('aria-invalid', 'true');
      await expect(casilla).toHaveAccessibleDescription('Marca la casilla para continuar');
    });

    await step('Área de pulsación de al menos target/min', async () => {
      const minimo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--target-min'));
      const { width, height } = casilla.closest('label')!.getBoundingClientRect();
      await expect(width).toBeGreaterThanOrEqual(minimo);
      await expect(height).toBeGreaterThanOrEqual(minimo);
    });
  },
});

// ---------- Uso: casilla madre de un grupo ----------

const opciones = ['Papel de regalo', 'Tarjeta con mensaje'];

/** El único uso de Indeterminada: una casilla madre que marca o desmarca todo su grupo. */
function OpcionesDeRegalo() {
  const [marcadas, setMarcadas] = useState<string[]>(['Papel de regalo']);
  const todas = marcadas.length === opciones.length;
  return (
    <div
      role="group"
      aria-labelledby="opciones-de-regalo"
      style={{ display: 'flex', flexDirection: 'column', fontFamily: 'var(--texto-cuerpo-familia)' }}
    >
      <p id="opciones-de-regalo" style={{ margin: 0, fontWeight: 'var(--texto-boton-peso)' }}>
        Opciones de regalo
      </p>
      <Casilla
        etiqueta="Todas las opciones"
        isSelected={todas}
        isIndeterminate={marcadas.length > 0 && !todas}
        aria-controls={opciones.map((_, i) => `opcion-de-regalo-${i}`).join(' ')}
        onChange={(marcada) => setMarcadas(marcada ? opciones : [])}
      />
      <div style={{ display: 'flex', flexDirection: 'column', paddingInlineStart: 'var(--space-5)' }}>
        {opciones.map((opcion, i) => (
          <Casilla
            key={opcion}
            id={`opcion-de-regalo-${i}`}
            etiqueta={opcion}
            isSelected={marcadas.includes(opcion)}
            onChange={(marcada) =>
              setMarcadas((actuales) => (marcada ? [...actuales, opcion] : actuales.filter((o) => o !== opcion)))
            }
          />
        ))}
      </div>
    </div>
  );
}

export const CasillaMadre = meta.story({
  name: 'Casilla madre de un grupo',
  render: () => <OpcionesDeRegalo />,
  play: async ({ canvas, userEvent, step }) => {
    const madre = canvas.getByRole('checkbox', { name: 'Todas las opciones' });
    const papel = canvas.getByRole('checkbox', { name: 'Papel de regalo' });
    const tarjeta = canvas.getByRole('checkbox', { name: 'Tarjeta con mensaje' });

    await step('Grupo con nombre', async () => {
      await expect(canvas.getByRole('group', { name: 'Opciones de regalo' })).toBeInTheDocument();
    });

    await step('Con unas opciones marcadas, la madre está a medias (aria-checked="mixed")', async () => {
      await expect(madre).toBePartiallyChecked();
      await expect(madre).toHaveAttribute('aria-controls', 'opcion-de-regalo-0 opcion-de-regalo-1');
    });

    await step('Tab y Espacio en la madre: marca todas', async () => {
      await userEvent.tab();
      await expect(madre).toHaveFocus();
      await userEvent.keyboard(' ');
      await expect(madre).toBeChecked();
      await expect(papel).toBeChecked();
      await expect(tarjeta).toBeChecked();
    });

    await step('Espacio otra vez: las desmarca todas', async () => {
      await userEvent.keyboard(' ');
      await expect(madre).not.toBeChecked();
      await expect(papel).not.toBeChecked();
      await expect(tarjeta).not.toBeChecked();
    });

    await step('Tab hasta una opción y Espacio: la madre vuelve a estar a medias', async () => {
      await userEvent.tab();
      await expect(papel).toHaveFocus();
      await userEvent.keyboard(' ');
      await expect(madre).toBePartiallyChecked();
    });
  },
});
