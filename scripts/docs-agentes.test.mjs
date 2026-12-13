// Pruebas de la documentación para agentes. Necesitan `npm run build` antes (leen dist/docs).
//   npm run test:docs-agentes
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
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
