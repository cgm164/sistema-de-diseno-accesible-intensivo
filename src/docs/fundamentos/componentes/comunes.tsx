import { useState, type ReactNode } from 'react';
import { Unstyled } from '@storybook/addon-docs/blocks';
import './fundamentos.css';

/** Contenedor de cada bloque: aísla los estilos de Storybook y aplica los nuestros. */
export function Bloque({ children }: { children: ReactNode }) {
  return (
    <Unstyled>
      <div className="fd">{children}</div>
    </Unstyled>
  );
}

/** Muestra un texto y lo copia al portapapeles al pulsarlo. */
export function Copiar({ texto }: { texto: string }) {
  const [estado, setEstado] = useState<'normal' | 'copiado' | 'error'>('normal');
  return (
    <button
      type="button"
      className="fd-copiar"
      title="Copiar"
      onClick={async () => {
        const ok = await copiarAlPortapapeles(texto);
        setEstado(ok ? 'copiado' : 'error');
        setTimeout(() => setEstado('normal'), 1500);
      }}
    >
      {estado === 'copiado' ? 'Copiado ✓' : estado === 'error' ? 'No se pudo copiar' : texto}
    </button>
  );
}

/** Usa la API del portapapeles y, si el navegador no da permiso, el método clásico. */
async function copiarAlPortapapeles(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = texto;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

export function Insignia({ cumple, children }: { cumple?: boolean; children: ReactNode }) {
  const tipo = cumple === undefined ? 'neutra' : cumple ? 'si' : 'no';
  return <span className={`fd-insignia fd-insignia--${tipo}`}>{children}</span>;
}
