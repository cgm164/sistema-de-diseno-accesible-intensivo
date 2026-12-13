// Convierte una página MDX de Storybook en Markdown plano: el mismo texto que leen las personas,
// con cada pieza JSX (<Cabecera>, <Matriz>, <Roles>…) traducida a Markdown por su traductor.
// Una pieza sin traductor hace fallar el build: así ninguna ficha se publica a medias.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMdx from 'remark-mdx';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';

const procesador = unified().use(remarkParse).use(remarkMdx).use(remarkGfm);
const escritor = unified().use(remarkGfm).use(remarkStringify, { bullet: '-', emphasis: '*', rule: '-' });

/** Markdown → nodos mdast (para que los traductores puedan devolver texto). */
const comoNodo = (markdown) => ({ type: 'html', value: markdown.trim() });

/**
 * Evalúa una expresión estree de un atributo JSX. El JSX no se ejecuta: se devuelve su código
 * fuente ({ jsx: '<Casilla … />' }) para mostrarlo como ejemplo.
 */
function evaluar(nodo, fuente, ambito) {
  switch (nodo.type) {
    case 'Literal':
      return nodo.value;
    case 'TemplateLiteral':
      if (nodo.expressions.length) throw new Error('Plantillas con ${} no soportadas en atributos MDX');
      return nodo.quasis.map((q) => q.value.cooked).join('');
    case 'ArrayExpression':
      return nodo.elements.map((e) => evaluar(e, fuente, ambito));
    case 'ObjectExpression':
      return Object.fromEntries(
        nodo.properties.map((p) => [p.key.name ?? p.key.value, evaluar(p.value, fuente, ambito)]),
      );
    case 'JSXElement':
    case 'JSXFragment':
      return { jsx: fuente.slice(nodo.start, nodo.end) };
    case 'Identifier':
      if (!(nodo.name in ambito)) throw new Error(`«${nodo.name}» no está importado en el MDX`);
      return ambito[nodo.name];
    case 'MemberExpression': {
      const objeto = evaluar(nodo.object, fuente, ambito);
      const clave = nodo.computed ? evaluar(nodo.property, fuente, ambito) : nodo.property.name;
      return objeto?.[clave];
    }
    case 'UnaryExpression':
      if (nodo.operator === '-') return -evaluar(nodo.argument, fuente, ambito);
    // falls through
    default:
      throw new Error(`Expresión ${nodo.type} no soportada en un atributo MDX`);
  }
}

function atributos(elemento, fuente, ambito) {
  const props = {};
  for (const a of elemento.attributes) {
    if (a.type !== 'mdxJsxAttribute') throw new Error(`<${elemento.name}>: atributos con spread no soportados`);
    if (a.value === null || a.value === undefined) props[a.name] = true;
    else if (typeof a.value === 'string') props[a.name] = a.value;
    else props[a.name] = evaluar(a.value.data.estree.body[0].expression, fuente, ambito);
  }
  return props;
}

/** Lee los import del MDX y prepara el ámbito con lo que se puede evaluar. */
async function prepararAmbito(arbol, ruta, cargar) {
  const ambito = {};
  for (const nodo of arbol.children) {
    if (nodo.type !== 'mdxjsEsm') continue;
    for (const decl of nodo.data.estree.body) {
      if (decl.type !== 'ImportDeclaration') continue;
      const origen = decl.source.value;
      for (const s of decl.specifiers) {
        // Las historias se referencian por nombre (Historias.SinMarcar) y se resuelven con el manifiesto.
        if (/\.stories$/.test(origen)) {
          ambito[s.local.name] = new Proxy({}, { get: (_, nombre) => ({ historia: String(nombre) }) });
        } else if (origen.startsWith('.') && /(\.contrato|datos)$/.test(origen)) {
          const modulo = await cargar(resolve(dirname(ruta), `${origen}.ts`));
          ambito[s.local.name] = s.type === 'ImportNamespaceSpecifier' ? modulo : modulo[s.imported?.name ?? 'default'];
        }
        // El resto (bloques de Storybook, piezas de la ficha, componentes) son JSX: los traduce su traductor.
      }
    }
  }
  return ambito;
}

/**
 * @param {string} ruta archivo .mdx
 * @param {{ traductores: Record<string, Function>, cargar: (ruta: string) => Promise<any>, enlace?: (url: string) => string }} opciones
 * @returns {Promise<string>} Markdown
 */
export async function mdxAMarkdown(ruta, { traductores, cargar, enlace = (u) => u }) {
  const fuente = readFileSync(ruta, 'utf8');
  const arbol = procesador.parse(fuente);
  const ambito = await prepararAmbito(arbol, ruta, cargar);

  const traducirHijos = (hijos) => hijos.flatMap(traducir);

  function traducir(nodo) {
    switch (nodo.type) {
      case 'mdxjsEsm':
        return [];
      case 'mdxFlowExpression':
      case 'mdxTextExpression': {
        const valor = evaluar(nodo.data.estree.body[0].expression, fuente, ambito);
        return [{ type: 'text', value: String(valor) }];
      }
      case 'mdxJsxFlowElement':
      case 'mdxJsxTextElement': {
        const traductor = traductores[nodo.name];
        if (!traductor) {
          throw new Error(
            `${ruta}: no sé traducir <${nodo.name}> a Markdown. Añade su traductor en scripts/docs-agentes/traductores.mjs`,
          );
        }
        const props = atributos(nodo, fuente, ambito);
        const hijos = () => escribir(traducirHijos(nodo.children));
        const salida = traductor(props, hijos);
        if (salida === null || salida === undefined || salida === '') return [];
        return [comoNodo(salida)];
      }
      case 'link': {
        // [Figma]({archivoFigma}): MDX no evalúa la URL de un enlace; aquí sí, con el mismo ámbito.
        const variable = nodo.url.match(/^\{(\w+)\}$/)?.[1];
        const url = variable ? String(ambito[variable] ?? nodo.url) : enlace(nodo.url);
        return [{ ...nodo, url, children: traducirHijos(nodo.children) }];
      }
      default:
        return nodo.children ? [{ ...nodo, children: traducirHijos(nodo.children) }] : [nodo];
    }
  }

  return escribir(traducirHijos(arbol.children));
}

function escribir(nodos) {
  return escritor.stringify({ type: 'root', children: nodos }).trim();
}

/** Lee el <Meta title="…" /> de una página MDX (las fichas de componente no lo llevan). */
export function tituloDeMeta(ruta) {
  return readFileSync(ruta, 'utf8').match(/<Meta[^>]*\btitle="([^"]+)"/)?.[1];
}
