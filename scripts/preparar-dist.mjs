// Último paso del build de la librería (después de `vite build` y de generar los tipos con tsc).
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = join(import.meta.dirname, '..');
const dist = join(raiz, 'dist');

// 1. Tokens sueltos, para quien solo quiera las variables CSS: @cgm164/sistema-diseno/tokens.css
copyFileSync(join(raiz, 'src/tokens/tokens.css'), join(dist, 'tokens.css'));

// 2. tsc copia a los .d.ts los imports de solo efecto (CSS y fuente). En dist no existen: el CSS va
//    entero en estilos.css. Se quitan para que los tipos no apunten a archivos que no se publican.
const importDeEfecto = /^import ['"][^'"]+['"];\r?\n/gm;
for (const archivo of readdirSync(dist, { recursive: true, encoding: 'utf8' })) {
  if (!archivo.endsWith('.d.ts')) continue;
  const ruta = join(dist, archivo);
  writeFileSync(ruta, readFileSync(ruta, 'utf8').replace(importDeEfecto, ''));
}
