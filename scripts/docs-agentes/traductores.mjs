// Un traductor por cada pieza JSX que aparece en las páginas MDX. Cada uno devuelve en Markdown
// lo mismo que la pieza pinta en Storybook, leyendo los mismos datos (contrato, figma.json,
// manifiesto). Las piezas que solo son una demostración visual devuelven null.
export const PAQUETE = '@cgm164/sistema-diseno';
const ARCHIVO_FIGMA = 'https://www.figma.com/design/cG4LQeErHQzHR46VSAhTt2';

// ---------- Utilidades de Markdown ----------
const celda = (v) =>
  String(v ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\s*\n\s*/g, ' ')
    .trim() || '—';
const codigoEnLinea = (v) => (v ? `\`${String(v).replace(/\s*\n\s*/g, ' ').replace(/\|/g, '\\|')}\`` : '—');

export function tabla(cabecera, filas) {
  const linea = (cols) => `| ${cols.join(' | ')} |`;
  return [linea(cabecera.map((c) => (c ? celda(c) : ' '))), linea(cabecera.map(() => '---')), ...filas.map((f) => linea(f))].join('\n');
}

const bloque = (codigo, lenguaje = 'tsx') => `\`\`\`${lenguaje}\n${codigo.trim()}\n\`\`\``;

/** Quita la sangría común de un fragmento JSX sacado del MDX. */
function sinSangria(codigo) {
  const lineas = codigo.split('\n');
  const sangrias = lineas.slice(1).filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
  const minimo = sangrias.length ? Math.min(...sangrias) : 0;
  return [lineas[0], ...lineas.slice(1).map((l) => l.slice(minimo))].join('\n');
}
const jsx = (v) => (v && typeof v === 'object' && 'jsx' in v ? sinSangria(v.jsx) : String(v ?? ''));

const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

// ---------- Ficha de componente ----------
/**
 * @param {{ nombre: string, manifiesto: { props: any[], historias: any[] }, recoger: (datos: object) => void }} c
 */
