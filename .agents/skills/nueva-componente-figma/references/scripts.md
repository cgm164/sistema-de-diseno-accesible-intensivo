# Fragmentos de `use_figma`

Código de partida para cada paso. Sigue siempre las reglas de `figma-use`: `return` con todos los IDs creados o cambiados, `await figma.setCurrentPageAsync()` una sola vez por llamada, fuentes cargadas antes de tocar textos, colores siempre enlazados a variables.

Las fuentes del archivo son Inter `Regular`, `Semi Bold` y `Bold` (con espacio).

## Ayudantes comunes

Pégalos al principio de cada script que construya o rellene.

```js
const FONTS = ['Regular', 'Semi Bold', 'Bold'].map(style => ({ family: 'Inter', style }));
await Promise.all(FONTS.map(f => figma.loadFontAsync(f)));

// Variables y estilos por nombre (solo locales: el sistema no usa librerías remotas)
const allVars = await figma.variables.getLocalVariablesAsync();
const V = name => { const v = allVars.find(x => x.name === name); if (!v) throw new Error('Falta la variable ' + name); return v; };
const textStyles = await figma.getLocalTextStylesAsync();
const S = name => { const s = textStyles.find(x => x.name === name); if (!s) throw new Error('Falta el estilo ' + name); return s; };

const fill = (node, varName) => {
  node.fills = [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', V(varName))];
};
const stroke = (node, varName) => {
  node.strokes = [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', V(varName))];
};
const pad = (node, vVar, hVar = vVar) => {
  node.setBoundVariable('paddingTop', V(vVar)); node.setBoundVariable('paddingBottom', V(vVar));
  node.setBoundVariable('paddingLeft', V(hVar)); node.setBoundVariable('paddingRight', V(hVar));
};
const gap = (node, varName) => node.setBoundVariable('itemSpacing', V(varName));
const radius = (node, varName) => ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']
  .forEach(k => node.setBoundVariable(k, V(varName)));
const text = async (chars, styleName, colorVar, name = chars) => {
  const t = figma.createText();
  await t.setTextStyleIdAsync(S(styleName).id);
  t.characters = chars; t.name = name;
  fill(t, colorVar);
  return t;
};
// Cambia el texto de un nodo existente y, si su nombre era su texto, también el nombre
const setText = (node, chars) => { const same = node.name === node.characters; node.characters = chars; if (same) node.name = chars; };
const need = (n, what) => { if (!n) throw new Error('No encontrado: ' + what); return n; };
```

## Inspección

Solo lectura. Devuelve lo que hace falta para decidir.

```js
const NOMBRE = 'Interruptor';
const pages = figma.root.children.map(p => ({ id: p.id, name: p.name }));
const yaExiste = pages.some(p => p.name === '↳ ' + NOMBRE);
const plantillas = pages.find(p => p.name === 'Plantillas');
let plantilla = null;
if (plantillas) {
  const pg = await figma.getNodeByIdAsync(plantillas.id);
  await figma.setCurrentPageAsync(pg);
  plantilla = pg.children.find(n => n.name === 'Plantilla de ficha')?.id ?? null;
}
const vars = (await figma.variables.getLocalVariablesAsync()).map(v => v.name);
const estilos = (await figma.getLocalTextStylesAsync()).map(s => s.name);
return { pages, yaExiste, plantillaId: plantilla, vars, estilos };
```

Los iconos (`Icono/…`) están en la página `Componentes` (`0:1`): búscalos con `search_design_system` o con una lectura de esa página.

## Crear la plantilla

La plantilla ya existe: página `Plantillas`, frame «Plantilla de ficha» (creada el 4 de diciembre de 2026). Búscala por nombre en la inspección. Este script solo hace falta si alguien la borra.

Solo si no existe la página `Plantillas`. Copia la ficha de Campo de texto (`356:5` en la página `355:2`) y la vacía con huecos `‹…›`. Avisa al usuario antes de ejecutarlo: crea una página nueva en el archivo.

