#!/usr/bin/env node
// CLI de @cgm164/sistema-diseno para quien la usa. Se publica como dist/cli.js.
//
//   npx sistema-diseno agentes               escribe o actualiza el bloque del sistema en AGENTS.md
//   npx sistema-diseno docs list             índice: componentes, fundamentos y tokens
//   npx sistema-diseno docs show <nombre>    ficha completa de una componente o fundamento
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const PAQUETE = '@cgm164/sistema-diseno';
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
- Si falta una componente, no la improvises: avisa.
${FIN}`;

const [orden, sub, nombre] = process.argv.slice(2);

if (orden === 'agentes') agentes();
else if (orden === 'docs' && sub === 'list') process.stdout.write(leer('index.md'));
else if (orden === 'docs' && sub === 'show' && nombre) process.stdout.write(leer(buscar(nombre)));
else {
  console.log(`Uso:
  npx sistema-diseno agentes [--claude]    añade o actualiza el bloque del sistema en AGENTS.md
  npx sistema-diseno docs list             índice de la documentación
  npx sistema-diseno docs show <nombre>    ficha de una componente (Casilla) o fundamento (Roles, tokens)`);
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