export function traductoresDeFicha({ nombre, manifiesto, recoger }) {
  const historia = (ref) => {
    const sufijo = `--${kebab(ref.historia)}`;
    const h = manifiesto.historias.find((x) => x.id.endsWith(sufijo));
    if (!h) throw new Error(`${nombre}: el manifiesto no tiene la historia ${ref.historia}`);
    return h;
  };

  return {
    Meta: () => null,
    Controls: () => null, // panel interactivo: en texto lo cubre la tabla de props

    Cabecera({ nombre: titulo, estado, descripcion, nota, figma }) {
      const urlFigma = `${ARCHIVO_FIGMA}?node-id=${figma}`;
      recoger({ estado, nota, figma: urlFigma });
      return [
        `# ${titulo}`,
        `**Estado:** ${estado} · **Figma:** ${urlFigma}`,
        descripcion,
        nota && `> ${nota}`,
        '## Importar',
        bloque(
          `import '${PAQUETE}/estilos.css'; // una sola vez, en la entrada de la app\nimport { ${titulo} } from '${PAQUETE}';`,
        ),
      ]
        .filter(Boolean)
        .join('\n\n');
    },

    Seccion: ({ titulo, frase }, hijos) => [`## ${titulo}`, frase, hijos()].filter(Boolean).join('\n\n'),

    Matriz: ({ columnas, filas }) =>
      tabla(
        ['', ...columnas],
        filas.map((f) => [`**${celda(f.nombre)}**`, ...f.celdas.map((c) => codigoEnLinea(jsx(c)))]),
      ),

    Anatomia: ({ ejemplo, partes }) =>
      [bloque(jsx(ejemplo)), partes.map((p) => `- **${p.nombre}:** ${p.explicacion}`).join('\n')].join('\n\n'),

    HazNoHagas: ({ haz, noHagas }) =>
      [
        `### Haz\n\n${haz.texto}\n\n${bloque(jsx(haz.ejemplo))}`,
        `### No hagas\n\n${noHagas.texto}\n\n${bloque(jsx(noHagas.ejemplo))}`,
      ].join('\n\n'),

    Canvas: ({ of }) => {
      const h = historia(of);
      return `Ejemplo «${h.nombre}»:\n\n${bloque(h.codigo)}`;
    },

    // En el repo (y en la ficha de Figma) se importa de './ui'; quien instala el paquete, del paquete.
    Source: ({ code, language = 'tsx' }) => bloque(code.replace(/from '\.\/ui'/g, `from '${PAQUETE}'`), language),

    ArgTypes({ include }) {
      const incluidas = new Set(include ?? manifiesto.props.map((p) => p.nombre));
      const mostradas = manifiesto.props.filter((p) => p.propia || incluidas.has(p.nombre));
      const otras = manifiesto.props.filter((p) => !mostradas.includes(p)).map((p) => `\`${p.nombre}\``);
      // Props que la ficha incluye pero el manifiesto no trae (atributos HTML del input, como name).
      const sinTipo = [...incluidas].filter((n) => !manifiesto.props.some((p) => p.nombre === n));
      recoger({ props: manifiesto.props });
      return [
        tabla(
          ['Prop', 'Tipo', 'Por defecto', 'Descripción'],
          mostradas.map((p) => [
            `\`${p.nombre}\`${p.requerida ? ' (obligatoria)' : ''}`,
            codigoEnLinea(p.tipo),
            codigoEnLinea(p.porDefecto),
            celda(p.propia ? p.descripcion : `${p.descripcion} *(de React Aria: ${p.origen})*`),
          ]),
        ),
        sinTipo.length && `También acepta: ${sinTipo.map((n) => `\`${n}\``).join(', ')} (de React Aria, como en el input HTML).`,
        otras.length && `Otras props heredadas de React Aria: ${otras.join(', ')}.`,
      ]
        .filter(Boolean)
        .join('\n\n');
    },

    Accesibilidad({ contrato: c }) {
      recoger({ accesibilidad: c });
      return [
        `### Patrón\n\n[${c.patron.nombre} del ARIA Authoring Practices Guide](${c.patron.url}), sobre \`${c.base}\` de React Aria. Ejemplos consultados: ${c.ejemplos.map((e) => `[${e.nombre}](${e.url})`).join(', ')}.`,
        `### Nombre accesible\n\n${c.nombreAccesible}${c.descripcion ? `\n\n${c.descripcion}` : ''}`,
        `### Teclado\n\n${tabla(['Tecla', 'Qué hace', 'Fuente'], c.teclado.map((t) => [`<kbd>${celda(t.tecla)}</kbd>`, celda(t.accion), celda(t.fuente)]))}`,
        `### Roles, estados y propiedades\n\n${tabla(['Estado', 'Elemento', 'Atributo', 'Valor'], c.atributos.map((a) => [celda(a.estado), codigoEnLinea(a.elemento), codigoEnLinea(a.atributo), codigoEnLinea(a.valor)]))}`,
        `### Foco\n\n${c.foco.map((f) => `- ${f}`).join('\n')}`,
        `### Criterios WCAG 2.2 AA\n\n${tabla(['Criterio', 'Cómo se cumple', 'Prueba'], c.criterios.map((x) => [`${x.id} ${celda(x.nombre)}`, celda(x.como), celda(x.prueba)]))}`,
        `### Revisión manual pendiente\n\n${c.manual.map((m) => `- ${m}`).join('\n')}`,
      ].join('\n\n');
    },
  };
}

