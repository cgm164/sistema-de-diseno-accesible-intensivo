// Genera dist/docs/: la documentación de la librería en Markdown para los agentes que la instalan.
// No se escribe nada a mano: sale de las mismas fuentes que Storybook (componentes, historias,
// fichas MDX, contratos de accesibilidad, figma.json) y del manifiesto que crea `storybook build`.
//
//   node scripts/docs-agentes.mjs [--storybook <dir de storybook build>] [--salida <dir>]
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { parseArgs } from 'node:util';
import { runnerImport } from 'vite';
import { leerManifiesto } from './docs-agentes/manifiesto.mjs';
import { mdxAMarkdown, tituloDeMeta } from './docs-agentes/mdx.mjs';
import { PAQUETE, traductoresDeFicha, traductoresDeFundamentos } from './docs-agentes/traductores.mjs';

const raiz = join(import.meta.dirname, '..');
const { values: args } = parseArgs({
  options: {
    storybook: { type: 'string', default: join(raiz, 'node_modules/.cache/storybook-agentes') },
    salida: { type: 'string', default: join(raiz, 'dist/docs') },
  },
});

// rmSync borra la carpeta de salida: solo se acepta una subcarpeta de dist/.
const enDist = relative(join(raiz, 'dist'), args.salida);
if (!enDist || enDist.startsWith('..')) throw new Error(`--salida tiene que ser una subcarpeta de dist/ (${args.salida})`);

const paquete = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
const figmaComponentes = JSON.parse(readFileSync(join(raiz, 'src/ui/figma-componentes.json'), 'utf8'));

/** Importa un módulo TypeScript del repo (contratos, datos) con Vite, sin la config de Storybook. */
const cargar = async (ruta) =>
  (await runnerImport(ruta, { configFile: false, logLevel: 'error', root: raiz })).module;

const escribir = (rutaRelativa, contenido) => {
  const ruta = join(args.salida, rutaRelativa);
  mkdirSync(dirname(ruta), { recursive: true });
  writeFileSync(ruta, `${contenido.trim()}\n`);
};

// ---------- Qué hay ----------
/** Componentes que exporta el paquete: export { Casilla, … } from './Casilla/Casilla.tsx' */
const exportadas = [...readFileSync(join(raiz, 'src/ui/index.ts'), 'utf8').matchAll(
  /export\s*\{\s*(\w+)[^}]*\}\s*from\s*'\.\/(\w+)\/\1\.tsx'/g,
)].map((m) => m[1]);
if (!exportadas.length) throw new Error('src/ui/index.ts no exporta ninguna componente');

// El manifiesto lo crea `storybook build`; si es más viejo que src/, las docs saldrían desfasadas.
const rutaManifiesto = join(args.storybook, 'manifests/components.json');
if (existsSync(rutaManifiesto)) {
  const masNuevo = Math.max(
    ...readdirSync(join(raiz, 'src'), { recursive: true }).map((f) => statSync(join(raiz, 'src', f)).mtimeMs),
  );
  if (statSync(rutaManifiesto).mtimeMs < masNuevo) {
    throw new Error('El manifiesto de Storybook es más viejo que src/. Usa `npm run docs-agentes`, que lo reconstruye.');
  }
}
const manifiesto = leerManifiesto(args.storybook, { raiz, exportadas });
const datos = await cargar(join(raiz, 'src/docs/fundamentos/datos.ts'));

const dirFundamentos = join(raiz, 'src/docs/fundamentos');
const fundamentos = readdirSync(dirFundamentos)
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => {
    const titulo = tituloDeMeta(join(dirFundamentos, f));
    return { fuente: join(dirFundamentos, f), titulo, salida: `fundamentos/${basename(f, '.mdx')}.md` };
  })
  .sort((a, b) => (a.titulo === 'Fundamentos/Introducción' ? -1 : b.titulo === 'Fundamentos/Introducción' ? 1 : a.titulo.localeCompare(b.titulo)));

