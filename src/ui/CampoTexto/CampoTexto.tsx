import { FieldError, Input, Label, Text, TextField, type TextFieldProps } from 'react-aria-components';
import './CampoTexto.css';

export interface CampoTextoProps
  extends Omit<
    TextFieldProps,
    'children' | 'className' | 'style' | 'isDisabled' | 'isInvalid' | 'validate' | 'validationBehavior'
  > {
  /** Texto visible encima del campo y nombre accesible. En Figma: Etiqueta. */
  etiqueta: string;
  /**
   * Instrucción que ayuda a rellenarlo. Es la descripción accesible del campo (aria-describedby).
   * Si no tiene texto, no se pinta. En Figma: Ayuda y Con ayuda.
   */
  ayuda?: string;
  /**
   * Explica qué está mal y cómo arreglarlo. Si tiene texto, el campo está en estado de error
   * (aria-invalid) y el texto se suma a su descripción accesible. En Figma: Error y Estado=Error.
   */
  error?: string;
  /** En Figma: Estado=Desactivado. */
  desactivado?: boolean;
}

/**
 * Recoge un dato corto que quien compra escribe, como su correo o su código postal.
 *
 * El texto (Valor en Figma) es estado de uso: `defaultValue` o `value` con `onChange`.
 * `isRequired` marca el campo como obligatorio (aria-required). Los opcionales dicen «(opcional)» en la etiqueta.
 */
export function CampoTexto({ etiqueta, ayuda, error, desactivado = false, ...props }: CampoTextoProps) {
  return (
    <TextField
      {...props}
      className="campo-texto"
      isDisabled={desactivado}
      isInvalid={Boolean(error)}
      // aria: marca el error con aria-invalid en lugar de con la validación nativa del navegador.
      validationBehavior="aria"
    >
      <Label className="campo-texto-etiqueta">{etiqueta}</Label>
      <Input className="campo-texto-campo" />
      {ayuda ? (
        <Text slot="description" className="campo-texto-ayuda">
          {ayuda}
        </Text>
      ) : null}
      <FieldError className="campo-texto-error">
        <IconoAlerta />
        {error}
      </FieldError>
    </TextField>
  );
}

/* Icono/Alerta de Figma, en su rejilla de 24. Decorativo: el error lo dice el texto. */
function IconoAlerta() {
  return (
    <svg
      className="campo-texto-icono"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3C7.03 3 3 7.03 3 12C3 16.97 7.03 21 12 21C16.97 21 21 16.97 21 12C21 7.03 16.97 3 12 3Z" />
      <path d="M12 7.5V13" />
      <path d="M12 16.5V16.6" />
    </svg>
  );
}
