// Lee de Figma las variables locales y los estilos de texto, en crudo.
// Se pega tal cual en `use_figma` (solo lectura). Su salida se guarda en un .json
// y se pasa a `node scripts/sincronizar-figma.mjs fundamentos <archivo>`.
const colecciones = await figma.variables.getLocalVariableCollectionsAsync();
const variables = await figma.variables.getLocalVariablesAsync();
const porId = new Map(variables.map((v) => [v.id, v]));
const hex = ({ r, g, b, a }) => {
  const h = (x) => Math.round(x * 255).toString(16).padStart(2, '0');
  return '#' + h(r) + h(g) + h(b) + (a !== undefined && a < 1 ? h(a) : '');
};
const salida = { colecciones: [], estilosDeTexto: [] };
for (const c of colecciones) {
  const modo = c.modes[0];
  const vars = c.variableIds.map((id) => porId.get(id)).filter(Boolean).map((v) => {
    const valor = v.valuesByMode[modo.modeId];
    const base = { nombre: v.name, tipo: v.resolvedType, css: v.codeSyntax?.WEB ?? null };
    if (valor && typeof valor === 'object' && valor.type === 'VARIABLE_ALIAS') base.alias = porId.get(valor.id)?.name ?? valor.id;
    else base.valor = v.resolvedType === 'COLOR' ? hex(valor) : valor;
    return { ...base, descripcion: v.description ?? '', ambitos: v.scopes.includes('ALL_SCOPES') ? [] : [...v.scopes] };
  });
  salida.colecciones.push({ nombre: c.name, modo: modo.name, modos: c.modes.length, variables: vars });
}
const pct = (u) => (u.unit === 'PERCENT' ? `${u.value}%` : u.unit === 'PIXELS' ? `${u.value}px` : 'AUTO');
for (const e of await figma.getLocalTextStylesAsync()) {
  const enlazadas = {};
  for (const [k, alias] of Object.entries(e.boundVariables ?? {})) enlazadas[k] = porId.get(alias.id)?.name ?? alias.id;
  salida.estilosDeTexto.push({
    nombre: e.name, descripcion: e.description ?? '', familia: e.fontName.family, estilo: e.fontName.style,
    tamano: e.fontSize, interlineado: pct(e.lineHeight), espaciado: pct(e.letterSpacing),
    decoracion: e.textDecoration, variables: enlazadas,
  });
}
return salida;
