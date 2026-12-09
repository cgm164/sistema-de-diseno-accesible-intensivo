// Compara lo que hay en Figma con el repositorio y dice qué ha cambiado.
// Lo usa la tarea diaria de sincronización (skill /sincronizar-figma), pero también se
// puede ejecutar a mano.
//
//   node scripts/sincronizar-figma.mjs fundamentos <crudo.json> [--escribir]
//   node scripts/sincronizar-figma.mjs componentes <crudo.json> [--escribir]
//   node scripts/sincronizar-figma.mjs contraste
//
// <crudo.json> es la salida de scripts/figma/leer-fundamentos.js o, para componentes,
// un array con la salida de scripts/figma/leer-componentes.js de cada página.
// Sin --escribir solo informa. Con --escribir actualiza src/tokens/figma.json o
// src/ui/figma-componentes.json. Imprime un informe en JSON por la salida estándar.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = new URL('../', import.meta.url);
const ruta = (r) => fileURLToPath(new URL(r, raiz));
const leer = (r) => JSON.parse(readFileSync(r, 'utf8'));
const hoy = () => new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD en hora local
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const NIVELES = ['ninguno', 'patch', 'minor', 'major'];
const masAlto = (a, b) => (NIVELES.indexOf(a) >= NIVELES.indexOf(b) ? a : b);

const [, , orden, archivo, ...banderas] = process.argv;
const escribir = banderas.includes('--escribir');

// ---------------------------------------------------------------------------
// Fundamentos: variables y estilos de texto → src/tokens/figma.json
// ---------------------------------------------------------------------------

const PESOS = { Thin: 100, 'Extra Light': 200, Light: 300, Regular: 400, Medium: 500, 'Semi Bold': 600, Bold: 700, 'Extra Bold': 800, Black: 900 };
// "120.00000476837158%" → "120%"; "-2%" → "-2%"
const porcentaje = (s) => (s.endsWith('%') ? `${Number(parseFloat(s).toFixed(2))}%` : s);
// Figma devuelve codeSyntax.WEB como "var(--x)"; en figma.json se guarda "--x".
const nombreCss = (s) => (s ? s.replace(/^var\((.*)\)$/, '$1') : s);

function normalizarFundamentos(crudo) {
  return {
    colecciones: crudo.colecciones.map((c) => ({
      nombre: c.nombre,
      modo: c.modo,
      modos: c.modos ?? 1,
      variables: c.variables.map((v) => {
        const { nombre, tipo, css, alias, valor, descripcion, ambitos } = v;
        return { nombre, tipo, css: nombreCss(css), ...(alias !== undefined ? { alias } : { valor }), descripcion, ambitos };
      }),
    })),
    estilosDeTexto: crudo.estilosDeTexto.map((e) => ({
      nombre: e.nombre,
      descripcion: e.descripcion,
      familia: e.familia,
      estilo: e.estilo,
      peso: PESOS[e.estilo] ?? null,
      tamano: e.tamano,
      interlineado: porcentaje(e.interlineado),
      espaciado: porcentaje(e.espaciado),
      decoracion: e.decoracion,
      variables: e.variables ?? {},
    })),
  };
}

// Mantiene el orden del archivo actual y añade al final lo nuevo, para que el diff sea mínimo.
function ordenarComo(actual, nuevo, clave = 'nombre') {
  const posicion = new Map(actual.map((x, i) => [x[clave], i]));
  return [...nuevo].sort((a, b) => (posicion.get(a[clave]) ?? Infinity) - (posicion.get(b[clave]) ?? Infinity));
}