```js
// + ayudantes comunes (solo FONTS, setText y need)
const src = await figma.getNodeByIdAsync('355:2');
await figma.setCurrentPageAsync(src);
const ficha = need(await figma.getNodeByIdAsync('356:5'), 'ficha de Campo de texto');
if (figma.root.children.some(p => p.name === 'Plantillas')) return { error: 'Plantillas ya existe' };
const page = figma.createPage(); page.name = 'Plantillas';
const t = ficha.clone(); page.appendChild(t); t.x = 0; t.y = 0; t.name = 'Plantilla de ficha';
const sec = n => need(t.children.find(c => c.name === n), n);

// Cabecera
const cab = sec('Cabecera');
const titulo = need(cab.children.find(c => c.name === 'Título'), 'Título');
setText(need(titulo.children.find(c => c.type === 'TEXT'), 'nombre'), '‹Nombre›');
setText(need(titulo.query('FRAME[name="Estado"] TEXT').first(), 'estado'), 'Borrador · 0.1');
setText(need(cab.children.filter(c => c.type === 'TEXT')[1], 'descripción'), '‹Para qué sirve, en una frase.›');
setText(need(cab.query('FRAME[name="Nota"] TEXT').first(), 'nota'), '‹Nota opcional. Borra este bloque si no hace falta.›');

// Variantes: una fila y dos columnas vacías
const vari = sec('Variantes');
setText(vari.children.filter(c => c.type === 'TEXT')[1], '‹Resumen de variantes y estados.› Propiedades: ‹…›.');
const matriz = need(vari.children.find(c => c.name === 'Matriz'), 'Matriz');
[...matriz.children].filter(r => !['Columnas', 'Normal'].includes(r.name)).forEach(r => r.remove());
const cols = need(matriz.children.find(c => c.name === 'Columnas'), 'Columnas').children.filter(c => c.name !== 'esquina');
['‹Columna A›', '‹Columna B›'].forEach((n, i) => { cols[i].name = n; setText(cols[i].children[0], n); });
const fila = need(matriz.children.find(c => c.name === 'Normal'), 'fila'); fila.name = '‹Fila›';
setText(need(fila.query('FRAME[name="etiqueta"] TEXT').first(), 'etiqueta'), '‹Fila›');
fila.children.filter(c => c.name !== 'etiqueta').forEach((c, i) => { c.name = `‹Fila› ‹Columna ${'AB'[i]}›`; [...c.children].forEach(k => k.remove()); });

// Anatomía: lienzo sin instancia, un marcador y una fila de leyenda
const anat = need(sec('Anatomía').children.find(c => c.type === 'FRAME'), 'cuerpo anatomía');
const lienzo = need(anat.children.find(c => c.name === 'Lienzo'), 'Lienzo');
lienzo.children.filter(c => c.type === 'INSTANCE').forEach(c => c.remove());
for (const n of ['número', 'guía', 'punto']) lienzo.children.filter(c => c.name === n).slice(1).forEach(c => c.remove());
const leyenda = need(anat.children.find(c => c.name === 'Leyenda'), 'Leyenda');
[...leyenda.children].slice(1).forEach(c => c.remove());
const parte = leyenda.children[0]; parte.name = '‹Parte›';
const pt = need(parte.children.find(c => c.name === 'texto'), 'texto parte').children;
setText(pt[0], '‹Parte›'); setText(pt[1], '‹Qué es y qué regla sigue.›');

// Uso: ejemplos vacíos
const uso = need(sec('Uso').children.find(c => c.type === 'FRAME'), 'cuerpo uso');
for (const [n, frase] of [['Haz', '‹Lo que sí hay que hacer.›'], ['No hagas', '‹Lo que no hay que hacer: por qué.›']]) {
  const card = need(uso.children.find(c => c.name === n), n);
  [...need(card.children.find(c => c.name === 'ejemplo'), 'ejemplo').children].forEach(k => k.remove());
  setText(need(card.query('FRAME[name="texto"] > TEXT').first(), 'frase'), frase);
}

// Accesibilidad y código
const guia = need(sec('Accesibilidad y código').children.find(c => c.name === 'guía'), 'guía');
const card = n => need(guia.children.find(c => c.name === n), n);
setText(card('Nombre accesible').children.filter(c => c.type === 'TEXT')[1], '‹De dónde sale el nombre accesible, con un ejemplo.›');
const filas = card('Teclado').children.filter(c => c.type === 'FRAME');
filas.slice(1).forEach(f => f.remove());
filas[0].name = 'tecla · Tab';
setText(need(filas[0].query('FRAME[name="tecla"] TEXT').first(), 'tecla'), 'Tab');
setText(need(filas[0].children.find(c => c.type === 'TEXT'), 'qué hace'), '‹Qué hace.›');
setText(card('Estados').children.filter(c => c.type === 'TEXT')[1], '‹Estados y qué atributo ARIA cambia en cada uno.›');
const cod = card('En código');
setText(need(cod.query('FRAME[name="código"] TEXT').first(), 'import'), "import { ‹NombreCodigo› } from './ui'");
const ct = cod.children.filter(c => c.type === 'TEXT');
setText(ct[ct.length - 1], '‹Base› de React Aria: ‹qué resuelve›.');

return { pageId: page.id, plantillaId: t.id, secciones: t.children.map(c => c.name) };
```

