import { expect, fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { CampoTexto } from './CampoTexto';

const meta = preview.meta({
  component: CampoTexto,
  args: {
    etiqueta: 'Correo electrónico',
    ayuda: 'Te enviamos aquí el recibo',
    defaultValue: 'ana@correo.es',
    type: 'email',
    autoComplete: 'email',
    onChange: fn(),
  },
});

// ---------- Estado ----------

export const Normal = meta.story({});

export const Sobre = meta.story({
  play: async ({ canvas, userEvent }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await userEvent.hover(campo);
    await expect(campo).toHaveAttribute('data-hovered');
  },
});

export const Foco = meta.story({
  play: async ({ canvas, userEvent }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await userEvent.tab();
    await expect(campo).toHaveFocus();
    await expect(campo).toHaveAttribute('data-focus-visible');
  },
});

export const ErrorState = meta.story({
  name: 'Error',
  args: { defaultValue: 'ana.correo.es', error: 'Escribe un correo con @, por ejemplo ana@correo.es' },
  play: async ({ canvas }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).toBeInvalid();
    await expect(canvas.getByText('Escribe un correo con @, por ejemplo ana@correo.es')).toBeVisible();
  },
});

export const Desactivado = meta.story({
  args: { desactivado: true },
  play: async ({ canvas, userEvent, args }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).toBeDisabled();
    // Desactivado sale del orden de tabulación.
    await userEvent.tab();
    await expect(campo).not.toHaveFocus();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
});

// ---------- Partes opcionales y uso ----------

export const SinAyuda = meta.story({
  name: 'Sin ayuda',
  args: { ayuda: undefined },
  play: async ({ canvas }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).not.toHaveAttribute('aria-describedby');
  },
});

export const Obligatorio = meta.story({
  args: { isRequired: true, defaultValue: '' },
  play: async ({ canvas }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });
    await expect(campo).toBeRequired();
    await expect(campo).toHaveAttribute('aria-required', 'true');
  },
});

// ---------- Contrato de accesibilidad ----------

export const Teclado = meta.story({
  args: { defaultValue: '' },
  play: async ({ canvas, userEvent, args, step }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });

    await step('Tab: lleva el foco al campo y el anillo de foco se ve', async () => {
      await userEvent.tab();
      await expect(campo).toHaveFocus();
      await expect(campo).toHaveAttribute('data-focus-visible');
    });

    await step('Escribir: cambia el valor', async () => {
      await userEvent.keyboard('ana@correo.es');
      await expect(campo).toHaveValue('ana@correo.es');
      await expect(args.onChange).toHaveBeenLastCalledWith('ana@correo.es');
    });

    await step('Mayús + Tab: el foco sale del campo (no hay trampa de teclado)', async () => {
      await userEvent.tab({ shift: true });
      await expect(campo).not.toHaveFocus();
    });
  },
});

export const ARIA = meta.story({
  args: {
    defaultValue: 'ana.correo.es',
    isRequired: true,
    error: 'Escribe un correo con @, por ejemplo ana@correo.es',
  },
  play: async ({ canvas, step }) => {
    const campo = canvas.getByRole('textbox', { name: 'Correo electrónico' });

    await step('Función: input nativo con el propósito de la entrada', async () => {
      await expect(campo.tagName).toBe('INPUT');
      await expect(campo).toHaveAttribute('type', 'email');
      await expect(campo).toHaveAttribute('autocomplete', 'email');
    });

    await step('Nombre accesible: la etiqueta visible', async () => {
      await expect(campo).toHaveAccessibleName('Correo electrónico');
    });

    await step('Valor', async () => {
      await expect(campo).toHaveValue('ana.correo.es');
    });

    await step('Obligatorio: aria-required', async () => {
      await expect(campo).toHaveAttribute('aria-required', 'true');
    });

    await step('Error: aria-invalid, y la ayuda y el error como descripción', async () => {
      await expect(campo).toHaveAttribute('aria-invalid', 'true');
      await expect(campo).toHaveAccessibleDescription(
        'Te enviamos aquí el recibo Escribe un correo con @, por ejemplo ana@correo.es',
      );
    });

    await step('Área de pulsación de al menos target/min', async () => {
      const minimo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--target-min'));
      const { width, height } = campo.getBoundingClientRect();
      await expect(width).toBeGreaterThanOrEqual(minimo);
      await expect(height).toBeGreaterThanOrEqual(minimo);
    });
  },
});
