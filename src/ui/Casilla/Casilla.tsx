import { CheckboxButton, CheckboxField, FieldError, type CheckboxFieldProps } from 'react-aria-components';
import './Casilla.css';

export interface CasillaProps
  extends Omit<
    CheckboxFieldProps,
    'children' | 'className' | 'style' | 'isDisabled' | 'isInvalid' | 'validate' | 'validationBehavior'
  > {
  /** Texto visible y nombre accesible. Pulsarla también marca la casilla. En Figma: Etiqueta. */
  etiqueta: string;
  /**
   * Explica qué falta. Si tiene texto, la casilla está en estado de error (aria-invalid) y el texto
   * es su descripción accesible. En Figma: Texto de error y Estado=Error.
   */
  error?: string;
  /** En Figma: Estado=Desactivada. */
  desactivada?: boolean;
}

/**
 * Activa o desactiva una opción que no depende de otras, como «Es para regalo».
 *
 * La marca (Marca en Figma) es estado de uso: `defaultSelected` o `isSelected` con `onChange`.
 * `isIndeterminate` solo se usa en una casilla madre que controla un grupo de casillas.
 */
export function Casilla({ etiqueta, error, desactivada = false, ...props }: CasillaProps) {
  return (
    <CheckboxField
      {...props}
      className="casilla"
      isDisabled={desactivada}
      isInvalid={Boolean(error)}
      // aria: marca el error con aria-invalid en lugar de con la validación nativa del navegador.
      validationBehavior="aria"
    >
      <CheckboxButton className="casilla-fila">
        {({ isSelected, isIndeterminate }) => (
          <>
            <span className="casilla-caja" aria-hidden="true">
              {isIndeterminate ? <IconoMenos /> : isSelected ? <IconoCorrecto /> : null}
            </span>
            <span className="casilla-etiqueta">{etiqueta}</span>
          </>
        )}
      </CheckboxButton>
      <FieldError className="casilla-error">{error}</FieldError>
    </CheckboxField>
  );
}

/* Iconos de Figma (Icono/Correcto e Icono/Menos), dibujados en su rejilla de 24. */
function IconoCorrecto() {
  return (
    <svg className="casilla-marca" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5 9.5 17 19 7.5" />
    </svg>
  );
}

function IconoMenos() {
  return (
    <svg className="casilla-marca" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 12h12" />
    </svg>
  );
}