function compararLista(tipoElemento, actual, nuevo, campos) {
  const cambios = [];
  const antes = new Map(actual.map((x) => [x.nombre, x]));
  const despues = new Map(nuevo.map((x) => [x.nombre, x]));
  for (const [nombre, x] of despues) {
    const previo = antes.get(nombre);
    if (!previo) {
      cambios.push({ tipo: 'añadido', elemento: tipoElemento, nombre, nivel: 'minor' });
      continue;
    }
    for (const campo of campos) {
      if (igual(previo[campo], x[campo])) continue;
      // Cambiar el nombre CSS o el tipo rompe a quien usa la variable.
      const rompe = campo === 'css' || campo === 'tipo';
      const soloDocumentacion = campo === 'descripcion' || campo === 'ambitos';
      cambios.push({
        tipo: 'cambiado', elemento: tipoElemento, nombre, campo, antes: previo[campo], despues: x[campo],
        nivel: rompe ? 'major' : soloDocumentacion ? 'ninguno' : 'patch',
      });
    }
  }
  for (const nombre of antes.keys()) {
    if (!despues.has(nombre)) cambios.push({ tipo: 'eliminado', elemento: tipoElemento, nombre, nivel: 'major' });
  }
  return cambios;
}

function fundamentos() {
  const destino = ruta('src/tokens/figma.json');
  const actual = leer(destino);
  const figma = normalizarFundamentos(leer(archivo));
  const avisos = [];

  for (const c of figma.colecciones) {
    if (c.modos > 1) avisos.push(`La colección «${c.nombre}» tiene ${c.modos} modos; el código solo usa el primero («${c.modo}»).`);
    for (const v of c.variables) if (!v.css?.startsWith('--')) avisos.push(`${v.nombre}: falta codeSyntax.WEB en Figma.`);
  }

  const cambios = [];
  const colecciones = ordenarComo(actual.colecciones, figma.colecciones).map((c) => {
    const previa = actual.colecciones.find((x) => x.nombre === c.nombre);
    if (!previa) cambios.push({ tipo: 'añadido', elemento: 'colección', nombre: c.nombre, nivel: 'minor' });
    else if (previa.modo !== c.modo) cambios.push({ tipo: 'cambiado', elemento: 'colección', nombre: c.nombre, campo: 'modo', antes: previa.modo, despues: c.modo, nivel: 'ninguno' });
    const variablesPrevias = previa?.variables ?? [];
    cambios.push(...compararLista('variable', variablesPrevias, c.variables, ['tipo', 'css', 'alias', 'valor', 'descripcion', 'ambitos']));
    return { nombre: c.nombre, modo: c.modo, variables: ordenarComo(variablesPrevias, c.variables) };
  });
  for (const c of actual.colecciones) {
    if (!figma.colecciones.some((x) => x.nombre === c.nombre)) {
      cambios.push({ tipo: 'eliminado', elemento: 'colección', nombre: c.nombre, nivel: 'major' });
      for (const v of c.variables) cambios.push({ tipo: 'eliminado', elemento: 'variable', nombre: v.nombre, nivel: 'major' });
    }
  }
  // Una variable que solo cambia de colección no es un alta y una baja.
  for (const alta of cambios.filter((x) => x.tipo === 'añadido' && x.elemento === 'variable')) {
    const baja = cambios.find((x) => x.tipo === 'eliminado' && x.elemento === 'variable' && x.nombre === alta.nombre);
    if (baja) {
      cambios.splice(cambios.indexOf(baja), 1);
      Object.assign(alta, { tipo: 'cambiado', campo: 'colección', nivel: 'ninguno' });
    }
  }

  // "uso" no existe en Figma: se escribe a mano en el repositorio y se conserva.
  const estilos = ordenarComo(actual.estilosDeTexto, figma.estilosDeTexto).map((e) => {
    const previo = actual.estilosDeTexto.find((x) => x.nombre === e.nombre);
    if (e.peso === null) avisos.push(`Estilo «${e.nombre}»: el estilo de fuente «${e.estilo}» no tiene peso conocido.`);
    if (!previo) avisos.push(`Estilo nuevo «${e.nombre}»: escribe a mano su campo "uso" en figma.json.`);
    const { nombre, descripcion, ...resto } = e;
    return { nombre, descripcion, uso: previo?.uso ?? '', ...resto };
  });
  cambios.push(...compararLista('estilo de texto', actual.estilosDeTexto, estilos,
    ['descripcion', 'familia', 'estilo', 'peso', 'tamano', 'interlineado', 'espaciado', 'decoracion', 'variables']));

  const hayCambios = cambios.length > 0;
  const nuevo = { archivo: actual.archivo, exportado: hayCambios ? hoy() : actual.exportado, colecciones, estilosDeTexto: estilos };
  if (escribir && hayCambios) writeFileSync(destino, formatearFigmaJson(nuevo));

  const contraste = revisarContraste(actual, nuevo);
  informar({ cambios, avisos, contraste, escrito: escribir && hayCambios });
}