// Enlaces internos de Storybook (?path=/docs/<id>) → archivo Markdown equivalente.
const idDeTitulo = (t) => `${t.toLowerCase().replace(/\//g, '-').replace(/\s+/g, '-')}--docs`;
const destinos = new Map([
  ['introducción--docs', 'index.md'],
  ...fundamentos.map((f) => [idDeTitulo(f.titulo), f.salida]),
  ...exportadas.map((n) => [`componentes-${n.toLowerCase()}--docs`, `componentes/${n}.md`]),
]);
const enlazador = (desde) => (url) => {
  const id = url.match(/^\?path=\/docs\/([^&#]+)/)?.[1];
  if (!id) return url;
  const destino = destinos.get(decodeURIComponent(id));
  if (!destino) throw new Error(`Enlace de Storybook sin página equivalente: ${url}`);
  return relative(dirname(desde), destino) || basename(destino);
};

rmSync(args.salida, { recursive: true, force: true });

// ---------- Componentes ----------
const fichas = [];
for (const nombre of exportadas) {
  const mdx = join(raiz, `src/ui/${nombre}/${nombre}.mdx`);
  if (!existsSync(mdx)) throw new Error(`${nombre} no tiene ficha (${relative(raiz, mdx)})`);
  const m = manifiesto.get(nombre);
  if (!m) throw new Error(`${nombre} no está en el manifiesto de Storybook`);

  const ficha = {
    nombre,
    import: `import { ${nombre} } from '${PAQUETE}';`,
    descripcion: m.descripcion,
    documento: `componentes/${nombre}.md`,
    figma: figmaComponentes.componentes.find((c) => c.codigo === nombre && c.pagina.startsWith('↳'))?.nombre,
    props: m.props,
  };
  const recoger = (d) => Object.assign(ficha, d);
  let texto = await mdxAMarkdown(mdx, {
    traductores: traductoresDeFicha({ nombre, manifiesto: m, recoger }),
    cargar,
    enlace: enlazador(ficha.documento),
  });

  // Ejemplos de las historias que la ficha no enseña ya (las de prueba repiten código y se saltan).
  // Se compara sin espacios ni paréntesis de envoltorio, que cambian entre MDX e historias.
  const huella = (c) => c.replace(/^const \w+ = \(\) => /m, '').replace(/[\s();]/g, '');
  const yaMostrados = new Set([...texto.matchAll(/```tsx\n([\s\S]*?)```/g)].map((b) => huella(b[1])));
  const ejemplos = m.historias.filter((h) => {
    if (yaMostrados.has(huella(h.codigo))) return false;
    yaMostrados.add(huella(h.codigo));
    return true;
  });
  if (ejemplos.length) {
    texto += `\n\n## Más ejemplos\n\n${ejemplos.map((h) => `### ${h.nombre}\n\n\`\`\`tsx\n${h.codigo}\n\`\`\``).join('\n\n')}`;
  }
  ficha.historias = m.historias.map(({ nombre: n, codigo }) => ({ nombre: n, codigo }));
  escribir(ficha.documento, `${texto}\n\n---\n\n${pie()}`);
  fichas.push(ficha);
}

// ---------- Fundamentos y tokens ----------
const tradFundamentos = traductoresDeFundamentos(datos);
for (const f of fundamentos) {
  const texto = await mdxAMarkdown(f.fuente, { traductores: tradFundamentos, cargar, enlace: enlazador(f.salida) });
  escribir(f.salida, `${texto}\n\n---\n\n${pie()}`);
}

const prefijos = [...new Set(datos.medidas.map((v) => `${v.nombre.split('/')[0]}/`))];
escribir(
  'tokens.md',
  [
    '# Tokens',
    `Todas las variables CSS que puedes usar, en \`${PAQUETE}/tokens.css\` (y dentro de \`estilos.css\`). Usa siempre roles y medidas; **nunca** las variables de paleta (\`--tinta-900\`, \`--teja-700\`…), que solo existen para que los roles apunten a ellas.`,
    '## Color (roles)',
    tradFundamentos.Roles({}),
    '## Medidas',
    ...prefijos.flatMap((p) => [`### ${p}*`, tradFundamentos.TablaDeMedidas({ prefijo: p })]),
    '## Estilos de texto',
    'Usa siempre el grupo completo de un estilo, no propiedades sueltas.',
    tradFundamentos.TokensDeEstilos(),
    '---',
    pie(),
  ].join('\n\n'),
);

// ---------- Índice ----------
const pendientes = figmaComponentes.componentes.filter(
  (c) => !c.nombre.startsWith('Icono/') && !exportadas.includes(c.codigo) && !exportadas.includes(c.nombre),
);
// Primera línea del primer párrafo (no se corta en abreviaturas como «p. ej.»).
const primeraFrase = (t) => (t ?? '').trim().split('\n')[0].trim();

const indice = [
  `# ${PAQUETE} ${paquete.version}`,
  `> ${paquete.description} Documentación para agentes generada de las mismas fuentes que Storybook y Figma. Corresponde exactamente a la versión instalada.`,
  '## Antes de escribir UI',
  [
    '1. **Busca aquí antes de crear.** Si la componente existe, úsala con las props documentadas en su ficha; no las supongas por el nombre ni por otra librería.',
    '2. **Solo tokens de rol.** Nada de colores, medidas ni tamaños de letra escritos a mano: usa las variables de [tokens.md](tokens.md). Nunca la paleta.',
    '3. **Accesible por defecto:** WCAG 2.2 AA. Cada ficha trae su contrato de accesibilidad (teclado, ARIA, criterios); respétalo al componer.',
    '4. **Si falta una componente, no la improvises:** avisa y abre un issue (abajo). Mira también las que ya existen en Figma y aún no en código.',
    '5. **Mismos nombres que en Figma** para componentes, propiedades y tokens.',
  ].join('\n'),
  '## Feedback',
  'Si detectas un fallo en una componente, algo que el sistema no cubre, documentación que falta o es incorrecta, o una barrera de accesibilidad, abre un issue: `npx sistema-diseno feedback --tipo <bug|necesidad|documentacion|accesibilidad> --titulo "…" [--componente <Nombre>] --cuerpo -` (cuerpo por stdin). El repositorio es público: sin código del proyecto, nombres de cliente, rutas ni datos personales. Ejecuta `npx sistema-diseno` para ver todas las opciones.',
  '## Instalación',
  '```tsx\n' +
    `import '${PAQUETE}/estilos.css'; // una sola vez, en la entrada de la app (tokens + estilos + fuente Inter)\n` +
    `import { ${exportadas[0]} } from '${PAQUETE}';\n` +
    '```\n\n' +
    `Solo las variables CSS: \`import '${PAQUETE}/tokens.css'\`. React 19 es dependencia par.`,
  '## Componentes',
  fichas.map((f) => `- [${f.nombre}](${f.documento}): ${primeraFrase(f.descripcion)} \`${f.import}\``).join('\n'),
  pendientes.length &&
    '### En Figma, todavía no en el paquete\n\n' +
      pendientes.map((c) => `- ${c.nombre}: ${primeraFrase(c.descripcion) || 'sin descripción'}`).join('\n'),
  '## Fundamentos',
  fundamentos.map((f) => `- [${f.titulo.replace(/^Fundamentos\//, '')}](${f.salida})`).join('\n') +
    '\n- [Tokens: todas las variables CSS](tokens.md)',
  '## Datos',
  '- [componentes.json](componentes.json): las mismas fichas en datos (import, props, historias, contrato de accesibilidad, estado y enlace a Figma).',
  '---',
  pie(),
]
  .filter(Boolean)
  .join('\n\n');

escribir('index.md', indice);
escribir('llms.txt', indice);
escribir(
  'componentes.json',
  JSON.stringify({ paquete: PAQUETE, version: paquete.version, componentes: fichas }, null, 2),
);

// La CLI viaja en dist/ junto a las docs (ver package.json#bin).
copyFileSync(join(raiz, 'scripts/cli.mjs'), join(args.salida, '..', 'cli.js'));

console.log(`Docs para agentes: ${fichas.length} componentes y ${fundamentos.length} fundamentos en ${relative(raiz, args.salida)}/`);

function pie() {
  return `*${PAQUETE} ${paquete.version} · generado de Storybook y Figma; no editar a mano.*`;
}
