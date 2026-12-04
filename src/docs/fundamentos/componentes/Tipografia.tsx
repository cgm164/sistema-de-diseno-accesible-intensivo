import {
  cssDeEstilo,
  estilosDeTexto,
  grupoDeMedida,
  propiedadesDeTexto,
  px,
  rem,
  tamanoDeEstilo,
  tokenDeTexto,
  usoCss,
  type EstiloDeTexto,
} from '../datos';
import { Bloque, Copiar, Insignia } from './comunes';

const textoDeMuestra = (e: EstiloDeTexto) =>
  e.nombre === 'Portada' ? 'Arte Norte' : 'Obras únicas de artistas del norte';

/** Muestras de los 7 estilos de texto de Figma. */
export function Estilos() {
  return (
    <Bloque>
      {estilosDeTexto.map((e) => {
        const tamano = tamanoDeEstilo(e);
        return (
          <div key={e.nombre} className="fd-estilo">
            <div>
              <p className="fd-nombre">{e.nombre}</p>
              <p className="fd-pequeno">
                {e.familia} {e.estilo} · {e.tamano} px · interlineado {e.interlineado}
                {e.espaciado !== '0%' && ` · espaciado ${e.espaciado}`}
                {e.decoracion === 'UNDERLINE' && ' · subrayado'}
              </p>
              <p className="fd-pequeno">{e.uso}</p>
              {tamano.variable && (
                <p className="fd-pequeno">
                  Tamaño: {tamano.variable.nombre}{' '}
                  {!tamano.enlazadaEnFigma && <Insignia>no enlazada en Figma</Insignia>}
                </p>
              )}
            </div>
            <p className="fd-estilo__muestra" style={cssDeEstilo(e)}>
              {textoDeMuestra(e)}
            </p>
          </div>
        );
      })}
    </Bloque>
  );
}

/** Especificación completa de cada estilo. */
export function TablaDeEstilos() {
  return (
    <Bloque>
      <table className="fd-tabla">
        <thead>
          <tr>
            <th>Estilo en Figma</th>
            <th>Fuente</th>
            <th>Peso</th>
            <th>Tamaño</th>
            <th>Interlineado</th>
            <th>Espaciado</th>
            <th>Decoración</th>
          </tr>
        </thead>
        <tbody>
          {estilosDeTexto.map((e) => {
            const t = tamanoDeEstilo(e).variable;
            return (
              <tr key={e.nombre}>
                <td>
                  <strong>{e.nombre}</strong>
                </td>
                <td>
                  {e.familia} {e.estilo}
                </td>
                <td>{e.peso}</td>
                <td>
                  {e.tamano} px · {rem(e.tamano)}
                  {t && <div className="fd-pequeno">{t.nombre}</div>}
                </td>
                <td>{e.interlineado}</td>
                <td>{e.espaciado}</td>
                <td>{e.decoracion === 'UNDERLINE' ? 'Subrayado' : '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Bloque>
  );
}

/** Tokens CSS de un estilo, listos para copiar. */
export function TokensDeEstilos() {
  return (
    <Bloque>
      <div className="fd-rejilla fd-rejilla--ancha">
        {estilosDeTexto.map((e) => (
          <div key={e.nombre} className="fd-tarjeta">
            <p className="fd-nombre">{e.nombre}</p>
            <dl className="fd-dato">
              {propiedadesDeTexto.map((p) => (
                <div key={p.sufijo} style={{ display: 'contents' }}>
                  <dt>{p.css}</dt>
                  <dd>
                    <Copiar texto={`var(${tokenDeTexto(e, p.sufijo)})`} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </Bloque>
  );
}

/** Escala de tamaños font-size/*. */
export function EscalaDeTamanos() {
  const tamanos = grupoDeMedida('font-size/').sort((a, b) => px(a) - px(b));
  return (
    <Bloque>
      <table className="fd-tabla">
        <thead>
          <tr>
            <th>Variable en Figma</th>
            <th>Valor</th>
            <th>Variable CSS</th>
            <th>Estilos que la usan</th>
          </tr>
        </thead>
        <tbody>
          {tamanos.map((v) => (
            <tr key={v.nombre}>
              <td>{v.nombre}</td>
              <td>
                {px(v)} px · {rem(px(v))}
              </td>
              <td>
                <Copiar texto={usoCss(v)} />
              </td>
              <td>
                {estilosDeTexto
                  .filter((e) => tamanoDeEstilo(e).variable?.nombre === v.nombre)
                  .map((e) => e.nombre)
                  .join(', ')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Bloque>
  );
}