// Mismo formato que el figma.json de siempre: un objeto por línea en las listas.
function formatearFigmaJson(d) {
  // { "a": 1, "b": ["X", "Y"], "c": {} }: el estilo con espacios de siempre.
  const linea = (v) => {
    if (Array.isArray(v)) return `[${v.map(linea).join(', ')}]`;
    if (v && typeof v === 'object') {
      const pares = Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${linea(x)}`);
      return pares.length ? `{ ${pares.join(', ')} }` : '{}';
    }
    return JSON.stringify(v);
  };
  const out = [];
  out.push('{');
  out.push(`  "archivo": ${JSON.stringify(d.archivo)},`);
  out.push(`  "exportado": ${JSON.stringify(d.exportado)},`);
  out.push('  "colecciones": [');
  d.colecciones.forEach((c, i) => {
    out.push('    {');
    out.push(`      "nombre": ${JSON.stringify(c.nombre)},`);
    out.push(`      "modo": ${JSON.stringify(c.modo)},`);
    out.push('      "variables": [');
    c.variables.forEach((v, j) => out.push(`        ${linea(v)}${j < c.variables.length - 1 ? ',' : ''}`));
    out.push('      ]');
    out.push(`    }${i < d.colecciones.length - 1 ? ',' : ''}`);
  });
  out.push('  ],');
  out.push('  "estilosDeTexto": [');
  d.estilosDeTexto.forEach((e, i) => out.push(`    ${linea(e)}${i < d.estilosDeTexto.length - 1 ? ',' : ''}`));
  out.push('  ]');
  out.push('}');
  return out.join('\n') + '\n';
}

// ---------------------------------------------------------------------------
// Contraste de los roles de color (WCAG 2.2: 1.4.3 texto, 1.4.11 no texto)
// ---------------------------------------------------------------------------

const FONDOS = ['color/background/page', 'color/background/card'];
const PARES = [
  ...['color/text/primary', 'color/text/secondary', 'color/text/tertiary', 'color/action'].flatMap((t) => FONDOS.map((f) => [t, f, 4.5])),
  ...['color/brand', 'color/focus', 'color/border'].flatMap((t) => FONDOS.map((f) => [t, f, 3])),
  ['color/on-action', 'color/action', 4.5],
  ['color/error', 'color/background/error', 4.5],
  ['color/success', 'color/background/success', 4.5],
];

function resolverColor(datos, nombre) {
  const variables = datos.colecciones.flatMap((c) => c.variables);
  let v = variables.find((x) => x.nombre === nombre);
  for (let i = 0; v?.alias && i < 10; i++) v = variables.find((x) => x.nombre === v.alias);
  return v?.valor ?? null;
}

function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return Math.round(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100;
}

function evaluar(datos) {
  return PARES.map(([texto, fondo, minimo]) => {
    const a = resolverColor(datos, texto);
    const b = resolverColor(datos, fondo);
    if (!a || !b) return { texto, fondo, minimo, ratio: null };
    const r = ratio(a, b);
    return { texto, fondo, minimo, ratio: r, cumple: r >= minimo };
  });
}

// Bloquea solo lo que empeora: un par que cumplía y deja de cumplir. Lo que ya fallaba se avisa.
function revisarContraste(antes, despues) {
  const previos = new Map(evaluar(antes).map((p) => [`${p.texto}|${p.fondo}`, p]));
  const pares = evaluar(despues).map((p) => {
    const previo = previos.get(`${p.texto}|${p.fondo}`);
    return { ...p, antes: previo?.ratio ?? null, empeora: previo?.cumple === true && p.cumple === false };
  });
  const roles = despues.colecciones.flatMap((c) => c.variables).filter((v) => v.tipo === 'COLOR' && v.nombre.startsWith('color/'));
  const sinPar = roles.map((v) => v.nombre).filter((n) => !PARES.some(([t, f]) => t === n || f === n));
  return {
    bloquea: pares.some((p) => p.empeora),
    regresiones: pares.filter((p) => p.empeora),
    yaFallaban: pares.filter((p) => p.cumple === false && !p.empeora),
    rolesSinPar: sinPar,
    pares,
  };
}

// ---------------------------------------------------------------------------
// Componentes: propiedades de las componentes de Figma → src/ui/figma-componentes.json
// ---------------------------------------------------------------------------

// "… En código: CampoTexto (TextField de React Aria)." → "CampoTexto"
const nombreEnCodigo = (descripcion) => descripcion.match(/En código:\s*([A-ZÁÉÍÓÚÑ][\wÁÉÍÓÚÑáéíóúñ]*)/)?.[1] ?? null;
const estaEnCodigo = (codigo) => Boolean(codigo) && existsSync(ruta(`src/ui/${codigo}/${codigo}.tsx`));

function componentes() {
  const destino = ruta('src/ui/figma-componentes.json');
  const actual = existsSync(destino) ? leer(destino) : { archivo: '', exportado: '', componentes: [] };
  const paginas = leer(archivo);
  const lista = paginas.flatMap((p) => {
    if (p.paginaNoEncontrada) throw new Error(`Página no encontrada en Figma: ${p.paginaNoEncontrada}`);
    return p.componentes.map((c) => ({
      nombre: c.nombre, id: c.id, pagina: p.pagina, tipo: c.tipo,
      codigo: nombreEnCodigo(c.descripcion) ?? actual.componentes.find((x) => x.nombre === c.nombre)?.codigo ?? null,
      descripcion: c.descripcion, propiedades: c.propiedades,
    }));
  });
  // El id de Figma identifica la componente aunque cambie de nombre.
  const previoDe = (c) => actual.componentes.find((x) => x.id === c.id) ?? actual.componentes.find((x) => x.nombre === c.nombre);

  const cambios = [];
  for (const c of lista) {
    const previo = previoDe(c);
    const enCodigo = estaEnCodigo(c.codigo);
    // Lo que no está en código solo actualiza la foto de Figma: no hace falta versión.
    const nivelSi = (n) => (enCodigo ? n : 'ninguno');
    const base = { elemento: 'componente', nombre: c.nombre, codigo: c.codigo, enCodigo };
    if (!previo) {
      // Los iconos no son componentes de código: se anotan en la foto y nada más.
      const esIcono = c.nombre.startsWith('Icono/');
      cambios.push({ ...base, tipo: 'añadido', nivel: 'ninguno', nueva: !esIcono });
      continue;
    }
    if (previo.nombre !== c.nombre) cambios.push({ ...base, tipo: 'renombrado', antes: previo.nombre, despues: c.nombre, nivel: nivelSi('major') });
    if (previo.descripcion !== c.descripcion) cambios.push({ ...base, tipo: 'cambiado', campo: 'descripcion', nivel: 'ninguno' });
    for (const [prop, d] of Object.entries(c.propiedades)) {
      const p = previo.propiedades[prop];
      if (!p) { cambios.push({ ...base, tipo: 'añadido', propiedad: prop, despues: d, nivel: nivelSi('minor') }); continue; }
      if (p.tipo !== d.tipo) cambios.push({ ...base, tipo: 'cambiado', propiedad: prop, campo: 'tipo', antes: p.tipo, despues: d.tipo, nivel: nivelSi('major') });
      if (!igual(p.porDefecto, d.porDefecto)) cambios.push({ ...base, tipo: 'cambiado', propiedad: prop, campo: 'porDefecto', antes: p.porDefecto, despues: d.porDefecto, nivel: nivelSi('patch') });
      const quitados = (p.valores ?? []).filter((v) => !(d.valores ?? []).includes(v));
      const puestos = (d.valores ?? []).filter((v) => !(p.valores ?? []).includes(v));
      if (puestos.length) cambios.push({ ...base, tipo: 'añadido', propiedad: prop, campo: 'valores', despues: puestos, nivel: nivelSi('minor') });
      if (quitados.length) cambios.push({ ...base, tipo: 'eliminado', propiedad: prop, campo: 'valores', antes: quitados, nivel: nivelSi('major') });
    }
    for (const prop of Object.keys(previo.propiedades)) {
      if (!(prop in c.propiedades)) cambios.push({ ...base, tipo: 'eliminado', propiedad: prop, nivel: nivelSi('major') });
    }
  }
  for (const previo of actual.componentes) {
    if (!lista.some((c) => c.id === previo.id || c.nombre === previo.nombre)) {
      const enCodigo = estaEnCodigo(previo.codigo);
      cambios.push({ elemento: 'componente', nombre: previo.nombre, codigo: previo.codigo, enCodigo, tipo: 'eliminado', nivel: enCodigo ? 'major' : 'ninguno' });
    }
  }

  const hayCambios = cambios.length > 0 || !existsSync(destino);
  const nuevo = {
    archivo: 'https://www.figma.com/design/cG4LQeErHQzHR46VSAhTt2',
    exportado: hayCambios ? hoy() : actual.exportado,
    componentes: ordenarComo(actual.componentes, lista),
  };
  if (escribir && hayCambios) writeFileSync(destino, JSON.stringify(nuevo, null, 2) + '\n');
  informar({ cambios, avisos: [], escrito: escribir && hayCambios });
}

// ---------------------------------------------------------------------------

function informar({ cambios, avisos, contraste, escrito }) {
  const nivel = cambios.reduce((n, c) => masAlto(n, c.nivel), 'ninguno');
  // Autónomo: nada que rompa (major), ninguna componente nueva y ningún contraste que empeore.
  const motivosParaEsperar = [];
  if (nivel === 'major') motivosParaEsperar.push('Hay cambios que rompen (major): eliminaciones, renombrados o cambios de tipo.');
  if (cambios.some((c) => c.nueva)) motivosParaEsperar.push('Hay componentes nuevas en Figma: van en su propia PR, que no se fusiona sola.');
  if (contraste?.bloquea) motivosParaEsperar.push('Algún par de colores deja de cumplir el contraste mínimo de WCAG 2.2 AA.');
  const salida = { hayCambios: cambios.length > 0, nivel, autonomo: motivosParaEsperar.length === 0, motivosParaEsperar, escrito, cambios, avisos };
  if (contraste) salida.contraste = { bloquea: contraste.bloquea, regresiones: contraste.regresiones, yaFallaban: contraste.yaFallaban, rolesSinPar: contraste.rolesSinPar };
  console.log(JSON.stringify(salida, null, 2));
}

if (orden === 'fundamentos' && archivo) fundamentos();
else if (orden === 'componentes' && archivo) componentes();
else if (orden === 'contraste') {
  const datos = leer(ruta('src/tokens/figma.json'));
  console.log(JSON.stringify(revisarContraste(datos, datos), null, 2));
} else {
  console.error('Uso: node scripts/sincronizar-figma.mjs fundamentos|componentes <crudo.json> [--escribir]\n     node scripts/sincronizar-figma.mjs contraste');
  process.exit(1);
}