Después mueve la página `Plantillas` al final, detrás de `Pantallas`, y haz una captura para que el usuario la revise.

## Crear la página y copiar la plantilla

```js
const NOMBRE = 'Interruptor';
const PLANTILLA_ID = '…'; // de la inspección
const plantilla = await figma.getNodeByIdAsync(PLANTILLA_ID);
if (plantilla?.type !== 'FRAME') return { error: 'No encuentro la plantilla' };
await figma.setCurrentPageAsync(plantilla.parent); // carga la página Plantillas antes de clonar
const pages = figma.root.children;
const docIndex = pages.findIndex(p => p.name === 'Documentación');
const page = figma.createPage(); page.name = '↳ ' + NOMBRE;
figma.root.insertChild(docIndex, page); // justo antes de Documentación
const ficha = plantilla.clone();
page.appendChild(ficha); ficha.x = 0; ficha.y = 0; ficha.name = 'Ficha del componente';
return { pageId: page.id, fichaId: ficha.id };
```

## Maestro

Construye cada variante con `figma.createComponent()` y auto layout, enlaza todo con los ayudantes y únelas con `figma.combineAsVariants(variantes, page)`. Después:

```js
set.name = NOMBRE;
set.x = 1760; set.y = 0;
set.layoutMode = 'VERTICAL'; pad(set, 'space/5'); gap(set, 'space/5'); radius(set, 'radius/card');
set.fills = [];
set.description = `${FRASE} En código: ${NOMBRE_CODIGO} (${BASE} de React Aria).`;
// Propiedades de texto y booleanas
const kEtiqueta = set.addComponentProperty('Etiqueta', 'TEXT', 'Correo electrónico');
// …enlaza cada capa: capa.componentPropertyReferences = { characters: kEtiqueta } en cada variante
return { setId: set.id, variantes: set.children.map(c => ({ id: c.id, name: c.name })) };
```

Capa de foco (en la variante `Estado=Foco`):

```js
const foco = figma.createRectangle();
foco.name = 'foco';
variante.appendChild(foco);
foco.layoutPositioning = 'ABSOLUTE';
const off = 2; // focus/offset; comprueba su valor con V('focus/offset').valuesByMode
foco.resize(variante.width + off * 2, variante.height + off * 2);
foco.x = -off; foco.y = -off;
foco.fills = [];
stroke(foco, 'color/focus');
foco.strokeAlign = 'INSIDE';
['strokeTopWeight', 'strokeBottomWeight', 'strokeLeftWeight', 'strokeRightWeight'].forEach(k => foco.setBoundVariable(k, V('focus/width')));
radius(foco, 'radius/control');
variante.clipsContent = false;
```

