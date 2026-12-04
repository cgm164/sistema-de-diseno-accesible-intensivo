import { ambitos, grupoDeMedida, px, rem, usoCss, variable, type Variable } from '../datos';
import { Bloque, Copiar } from './comunes';

const unidad = (v: Variable) =>
  v.nombre.startsWith('space/') || v.nombre.startsWith('font-size/') ? rem(px(v)) : `${px(v)} px`;

/** Tabla de cualquier grupo de Medidas. */
export function TablaDeMedidas({ prefijo }: { prefijo: string }) {
  return (
    <Bloque>
      <table className="fd-tabla">
        <thead>
          <tr>
            <th>Variable en Figma</th>
            <th>Valor</th>
            <th>En código</th>
            <th>Variable CSS</th>
            <th>Dónde se usa</th>
            <th>Descripción</th>
          </tr>
        </thead>
        <tbody>
          {grupoDeMedida(prefijo).map((v) => (
            <tr key={v.nombre}>
              <td>{v.nombre}</td>
              <td>{px(v)} px</td>
              <td>{unidad(v)}</td>
              <td>
                <Copiar texto={usoCss(v)} />
              </td>
              <td>
                {v.ambitos.length ? (
                  v.ambitos.map((a) => (
                    <div key={a}>
                      {ambitos[a].figma}
                      <div className="fd-pequeno">{ambitos[a].css}</div>
                    </div>
                  ))
                ) : (
                  <span className="fd-pequeno">Sin ámbito en Figma</span>
                )}
              </td>
              <td>{v.descripcion && !/^[\d.]+rem$/.test(v.descripcion) ? v.descripcion : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Bloque>
  );
}

/** Escala de espacio con barras a escala real. */
export function EscalaDeEspacio() {
  const escala = grupoDeMedida('space/').sort((a, b) => px(a) - px(b));
  return (
    <Bloque>
      <div className="fd-escala">
        {escala.map((v) => (
          <div key={v.nombre} className="fd-escala__fila">
            <span className="fd-nombre">{v.nombre}</span>
            <span className="fd-pequeno">
              {px(v)} px · {rem(px(v))}
            </span>
            <div className="fd-barra" style={{ width: usoCss(v) }} />
          </div>
        ))}
      </div>
    </Bloque>
  );
}

/** Ejemplos de cómo se reparte el espacio. */
export function EjemplosDeEspacio() {
  const s = (n: number) => usoCss(variable(`space/${n}`));
  return (
    <Bloque>
      <div className="fd-rejilla fd-rejilla--ancha">
        <div className="fd-tarjeta">
          <p className="fd-nombre">Control</p>
          <div className="fd-fila">
            <span className="fd-demo-control" style={{ padding: `${s(2)} ${s(3)}` }}>
              Comprar
            </span>
          </div>
          <p className="fd-pequeno">Relleno space/2 vertical y space/3 horizontal; icono y texto separados space/2.</p>
        </div>
        <div className="fd-tarjeta" style={{ gap: s(1) }}>
          <p className="fd-nombre">Bloque de texto</p>
          <p className="fd-pequeno">Autoría</p>
          <p className="fd-pequeno">Técnica</p>
          <p className="fd-pequeno">Entre líneas relacionadas: space/1 o space/2.</p>
        </div>
        <div className="fd-tarjeta" style={{ padding: s(4), gap: s(3) }}>
          <p className="fd-nombre">Tarjeta</p>
          <p className="fd-pequeno">Relleno space/4 y separación interna space/3. Entre secciones de página: space/6 o más.</p>
        </div>
      </div>
    </Bloque>
  );
}

/** Radios de esquina. */
export function Radios() {
  return (
    <Bloque>
      <div className="fd-rejilla fd-rejilla--ancha">
        {grupoDeMedida('radius/').map((v) => (
          <div key={v.nombre} className="fd-tarjeta">
            <div className="fd-fila">
              <div className="fd-forma" style={{ borderRadius: usoCss(v) }} />
              <div>
                <p className="fd-nombre">{v.nombre}</p>
                <p className="fd-pequeno">{px(v)} px</p>
                <p>{v.descripcion}</p>
              </div>
            </div>
            <Copiar texto={usoCss(v)} />
          </div>
        ))}
      </div>
    </Bloque>
  );
}

/** Demostración del anillo de foco y del área mínima de pulsación. */
export function DemoFoco() {
  const ancho = variable('focus/width');
  const separacion = variable('focus/offset');
  return (
    <Bloque>
      <div className="fd-rejilla fd-rejilla--ancha">
        <div className="fd-tarjeta">
          <p className="fd-nombre">Así se ve el foco</p>
          <div className="fd-fila">
            <span className="fd-demo-control fd-demo-control--siempre">Comprar</span>
          </div>
          <p className="fd-pequeno">
            {ancho.nombre} ({px(ancho)} px) en color/focus, separado {separacion.nombre} ({px(separacion)} px).
          </p>
        </div>
        <div className="fd-tarjeta">
          <p className="fd-nombre">Pruébalo con el teclado</p>
          <div className="fd-fila">
            <button type="button" className="fd-demo-control">
              Uno
            </button>
            <button type="button" className="fd-demo-control">
              Dos
            </button>
          </div>
          <p className="fd-pequeno">Pulsa Tab para moverte. El anillo solo aparece al navegar con teclado (:focus-visible).</p>
        </div>
      </div>
    </Bloque>
  );
}

export function DemoObjetivo() {
  const objetivo = variable('target/min');
  return (
    <Bloque>
      <div className="fd-tarjeta">
        <div className="fd-fila">
          <div className="fd-objetivo" aria-hidden>
            <div className="fd-objetivo__icono" />
          </div>
          <div>
            <p className="fd-nombre">
              {objetivo.nombre} · {px(objetivo)} × {px(objetivo)} px
            </p>
            <p className="fd-pequeno">
              La línea discontinua marca el área de pulsación; el cuadrado interior es un icono de space/4 ({px(variable('space/4'))} px).
            </p>
          </div>
        </div>
        <Copiar texto={usoCss(objetivo)} />
      </div>
    </Bloque>
  );
}
