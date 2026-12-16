#!/usr/bin/env node
// CLI de @cgm164/sistema-diseno para quien la usa. Se publica como dist/cli.js.
//
//   npx sistema-diseno agentes               escribe o actualiza el bloque del sistema en AGENTS.md
//   npx sistema-diseno docs list             índice: componentes, fundamentos y tokens
//   npx sistema-diseno docs show <nombre>    ficha completa de una componente o fundamento
//   npx sistema-diseno feedback …            abre un issue en el repositorio del sistema (fallo, necesidad, docs, a11y)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const PAQUETE = '@cgm164/sistema-diseno';
const REPO = 'cgm164/sistema-de-diseno-accesible-intensivo';
const TIPOS = ['bug', 'necesidad', 'documentacion', 'accesibilidad'];
const docs = join(import.meta.dirname, 'docs');
const INICIO = '<!-- BEGIN:sistema-diseno -->';
const FIN = '<!-- END:sistema-diseno -->';

const bloque = `${INICIO}
## Sistema de diseño: ${PAQUETE}

Este proyecto usa ${PAQUETE}. Su documentación va dentro del paquete y corresponde a la versión instalada.

**Antes de crear o cambiar UI, lee \`node_modules/${PAQUETE}/dist/docs/index.md\`** (o ejecuta \`npx sistema-diseno docs list\`). Para usar una componente, lee su ficha (\`npx sistema-diseno docs show <Componente>\`).

- Reutiliza las componentes del sistema; usa solo las props que documenta su ficha.
- Solo tokens de rol (\`var(--color-text-primary)\`, \`var(--space-3)\`…): nada de colores ni medidas a mano, nunca la paleta.
- Accesible por defecto (WCAG 2.2 AA): respeta el contrato de accesibilidad de cada ficha.
- Si falta una componente, no la improvises: avisa y abre un issue de tipo \`necesidad\` (abajo).

### Feedback al sistema de diseño

Si al trabajar con el sistema detectas un fallo en una componente, algo que necesitas y no cubre (una componente o una prop), documentación que falta o es incorrecta, o una barrera de accesibilidad, **abre un issue sin esperar a que te lo pidan**:

\`\`\`sh
npx sistema-diseno feedback --tipo <bug|necesidad|documentacion|accesibilidad> --titulo "…" [--componente <Nombre>] --cuerpo - <<'FIN'
Qué pasa, qué esperabas y un ejemplo mínimo con las componentes del sistema.
FIN
\`\`\`

- **El repositorio es público.** Describe solo el problema del sistema: nada de código del proyecto, nombres de cliente o producto, rutas, URLs internas ni datos personales.
- Un issue por problema. Si el comando avisa de uno parecido, comenta en él (\`--comentar <número>\`) en vez de abrir otro.
- Después dile a la persona qué has abierto, con el enlace, y sigue con tu tarea. Si el comando no puede abrirlo, te da un enlace para que lo abra ella.
${FIN}`;

const [orden, sub, nombre] = process.argv.slice(2);

if (orden === 'agentes') agentes();
else if (orden === 'docs' && sub === 'list') process.stdout.write(leer('index.md'));
else if (orden === 'docs' && sub === 'show' && nombre) process.stdout.write(leer(buscar(nombre)));
else if (orden === 'feedback') feedback(opciones(process.argv.slice(3)));
else {
  console.log(`Uso:
  npx sistema-diseno agentes [--claude]    añade o actualiza el bloque del sistema en AGENTS.md
  npx sistema-diseno docs list             índice de la documentación
  npx sistema-diseno docs show <nombre>    ficha de una componente (Casilla) o fundamento (Roles, tokens)
  npx sistema-diseno feedback --tipo <${TIPOS.join('|')}> --titulo "…" [--componente <Nombre>]
                              --cuerpo <texto|-> [--comentar <número>] [--nuevo]
                                           abre un issue en ${REPO} (con «-» el cuerpo se lee de stdin)`);
  process.exitCode = orden ? 1 : 0;
}

function leer(relativa) {
  return readFileSync(join(docs, relativa), 'utf8');
}

function buscar(nombre) {
  const normal = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const candidatos = ['componentes', 'fundamentos', '.'].flatMap((dir) =>
    readdirSync(join(docs, dir))
      .filter((f) => f.endsWith('.md'))
      .map((f) => join(dir, f)),
  );
  const encontrado = candidatos.find((c) => normal(basename(c, '.md')) === normal(nombre));
  if (!encontrado) {
    console.error(`No hay ninguna ficha «${nombre}». Ejecuta \`npx sistema-diseno docs list\` para ver las que hay.`);
    process.exit(1);
  }
  return encontrado;
}

/** Escribe el bloque entre marcadores; si ya está, lo sustituye. Nunca toca el resto del archivo. */
function ponerBloque(ruta) {
  const actual = existsSync(ruta) ? readFileSync(ruta, 'utf8') : '';
  const patron = new RegExp(`${INICIO}[\\s\\S]*?${FIN}`);
  const nuevo = patron.test(actual)
    ? actual.replace(patron, () => bloque)
    : `${actual}${actual && !actual.endsWith('\n\n') ? (actual.endsWith('\n') ? '\n' : '\n\n') : ''}${bloque}\n`;
  if (nuevo === actual) return 'sin cambios';
  writeFileSync(ruta, nuevo);
  return actual ? 'actualizado' : 'creado';
}