## Rellenar una celda de la matriz

```js
// fila y celda resueltas por nombre dentro de la Matriz
const variante = set.children.find(c => c.name === 'Variante=Principal, Estado=Foco');
const inst = variante.createInstance();
celda.appendChild(inst);
inst.setProperties({ /* 'Texto#…': 'Pagar' */ });
celda.primaryAxisAlignItems = 'CENTER';
celda.counterAxisAlignItems = 'CENTER';
```

Para añadir filas o columnas, clona la fila `‹Fila›` o la celda existente (conservan tokens) y renombra; nunca crees frames nuevos para ellas.

## Matriz con N columnas

La plantilla trae una fila y dos columnas. Clona para llegar a las que hagan falta y rellena:

```js
const columnas = need(matriz.children.find(c => c.name === 'Columnas'), 'Columnas');
let cols = columnas.children.filter(c => c.name !== 'esquina');
while (cols.length < COLS.length) { const cl = cols[cols.length - 1].clone(); columnas.appendChild(cl); cols.push(cl); }
cols.forEach((c, i) => { c.name = COLS[i]; setText(c.children[0], COLS[i]); });

const filaBase = need(matriz.children.find(c => c.name === '‹Fila›'), 'fila');
let celdas = filaBase.children.filter(c => c.name !== 'etiqueta');
while (celdas.length < COLS.length) { const cl = celdas[celdas.length - 1].clone(); filaBase.appendChild(cl); celdas.push(cl); }
const filas = [filaBase]; while (filas.length < FILAS.length) { const f = filaBase.clone(); matriz.appendChild(f); filas.push(f); }

FILAS.forEach((F, r) => {
  const fila = filas[r]; fila.name = F.nombre;
  setText(need(fila.query('FRAME[name="etiqueta"] TEXT').first(), 'etiqueta'), F.nombre);
  fila.children.filter(c => c.name !== 'etiqueta').forEach((celda, i) => {
    celda.name = `${F.nombre} ${COLS[i]}`;
    [...celda.children].forEach(k => k.remove());
    celda.primaryAxisAlignItems = 'CENTER'; celda.counterAxisAlignItems = 'CENTER';
    const inst = varianteDe(F, COLS[i]).createInstance();
    celda.appendChild(inst);
    inst.layoutSizingHorizontal = 'FILL'; // cabe en celdas estrechas
    inst.setProperties(F.props);
  });
});
```

## Marcadores de anatomía

La plantilla trae un `número`, una `guía` y un `punto`. Se clonan por parte. `arriba: true` pone el número encima (para partes de arriba); si no, debajo de la instancia.

```js
const inst = varianteCompleta.createInstance();
lienzo.insertChild(0, inst); inst.setProperties(PROPS);
const L = lienzo.absoluteBoundingBox;
const rel = n => { const b = n.absoluteBoundingBox; return { x: b.x - L.x, y: b.y - L.y, w: b.width, h: b.height }; };
const capa = name => rel(need(inst.findOne(n => n.name === name && n.visible), name));
const iB = rel(inst); const bottomY = iB.y + iB.h + 24;
const num0 = lienzo.children.find(c => c.name === 'número');
const guia0 = lienzo.children.find(c => c.name === 'guía');
const punto0 = lienzo.children.find(c => c.name === 'punto');
// MARCAS = [{ cx, ty, arriba }] con cx = centro horizontal de la capa y ty = su borde superior (arriba) o inferior (abajo)
MARCAS.forEach((m, i) => {
  const [num, guia, punto] = [num0, guia0, punto0].map(n => i === 0 ? n : n.clone());
  for (const n of [guia, punto, num]) { if (n.parent !== lienzo) lienzo.appendChild(n); n.layoutPositioning = 'ABSOLUTE'; }
  const cx = Math.round(m.cx);
  setText(num.findOne(n => n.type === 'TEXT'), String(i + 1));
  if (m.arriba) { num.x = cx - 12; num.y = 48; guia.resize(1, Math.max(1, m.ty - 72)); guia.x = cx; guia.y = 72; }
  else { num.x = cx - 12; num.y = bottomY; guia.resize(1, Math.max(1, bottomY - m.ty)); guia.x = cx; guia.y = m.ty; }
  punto.x = cx - 3; punto.y = m.ty - 3;
});
```

