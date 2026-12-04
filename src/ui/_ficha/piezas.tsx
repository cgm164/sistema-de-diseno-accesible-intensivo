import type { ReactNode } from 'react';
import { Bloque, Insignia } from '../../docs/fundamentos/componentes/comunes';
import type { Contrato } from './tipos';
import './ficha.css';

const ARCHIVO_FIGMA = 'https://www.figma.com/design/cG4LQeErHQzHR46VSAhTt2';

/** Cabecera de la ficha: igual que la de Figma. */
export function Cabecera(props: {
  nombre: string;
  estado: string;
  descripcion: string;
  nota?: string;
  /** node-id de la página ↳ de la componente en Figma, p. ej. «286-44». */
  figma: string;
}) {
  return (
    <Bloque>
      <header className="ficha-cabecera">
        <span className="fd-pequeno ficha-componente">Componente</span>
        <div className="ficha-titulo">
          <h1>{props.nombre}</h1>
          <span className="fd-pequeno ficha-chip">{props.estado}</span>
        </div>
        <p className="ficha-descripcion">{props.descripcion}</p>
        {props.nota && <p className="fd-pequeno ficha-nota">{props.nota}</p>}
        <a className="fd-pequeno" href={`${ARCHIVO_FIGMA}?node-id=${props.figma}`}>
          Ver «{props.nombre}» en Figma
        </a>
      </header>
    </Bloque>
  );
}

/** Sección de la ficha con su título y una frase opcional. */
export function Seccion(props: { titulo: string; frase?: string; children: ReactNode }) {
  return (
    <Bloque>
      <section className="ficha-seccion" aria-label={props.titulo}>
        <h2 className="fd-titulo-2">{props.titulo}</h2>
        {props.frase && <p className="ficha-frase">{props.frase}</p>}
        {props.children}
      </section>
    </Bloque>
  );
}

/** Matriz de variantes, con las mismas filas y columnas que en Figma. */
export function Matriz(props: { columnas: string[]; filas: { nombre: string; celdas: ReactNode[] }[] }) {
  const plantilla = `max-content repeat(${props.columnas.length}, minmax(max-content, 1fr))`;
  return (
    <div className="ficha-matriz" style={{ gridTemplateColumns: plantilla }}>
      <span aria-hidden="true" />
      {props.columnas.map((c) => (
        <span key={c} className="fd-pequeno ficha-matriz-cabecera">
          {c}
        </span>
      ))}
      {props.filas.map((fila) => [
        <span key={fila.nombre} className="fd-pequeno ficha-matriz-etiqueta">
          {fila.nombre}
        </span>,
        ...fila.celdas.map((celda, i) => (
          <div key={`${fila.nombre}-${props.columnas[i]}`} className="ficha-celda">
            {celda}
          </div>
        )),
      ])}
    </div>
  );
}

/** Anatomía: la variante más completa y una leyenda numerada con las partes. */
export function Anatomia(props: { ejemplo: ReactNode; partes: { nombre: string; explicacion: string }[] }) {
  return (
    <div className="ficha-anatomia">
      <div className="ficha-lienzo">{props.ejemplo}</div>
      <ol className="ficha-leyenda">
        {props.partes.map((p, i) => (
          <li key={p.nombre} className="ficha-parte">
            <span className="fd-pequeno ficha-numero" aria-hidden="true">
              {i + 1}
            </span>
            <span className="ficha-parte-texto">
              <span className="fd-nombre">{p.nombre}</span>
              <span className="fd-pequeno">{p.explicacion}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

type CasoDeUso = { ejemplo: ReactNode; texto: string };

/** Haz / No hagas. El tipo se dice con icono y texto, no solo con color. */
export function HazNoHagas(props: { haz: CasoDeUso; noHagas: CasoDeUso }) {
  return (
    <div className="ficha-uso">
      <Caso tipo="haz" caso={props.haz} />
      <Caso tipo="no" caso={props.noHagas} />
    </div>
  );
}

function Caso({ tipo, caso }: { tipo: 'haz' | 'no'; caso: CasoDeUso }) {
  return (
    <article className="ficha-uso-tarjeta">
      <div className="ficha-uso-ejemplo">{caso.ejemplo}</div>
      <div className="ficha-uso-texto">
        <h3 className={`fd-nombre ficha-uso-cabecera ficha-uso-cabecera--${tipo}`}>
          <span aria-hidden="true">{tipo === 'haz' ? '✓' : '✕'}</span>
          {tipo === 'haz' ? 'Haz' : 'No hagas'}
        </h3>
        <p>{caso.texto}</p>
      </div>
    </article>
  );
}

/** Accesibilidad: el contrato completo, con la prueba que cubre cada criterio. */
export function Accesibilidad({ contrato }: { contrato: Contrato }) {
  return (
    <div className="ficha-a11y">
      <div>
        <h3 className="fd-nombre">Patrón</h3>
        <p>
          <a href={contrato.patron.url}>Patrón {contrato.patron.nombre} del ARIA Authoring Practices Guide</a>, sobre{' '}
          <span className="fd-codigo">{contrato.base}</span> de React Aria. Ejemplos consultados:{' '}
          {contrato.ejemplos.map((e, i) => (
            <span key={e.url}>
              {i > 0 && ', '}
              <a href={e.url}>{e.nombre}</a>
            </span>
          ))}
          .
        </p>
      </div>

      <div>
        <h3 className="fd-nombre">Nombre accesible</h3>
        <p>{contrato.nombreAccesible}</p>
        {contrato.descripcion && <p>{contrato.descripcion}</p>}
      </div>

      <div>
        <h3 className="fd-nombre">Teclado</h3>
        <table className="fd-tabla">
          <thead>
            <tr>
              <th scope="col">Tecla</th>
              <th scope="col">Qué hace</th>
              <th scope="col">Fuente</th>
            </tr>
          </thead>
          <tbody>
            {contrato.teclado.map((t) => (
              <tr key={t.tecla}>
                <th scope="row">
                  <kbd className="fd-pequeno ficha-tecla">{t.tecla}</kbd>
                </th>
                <td>{t.accion}</td>
                <td className="fd-pequeno">{t.fuente}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h3 className="fd-nombre">Roles, estados y propiedades</h3>
        <table className="fd-tabla">
          <thead>
            <tr>
              <th scope="col">Estado</th>
              <th scope="col">Elemento</th>
              <th scope="col">Atributo</th>
              <th scope="col">Valor</th>
            </tr>
          </thead>
          <tbody>
            {contrato.atributos.map((a) => (
              <tr key={`${a.estado}-${a.atributo}`}>
                <th scope="row">{a.estado}</th>
                <td className="fd-codigo">{a.elemento}</td>
                <td className="fd-codigo">{a.atributo}</td>
                <td className="fd-codigo">{a.valor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h3 className="fd-nombre">Foco</h3>
        <ul>
          {contrato.foco.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="fd-nombre">Criterios WCAG 2.2 AA</h3>
        <table className="fd-tabla">
          <thead>
            <tr>
              <th scope="col">Criterio</th>
              <th scope="col">Cómo se cumple</th>
              <th scope="col">Prueba</th>
            </tr>
          </thead>
          <tbody>
            {contrato.criterios.map((c) => (
              <tr key={c.id}>
                <th scope="row">
                  {c.id} {c.nombre}
                </th>
                <td>{c.como}</td>
                <td>
                  <Insignia cumple={c.prueba === 'Revisión manual' ? undefined : true}>{c.prueba}</Insignia>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h3 className="fd-nombre">Pendiente de revisión manual</h3>
        <ul>
          {contrato.manual.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