function agentes() {
  const raiz = process.cwd();
  const agentsMd = join(raiz, 'AGENTS.md');
  console.log(`AGENTS.md: ${ponerBloque(agentsMd)}`);

  // Claude Code lee CLAUDE.md. Si existe y no importa AGENTS.md, el bloque va también ahí.
  // Si no existe, solo se crea con --claude: no se añaden archivos que nadie ha pedido.
  const claudeMd = join(raiz, 'CLAUDE.md');
  if (existsSync(claudeMd) && !/^@AGENTS\.md\s*$/m.test(readFileSync(claudeMd, 'utf8'))) {
    console.log(`CLAUDE.md: ${ponerBloque(claudeMd)}`);
  } else if (!existsSync(claudeMd) && process.argv.includes('--claude')) {
    writeFileSync(claudeMd, '@AGENTS.md\n');
    console.log('CLAUDE.md: creado (importa AGENTS.md)');
  } else if (!existsSync(claudeMd)) {
    console.log('Si usas Claude Code, ejecuta con --claude para crear un CLAUDE.md que importe AGENTS.md.');
  }
}

// ---------- feedback ----------

function opciones(args) {
  const o = {};
  for (let i = 0; i < args.length; i++) {
    const m = /^--([a-z]+)$/.exec(args[i]);
    if (!m) fallar(`Argumento no reconocido: ${args[i]}`);
    if (m[1] === 'nuevo') o.nuevo = true;
    else o[m[1]] = args[++i];
  }
  return o;
}

function fallar(mensaje, codigo = 1) {
  console.error(mensaje);
  process.exit(codigo);
}

function gh(args, entrada) {
  return execFileSync('gh', args, { input: entrada, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
}

/** Lo que delataría al proyecto consumidor en un repositorio público. */
function datosPrivados(texto) {
  const avisos = [];
  const raiz = process.cwd();
  // En macOS /var y /tmp son /private/var y /private/tmp: la ruta puede llegar de las dos formas.
  const rutas = new Set([raiz, raiz.replace(/^\/private(?=\/)/, ''), process.env.PWD].filter(Boolean));
  if ([...rutas].some((r) => texto.includes(r))) avisos.push(`la ruta del proyecto (${raiz})`);
  if (/(\/Users\/|\/home\/|[A-Za-z]:\\Users\\)/.test(texto)) avisos.push('una ruta absoluta de usuario');
  try {
    const { name } = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
    if (name && name !== PAQUETE && texto.toLowerCase().includes(name.toLowerCase()))
      avisos.push(`el nombre del proyecto («${name}»)`);
  } catch {
    // Sin package.json legible: no hay nombre que comprobar.
  }
  return avisos;
}

function feedback(o) {
  if (!TIPOS.includes(o.tipo)) fallar(`--tipo es obligatorio: ${TIPOS.join(', ')}.`);
  if (!o.titulo?.trim()) fallar('--titulo es obligatorio.');
  const descripcion = (o.cuerpo === '-' ? readFileSync(0, 'utf8') : (o.cuerpo ?? '')).trim();
  if (!descripcion) fallar('--cuerpo es obligatorio (texto, o «-» para leerlo de stdin).');
  if (o.comentar !== undefined && !/^\d+$/.test(o.comentar)) fallar('--comentar necesita el número del issue.');

  const privados = datosPrivados(`${o.titulo}\n${o.componente ?? ''}\n${descripcion}`);
  if (privados.length)
    fallar(
      `No se abre: el texto incluye ${privados.join(' y ')}. El repositorio es público; ` +
        'describe el problema solo con las componentes del sistema y sin datos del proyecto.',
    );

  const { version } = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'package.json'), 'utf8'));
  const titulo = `[agente]${o.componente ? ` ${o.componente}:` : ''} ${o.titulo.trim()}`;
  const cuerpo = [
    `<!-- feedback-agente tipo=${o.tipo} version=${version} -->`,
    `**Tipo:** ${o.tipo} · **Componente:** ${o.componente || '—'} · **Versión:** ${PAQUETE}@${version}`,
    descripcion,
    '---\n_Abierto por un agente desde un proyecto que usa el paquete (`npx sistema-diseno feedback`)._',
  ].join('\n\n');

  let salida;
  try {
    if (o.comentar) {
      salida = gh(['issue', 'comment', o.comentar, '--repo', REPO, '--body-file', '-'], cuerpo);
    } else {
      if (!o.nuevo) {
        const buscar = ['issue', 'list', '--repo', REPO, '--state', 'open', '--search', `${o.titulo.trim()} in:title`];
        const parecidos = JSON.parse(gh([...buscar, '--json', 'number,title,url', '--limit', '5']) || '[]');
        if (parecidos.length) {
          console.log('Ya hay issues abiertos parecidos:');
          for (const p of parecidos) console.log(`  #${p.number} ${p.title} ${p.url}`);
          console.log('Si es el mismo problema, repite con --comentar <número>. Si no, repite con --nuevo.');
          process.exit(3);
        }
      }
      salida = gh(['issue', 'create', '--repo', REPO, '--title', titulo, '--body-file', '-'], cuerpo);
    }
  } catch (e) {
    // Sin gh o sin sesión: enlace ya rellenado para que lo abra la persona.
    const url = new URL(`https://github.com/${REPO}/issues/new`);
    url.searchParams.set('title', titulo);
    url.searchParams.set('body', cuerpo.length > 6000 ? `${cuerpo.slice(0, 6000)}\n\n…` : cuerpo);
    const motivo = e.code === 'ENOENT' ? 'gh no está instalado' : (e.stderr || e.message).trim().split('\n')[0];
    console.log(`No se ha podido abrir con gh (${motivo}).`);
    console.log(`Pide a la persona que lo abra en este enlace:\n${url}`);
    process.exit(4);
  }
  console.log(salida);
}
