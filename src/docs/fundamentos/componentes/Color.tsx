import {
  ambitos,
  cadena,
  contraste,
  formatoRatio,
  fondosDe,
  gruposDeRoles,
  hex,
  paleta,
  rgb,
  roles,
  rolesQueUsan,
  rolesSobre,
  usoCss,
  variable,
  veredictos,
  esDeTexto,
  type Variable,
} from '../datos';
import { Bloque, Copiar, Insignia } from './comunes';

const fondo = (v: Variable) => ({ background: usoCss(v) });

// ---------- Paleta ----------
export function Paleta() {
  return (
    <Bloque>
      <div className="fd-rejilla">
        {paleta.map((c) => {
          const usos = rolesQueUsan(c);
          return (
            <div key={c.nombre} className="fd-tarjeta">
              <div className="fd-muestra" style={fondo(c)} />
              <p className="fd-nombre">{c.nombre}</p>
              <dl className="fd-dato">
                <dt>Hex</dt>
                <dd>{hex(c)}</dd>
                <dt>RGB</dt>
                <dd>{rgb(c).join(', ')}</dd>
                <dt>Variable</dt>
                <dd>
                  <span className="fd-codigo">{c.css}</span>
                </dd>
                <dt>Roles</dt>
                <dd>
                  {usos.length ? (
                    usos.map((r) => r.nombre).join(', ')
                  ) : (
                    <Insignia cumple={false}>Sin uso: ningún rol lo usa</Insignia>
                  )}
                </dd>
              </dl>
            </div>
          );
        })}
      </div>
    </Bloque>
  );
}

// ---------- Contraste de un rol ----------
function Contraste({ rol }: { rol: Variable }) {
  const fondos = fondosDe(rol);
  if (!fondos.length) {
    const encima = rolesSobre(rol);
    return encima.length ? (
      <p className="fd-pequeno">Debajo de: {encima.map((r) => r.nombre).join(', ')}</p>
    ) : null;
  }
  return (
    <div className="fd-contraste">
      {fondos.map((f) => {
        const ratio = contraste(rol, f);
        return (
          <div key={f.nombre} className="fd-par">
            <span
              className="fd-par__muestra"
              style={
                esDeTexto(rol)
                  ? { ...fondo(f), color: usoCss(rol) }
                  : { ...fondo(f), outline: `var(--focus-width) solid ${usoCss(rol)}` }
              }
            >
              Aa
            </span>
            <span className="fd-pequeno">
              {formatoRatio(ratio)} sobre {f.nombre}
            </span>
            {veredictos(rol, ratio).map((v) => (
              <Insignia key={v.etiqueta} cumple={v.cumple}>
                {v.cumple ? '✓' : '✗'} {v.etiqueta}
              </Insignia>
            ))}
          </div>
        );
      })}
    </div>
  );
}

// ---------- Roles ----------
function TarjetaRol({ rol }: { rol: Variable }) {
  const c = cadena(rol);
  return (
    <div className="fd-tarjeta">
      <div className="fd-muestra" style={fondo(rol)} />
      <p className="fd-nombre">{rol.nombre}</p>
      <Copiar texto={usoCss(rol)} />
      <div className="fd-cadena fd-pequeno">
        {c.map((v, i) => (
          <span key={v.nombre}>
            {i > 0 && '→ '}
            {v.nombre}
          </span>
        ))}
        <span>→ {hex(rol)}</span>
      </div>
      <p>{rol.descripcion}</p>
      <dl className="fd-dato">
        <dt>En Figma</dt>
        <dd>{rol.ambitos.map((a) => ambitos[a].figma).join(', ')}</dd>
        <dt>En CSS</dt>
        <dd>
          <span className="fd-codigo">{[...new Set(rol.ambitos.map((a) => ambitos[a].css))].join(', ')}</span>
        </dd>
      </dl>
      <Contraste rol={rol} />
    </div>
  );
}

export function Roles({ grupo }: { grupo?: string }) {
  const grupos = grupo ? gruposDeRoles.filter((g) => g.nombre === grupo) : gruposDeRoles;
  return (
    <Bloque>
      {grupos.map((g) => (
        <section key={g.nombre} className="fd-grupo">
          {!grupo && <h3 className="fd-titulo-2">{g.nombre}</h3>}
          <div className="fd-rejilla fd-rejilla--ancha">
            {g.roles.map((r) => (
              <TarjetaRol key={r.nombre} rol={r} />
            ))}
          </div>
        </section>
      ))}
    </Bloque>
  );
}

// ---------- Resumen de contrastes ----------
export function ResumenContrastes() {
  const filas = roles.flatMap((r) => fondosDe(r).map((f) => ({ r, f, ratio: contraste(r, f) })));
  return (
    <Bloque>
      <table className="fd-tabla">
        <thead>
          <tr>
            <th>Rol</th>
            <th>Sobre</th>
            <th>Contraste</th>
            <th>Criterio WCAG 2.2</th>
          </tr>
        </thead>
        <tbody>
          {filas.map(({ r, f, ratio }) => (
            <tr key={r.nombre + f.nombre}>
              <td>{r.nombre}</td>
              <td>{f.nombre}</td>
              <td>{formatoRatio(ratio)}</td>
              <td>
                <div className="fd-par">
                  {veredictos(r, ratio).map((v) => (
                    <Insignia key={v.etiqueta} cumple={v.cumple}>
                      {v.cumple ? '✓' : '✗'} {v.etiqueta}
                    </Insignia>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Bloque>
  );
}

// ---------- Ejemplos combinados ----------
export function EjemplosDeColor() {
  const t = (n: string) => usoCss(variable(n));
  return (
    <Bloque>
      <div className="fd-rejilla fd-rejilla--ancha">
        <div className="fd-ejemplo-tarjeta">
          <span className="fd-pequeno" style={{ color: t('color/brand') }}>
            Arte Norte
          </span>
          <p className="fd-titulo-2" style={{ color: t('color/text/primary'), margin: 0 }}>
            Paisaje en ocre
          </p>
          <p style={{ color: t('color/text/secondary'), margin: 0 }}>Óleo sobre lienzo · 2024</p>
          <p className="fd-pequeno" style={{ color: t('color/text/tertiary') }}>
            Lote 0142
          </p>
          <span className="fd-pequeno">
            background/card · text/primary · text/secondary · text/tertiary · brand
          </span>
        </div>
        <div className="fd-ejemplo-aviso" style={{ background: t('color/background/error'), color: t('color/error') }}>
          <span aria-hidden>⚠</span>
          <span>
            No hemos podido completar el pago. <br />
            <span className="fd-pequeno" style={{ color: 'inherit' }}>
              color/error sobre color/background/error
            </span>
          </span>
        </div>
        <div
          className="fd-ejemplo-aviso"
          style={{ background: t('color/background/success'), color: t('color/success') }}
        >
          <span aria-hidden>✓</span>
          <span>
            Obra añadida a tu colección. <br />
            <span className="fd-pequeno" style={{ color: 'inherit' }}>
              color/success sobre color/background/success
            </span>
          </span>
        </div>
      </div>
    </Bloque>
  );
}