// ---------- Fundamentos ----------
/** @param {any} d el módulo src/docs/fundamentos/datos.ts */
export function traductoresDeFundamentos(d) {
  const unidad = (v) => (d.enRem(v) ? d.rem(d.px(v)) : `${d.px(v)} px`);
  const cssDe = (v) => [...new Set(v.ambitos.flatMap((a) => d.ambitos[a].css.split(', ')))].join(', ');
  const visual = () => null;

  return {
    Meta: () => null,
    // Demostraciones visuales: en texto ya las cubren las tablas de la misma página.
    EscalaDeEspacio: visual,
    EjemplosDeEspacio: visual,
    Radios: visual,
    DemoFoco: visual,
    DemoObjetivo: visual,
    EjemplosDeColor: visual,

    TablaDeMedidas: ({ prefijo }) =>
      tabla(
        ['Variable en Figma', 'Valor', 'En código', 'Variable CSS', 'Dónde se usa (CSS)', 'Descripción'],
        d.grupoDeMedida(prefijo).map((v) => [
          celda(v.nombre),
          `${d.px(v)} px`,
          unidad(v),
          codigoEnLinea(d.usoCss(v)),
          celda(cssDe(v) || 'Sin ámbito en Figma'),
          celda(v.descripcion && !/^[\d.]+rem$/.test(v.descripcion) ? v.descripcion : ''),
        ]),
      ),

    Paleta: () =>
      tabla(
        ['Color', 'Hex', 'Variable CSS', 'Roles que lo usan'],
        d.paleta.map((c) => {
          const usos = d.rolesQueUsan(c);
          return [
            celda(c.nombre),
            d.hex(c),
            codigoEnLinea(c.css),
            celda(usos.length ? usos.map((r) => r.nombre).join(', ') : 'Sin uso: ningún rol lo usa'),
          ];
        }),
      ),

    Roles({ grupo }) {
      const grupos = grupo ? d.gruposDeRoles.filter((g) => g.nombre === grupo) : d.gruposDeRoles;
      return grupos
        .map((g) =>
          [
            grupo ? '' : `### ${g.nombre}`,
            tabla(
              ['Rol en Figma', 'Variable CSS', 'Alias → valor', 'Propiedades CSS', 'Descripción', 'Contraste'],
              g.roles.map((r) => [
                celda(r.nombre),
                codigoEnLinea(d.usoCss(r)),
                celda(`${d.cadena(r).map((v) => v.nombre).join(' → ')} → ${d.hex(r)}`),
                codigoEnLinea(cssDe(r)),
                celda(r.descripcion),
                celda(contrastes(d, r)),
              ]),
            ),
          ]
            .filter(Boolean)
            .join('\n\n'),
        )
        .join('\n\n');
    },

    ResumenContrastes: () =>
      tabla(
        ['Rol', 'Sobre', 'Contraste', 'Criterio WCAG 2.2'],
        d.roles.flatMap((r) =>
          d.fondosDe(r).map((f) => {
            const ratio = d.contraste(r, f);
            return [celda(r.nombre), celda(f.nombre), d.formatoRatio(ratio), celda(veredictos(d, r, ratio))];
          }),
        ),
      ),

    Estilos: () =>
      d.estilosDeTexto
        .map((e) => {
          const t = d.tamanoDeEstilo(e).variable;
          return `- **${e.nombre}**: ${e.familia} ${e.estilo} · ${e.tamano} px${t ? ` (${t.nombre})` : ''} · interlineado ${e.interlineado}. ${e.uso}`;
        })
        .join('\n'),

    TablaDeEstilos: () =>
      tabla(
        ['Estilo en Figma', 'Fuente', 'Peso', 'Tamaño', 'Interlineado', 'Espaciado', 'Decoración'],
        d.estilosDeTexto.map((e) => {
          const t = d.tamanoDeEstilo(e).variable;
          return [
            `**${celda(e.nombre)}**`,
            celda(`${e.familia} ${e.estilo}`),
            String(e.peso),
            celda(`${e.tamano} px · ${d.rem(e.tamano)}${t ? ` · ${t.nombre}` : ''}`),
            celda(e.interlineado),
            celda(e.espaciado),
            e.decoracion === 'UNDERLINE' ? 'Subrayado' : '—',
          ];
        }),
      ),

    TokensDeEstilos: () =>
      tabla(
        ['Estilo', ...d.propiedadesDeTexto.map((p) => p.css)],
        d.estilosDeTexto.map((e) => [
          celda(e.nombre),
          ...d.propiedadesDeTexto.map((p) => codigoEnLinea(`var(${d.tokenDeTexto(e, p.sufijo)})`)),
        ]),
      ),

    EscalaDeTamanos: () =>
      tabla(
        ['Variable en Figma', 'Valor', 'Variable CSS', 'Estilos que la usan'],
        d
          .grupoDeMedida('font-size/')
          .sort((a, b) => d.px(a) - d.px(b))
          .map((v) => [
            celda(v.nombre),
            `${d.px(v)} px · ${d.rem(d.px(v))}`,
            codigoEnLinea(d.usoCss(v)),
            celda(
              d.estilosDeTexto
                .filter((e) => d.tamanoDeEstilo(e).variable?.nombre === v.nombre)
                .map((e) => e.nombre)
                .join(', '),
            ),
          ]),
      ),
  };
}

const veredictos = (d, r, ratio) =>
  d
    .veredictos(r, ratio)
    .map((v) => `${v.cumple ? '✓' : '✗'} ${v.etiqueta}`)
    .join(', ');

function contrastes(d, r) {
  const fondos = d.fondosDe(r);
  if (!fondos.length) {
    const encima = d.rolesSobre(r);
    return encima.length ? `Debajo de: ${encima.map((x) => x.nombre).join(', ')}` : '';
  }
  return fondos
    .map((f) => {
      const ratio = d.contraste(r, f);
      return `${d.formatoRatio(ratio)} sobre ${f.nombre} (${veredictos(d, r, ratio)})`;
    })
    .join('; ');
}
