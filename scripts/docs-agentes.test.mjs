// Pruebas de la documentación para agentes. Necesitan `npm run build` antes (leen dist/docs).
//   npm run test:docs-agentes
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const raiz = join(import.meta.dirname, '..');
const docs = join(raiz, 'dist/docs');
const leer = (r) => readFileSync(join(docs, r), 'utf8');
const datos = JSON.parse(leer('componentes.json'));
const exportadas = [...readFileSync(join(raiz, 'src/ui/index.ts'), 'utf8').matchAll(/export\s*\{\s*(\w+)/g)].map((m) => m[1]);
const todos = ['index.md', 'tokens.md', ...['componentes', 'fundamentos'].flatMap((d) => readdirSync(join(docs, d)).map((f) => `${d}/${f}`))];

test('cada componente exportada tiene ficha y entrada en componentes.json', () => {
  for (const nombre of exportadas) {
    assert.ok(existsSync(join(docs, `componentes/${nombre}.md`)), `falta componentes/${nombre}.md`);
    assert.ok(datos.componentes.some((c) => c.nombre === nombre), `falta ${nombre} en componentes.json`);
    assert.match(leer('index.md'), new RegExp(`\\[${nombre}\\]\\(componentes/${nombre}\\.md\\)`));
  }
});

test('la versión de las docs es la del paquete', () => {
  const { version } = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
  assert.equal(datos.version, version);
  assert.match(leer('index.md'), new RegExp(`^# @cgm164/sistema-diseno ${version.replace(/\./g, '\\.')}`));
});

test('cada ficha documenta todas sus props propias y su contrato de accesibilidad completo', () => {
  for (const c of datos.componentes) {
    const ficha = leer(c.documento);
    for (const p of c.props.filter((x) => x.propia)) assert.ok(ficha.includes(`\`${p.nombre}\``), `${c.nombre}: falta la prop ${p.nombre}`);
    assert.ok(c.accesibilidad, `${c.nombre}: sin contrato de accesibilidad`);
    for (const k of c.accesibilidad.criterios) assert.ok(ficha.includes(`${k.id} ${k.nombre}`), `${c.nombre}: falta el criterio ${k.id}`);
    for (const t of c.accesibilidad.teclado) assert.ok(ficha.includes(t.tecla), `${c.nombre}: falta la tecla ${t.tecla}`);
    assert.match(ficha, new RegExp(`import \\{ ${c.nombre} \\} from '@cgm164/sistema-diseno'`));
  }
});

test('no queda nada propio de Storybook ni del repo', () => {
  for (const r of todos) {
    const texto = leer(r);
    assert.doesNotMatch(texto, /storybook\/test|\bfn\(\)/, `${r}: código de pruebas de Storybook`);
    assert.doesNotMatch(texto, /^import .* from '\.\.?\//m, `${r}: import relativo del repo`);
    assert.doesNotMatch(texto, /from '\.\/ui'/, `${r}: import de './ui' en vez del paquete`);
    assert.doesNotMatch(texto, /\?path=\/docs\//, `${r}: enlace de Storybook`);
    assert.doesNotMatch(texto, /\]\(\{\w+\}\)/, `${r}: enlace sin evaluar`);
    assert.doesNotMatch(texto, /<(Cabecera|Seccion|Matriz|Anatomia|HazNoHagas|Accesibilidad|Canvas|ArgTypes|Controls|Meta)\b/, `${r}: pieza MDX sin traducir`);
  }
});

test('los enlaces internos apuntan a archivos que existen', () => {
  for (const r of todos) {
    const dir = join(docs, r, '..');
    for (const [, destino] of leer(r).matchAll(/\]\(((?!https?:)[^)#]+\.(?:md|json))\)/g)) {
      assert.ok(existsSync(join(dir, destino)), `${r}: enlace roto a ${destino}`);
    }
  }
});

test('tamaños: el índice cabe en contexto y cada ficha se lee de una vez', () => {
  assert.ok(Buffer.byteLength(leer('index.md')) <= 8 * 1024, 'index.md pasa de 8 KB');
  for (const r of todos.filter((x) => x.startsWith('componentes/'))) {
    assert.ok(Buffer.byteLength(leer(r)) < 20 * 1024, `${r} pasa de 20 KB`);
  }
});

test('CLI: docs list, docs show y el bloque de AGENTS.md (idempotente)', () => {
  const cli = join(raiz, 'dist/cli.js');
  const correr = (args, cwd = raiz) => execFileSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8' });
  assert.equal(correr(['docs', 'list']), leer('index.md'));
  assert.equal(correr(['docs', 'show', exportadas[0].toLowerCase()]), leer(`componentes/${exportadas[0]}.md`));
  assert.equal(correr(['docs', 'show', 'tipografía']), leer('fundamentos/Tipografia.md'));

  const proyecto = mkdtempSync(join(tmpdir(), 'consumidor-'));
  writeFileSync(join(proyecto, 'AGENTS.md'), '# Mi proyecto\n\nReglas mías.\n');
  correr(['agentes', '--claude'], proyecto);
  const primera = readFileSync(join(proyecto, 'AGENTS.md'), 'utf8');
  assert.match(primera, /^# Mi proyecto\n\nReglas mías\.\n\n<!-- BEGIN:sistema-diseno -->/);
  assert.match(primera, /node_modules\/@cgm164\/sistema-diseno\/dist\/docs\/index\.md/);
  assert.match(correr(['agentes'], proyecto), /sin cambios/);
  assert.equal(readFileSync(join(proyecto, 'AGENTS.md'), 'utf8'), primera);
  assert.equal(readFileSync(join(proyecto, 'CLAUDE.md'), 'utf8'), '@AGENTS.md\n');
});

test('CLI: el bloque de AGENTS.md trae el apartado de feedback', () => {
  const proyecto = mkdtempSync(join(tmpdir(), 'consumidor-'));
  execFileSync(process.execPath, [join(raiz, 'dist/cli.js'), 'agentes'], { cwd: proyecto });
  const bloque = readFileSync(join(proyecto, 'AGENTS.md'), 'utf8');
  assert.match(bloque, /### Feedback al sistema de diseño/);
  assert.match(bloque, /npx sistema-diseno feedback --tipo/);
  assert.match(bloque, /repositorio es público/);
  assert.match(leer('index.md'), /## Feedback/);
});

test('CLI: feedback abre, comenta, detecta parecidos y filtra datos privados', () => {
  const version = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8')).version;
  const proyecto = mkdtempSync(join(tmpdir(), 'consumidor-'));
  writeFileSync(join(proyecto, 'package.json'), JSON.stringify({ name: 'app-cliente-secreto' }));
  // gh falso: apunta argumentos y stdin, y responde como gh.
  const bin = join(proyecto, 'bin');
  mkdirSync(bin);
  const registro = join(proyecto, 'gh.log');
  writeFileSync(
    join(bin, 'gh'),
    `#!/bin/sh
echo "ARGS $*" >> "${registro}"
case "$*" in *--body-file*) cat >> "${registro}" ;; esac
case "$2" in
  list) printf '%s' "\${PARECIDOS:-[]}" ;;
  create) echo https://github.com/cgm164/sistema-de-diseno-accesible-intensivo/issues/99 ;;
  comment) echo https://github.com/cgm164/sistema-de-diseno-accesible-intensivo/issues/12#issuecomment-1 ;;
esac
`,
  );
  chmodSync(join(bin, 'gh'), 0o755);
  const feedback = (args, { entrada, PATH = `${bin}:/bin:/usr/bin`, PARECIDOS } = {}) => {
    writeFileSync(registro, '');
    const r = spawnSync(process.execPath, [join(raiz, 'dist/cli.js'), 'feedback', ...args], {
      cwd: proyecto,
      input: entrada,
      encoding: 'utf8',
      env: { PATH, ...(PARECIDOS && { PARECIDOS }) },
    });
    return { ...r, registro: readFileSync(registro, 'utf8') };
  };
  const base = ['--tipo', 'bug', '--titulo', 'No se marca con Espacio', '--componente', 'Casilla', '--cuerpo', '-'];
  const texto = 'Al pulsar Espacio con el foco en la Casilla no cambia el estado.';

  // Crear: busca parecidos y abre con título, versión y marca.
  let r = feedback(base, { entrada: texto });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /issues\/99/);
  assert.match(r.registro, /ARGS issue list --repo cgm164\/sistema-de-diseno-accesible-intensivo --state open --search No se marca con Espacio in:title/);
  assert.match(r.registro, /ARGS issue create --repo cgm164\/sistema-de-diseno-accesible-intensivo --title \[agente\] Casilla: No se marca con Espacio --body-file -/);
  assert.ok(r.registro.includes(`<!-- feedback-agente tipo=bug version=${version} -->`));
  assert.ok(r.registro.includes(`@cgm164/sistema-diseno@${version}`));
  assert.ok(r.registro.includes(texto));

  // Parecidos: no abre, los lista y sale con 3.
  r = feedback(base, { entrada: texto, PARECIDOS: '[{"number":12,"title":"[agente] Casilla: Espacio","url":"u"}]' });
  assert.equal(r.status, 3);
  assert.match(r.stdout, /#12/);
  assert.doesNotMatch(r.registro, /issue create/);

  // --nuevo fuerza; --comentar comenta.
  assert.equal(feedback([...base, '--nuevo'], { entrada: texto }).status, 0);
  r = feedback([...base, '--comentar', '12'], { entrada: texto });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.registro, /ARGS issue comment 12 --repo cgm164\/sistema-de-diseno-accesible-intensivo --body-file -/);

  // Datos privados: no llama a gh.
  for (const malo of [`Pasa en ${proyecto}/src/App.tsx`, 'Lo vimos en App-Cliente-Secreto', 'Ver /Users/ana/x.tsx']) {
    r = feedback(base, { entrada: malo });
    assert.equal(r.status, 1, malo);
    assert.match(r.stderr, /No se abre/);
    assert.equal(r.registro, '');
  }

  // Tipo inválido.
  assert.equal(feedback(['--tipo', 'otro', '--titulo', 'x', '--cuerpo', 'y']).status, 1);

  // Sin gh: enlace rellenado y código 4.
  r = feedback(base, { entrada: texto, PATH: '/nonexistent' });
  assert.equal(r.status, 4);
  assert.match(r.stdout, /https:\/\/github\.com\/cgm164\/sistema-de-diseno-accesible-intensivo\/issues\/new\?title=%5Bagente%5D/);
});
