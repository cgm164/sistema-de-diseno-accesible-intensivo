// Genera src/tokens/tokens.css a partir de src/tokens/figma.json.
// Uso: npm run tokens
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = new URL('../', import.meta.url);
const figma = JSON.parse(readFileSync(new URL('src/tokens/figma.json', raiz), 'utf8'));
const salida = fileURLToPath(new URL('src/tokens/tokens.css', raiz));

const variables = figma.colecciones.flatMap((c) => c.variables.map((v) => ({ ...v, coleccion: c.nombre })));
const porNombre = new Map(variables.map((v) => [v.nombre, v]));

// Las medidas que Figma documenta en rem (space/*, font-size/*) van en rem; las opacidades
// (opacity/*), que Figma guarda en %, van sin unidad de 0 a 1; el resto, en px.
const enRem = (nombre) => nombre.startsWith('space/') || nombre.startsWith('font-size/');
const esOpacidad = (nombre) => nombre.startsWith('opacity/');
const numero = (n) => String(Number(n.toFixed(4)));

function valorCss(v) {
  if (v.alias) {
    const destino = porNombre.get(v.alias);
    if (!destino) throw new Error(`${v.nombre}: el alias «${v.alias}» no existe en figma.json`);
    return `var(${destino.css})`;
  }
  if (v.tipo === 'COLOR') return v.valor;
  if (v.tipo === 'FLOAT' && esOpacidad(v.nombre)) return numero(v.valor / 100);
  if (v.tipo === 'FLOAT') return enRem(v.nombre) ? `${numero(v.valor / 16)}rem` : `${numero(v.valor)}px`;
  throw new Error(`${v.nombre}: tipo ${v.tipo} no soportado`);
}

// "Título 1" → "titulo-1", "Pequeño" → "pequeno"
const slug = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/\s+/g, '-');

const familias = { Inter: "'Inter Variable', 'Inter', system-ui, sans-serif" };

function tamanoDeEstilo(e) {
  const enlazada = e.variables?.fontSize && porNombre.get(e.variables.fontSize);
  const coincidente = variables.find((v) => v.nombre.startsWith('font-size/') && v.valor === e.tamano);
  const variable = enlazada ?? coincidente;
  if (!variable) throw new Error(`Estilo «${e.nombre}»: ninguna variable font-size/* vale ${e.tamano}`);
  return `var(${variable.css})`;
}

const lineas = [];
lineas.push('/*');
lineas.push(' * Generado desde Figma con `npm run tokens`. No editar a mano.');
lineas.push(` * Fuente: ${figma.archivo} (exportado ${figma.exportado})`);
lineas.push(' */');
lineas.push(':root {');

for (const coleccion of figma.colecciones) {
  lineas.push(`  /* ${coleccion.nombre} (modo ${coleccion.modo}) */`);
  for (const v of coleccion.variables) {
    if (!v.css?.startsWith('--')) throw new Error(`${v.nombre}: falta el nombre CSS (codeSyntax.WEB)`);
    lineas.push(`  ${v.css}: ${valorCss(v)};`);
  }
  lineas.push('');
}

lineas.push('  /* Estilos de texto */');
for (const e of figma.estilosDeTexto) {
  const base = `--texto-${slug(e.nombre)}`;
  const familia = familias[e.familia];
  if (!familia) throw new Error(`Estilo «${e.nombre}»: familia ${e.familia} sin fuente configurada`);
  lineas.push(`  ${base}-familia: ${familia};`);
  lineas.push(`  ${base}-tamano: ${tamanoDeEstilo(e)};`);
  lineas.push(`  ${base}-peso: ${e.peso};`);
  lineas.push(`  ${base}-interlineado: ${numero(parseFloat(e.interlineado) / 100)};`);
  lineas.push(`  ${base}-espaciado: ${parseFloat(e.espaciado) === 0 ? '0' : `${numero(parseFloat(e.espaciado) / 100)}em`};`);
  lineas.push(`  ${base}-decoracion: ${e.decoracion === 'UNDERLINE' ? 'underline' : 'none'};`);
}

lineas.push('}');
writeFileSync(salida, lineas.join('\n') + '\n');
console.log(`tokens.css generado: ${variables.length} variables y ${figma.estilosDeTexto.length} estilos de texto.`);