Numera de arriba abajo y de izquierda a derecha. La leyenda se rellena clonando su primera fila, una por parte.

## Alto de las tarjetas

En «Accesibilidad y código», después de cambiar textos o teclas:

```js
const cards = ['Nombre accesible', 'Teclado', 'Estados', 'En código'].map(card);
cards.forEach(c => { c.layoutSizingVertical = 'HUG'; });
for (const [a, b] of [[0, 1], [2, 3]]) {
  const h = Math.max(cards[a].height, cards[b].height);
  for (const i of [a, b]) { cards[i].layoutSizingVertical = 'FIXED'; cards[i].resize(cards[i].width, h); }
}
```

## Fila en Documentación

```js
const doc = figma.root.children.find(p => p.name === 'Documentación');
await figma.setCurrentPageAsync(doc);
const tabla = need(doc.findOne(n => n.type === 'FRAME' && n.name === 'Tabla de componentes'), 'Tabla de componentes');
if (tabla.children.some(c => c.name === NOMBRE)) return { error: 'la fila ya existe' };
const ultima = tabla.children[tabla.children.length - 1];
const fila = ultima.clone();
tabla.appendChild(fila);
fila.name = NOMBRE;
const celdas = fila.children.map(c => need(c.findOne(n => n.type === 'TEXT'), 'celda'));
[NOMBRE, NOMBRE_CODIGO, BASE, '↳ ' + NOMBRE].forEach((v, i) => setText(celdas[i], v));
return { filaId: fila.id };
```

## Auditoría

Solo lectura. Busca valores sin token en la página nueva. Debe devolver listas vacías.

```js
const page = await figma.getNodeByIdAsync(PAGE_ID);
await figma.setCurrentPageAsync(page);
const problemas = [];
const dentroDeInstancia = n => { for (let p = n.parent; p && p.type !== 'PAGE'; p = p.parent) if (p.type === 'INSTANCE') return true; return false; };
for (const n of page.findAll(() => true)) {
  if (dentroDeInstancia(n)) continue; // las instancias heredan del maestro, que también se revisa
  const bv = n.boundVariables ?? {};
  for (const k of ['fills', 'strokes']) {
    if (!(k in n) || !Array.isArray(n[k])) continue;
    n[k].forEach((p, i) => { if (p.type === 'SOLID' && p.visible !== false && !p.boundVariables?.color) problemas.push({ id: n.id, name: n.name, prop: `${k}[${i}]` }); });
  }
  if ('layoutMode' in n && n.layoutMode !== 'NONE') {
    for (const k of ['itemSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'])
      if (n[k] > 0 && !bv[k]) problemas.push({ id: n.id, name: n.name, prop: k });
  }
  if ('cornerRadius' in n && n.cornerRadius !== figma.mixed && n.cornerRadius > 0 && !bv.topLeftRadius)
    problemas.push({ id: n.id, name: n.name, prop: 'cornerRadius' });
  if (n.type === 'TEXT') {
    if (!n.textStyleId || n.textStyleId === figma.mixed) problemas.push({ id: n.id, name: n.name, prop: 'textStyle' });
    if (n.characters.includes('‹')) problemas.push({ id: n.id, name: n.name, prop: 'hueco sin rellenar' });
  }
}
return { total: problemas.length, problemas: problemas.slice(0, 50) };
```
