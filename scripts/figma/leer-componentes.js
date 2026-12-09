// Lee las componentes de UNA página de Figma: nombre, descripción y propiedades.
// Se pega en `use_figma` (solo lectura) cambiando PAGINA por el id de la página.
// Una llamada por página, todas en paralelo. Junta las salidas en un array y pásalo a
// `node scripts/sincronizar-figma.mjs componentes <archivo>`.
const PAGINA = '286:44';
const pagina = await figma.getNodeByIdAsync(PAGINA);
if (pagina?.type !== 'PAGE') return { paginaNoEncontrada: PAGINA };
await figma.setCurrentPageAsync(pagina);
const nodos = pagina.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })
  .filter((n) => n.type === 'COMPONENT_SET' || n.parent?.type !== 'COMPONENT_SET');
const componentes = nodos.map((n) => {
  const propiedades = {};
  for (const [clave, d] of Object.entries(n.componentPropertyDefinitions)) {
    const nombre = clave.replace(/#[^#]*$/, ''); // "Etiqueta#12:3" → "Etiqueta"
    propiedades[nombre] = {
      tipo: d.type,
      porDefecto: d.defaultValue,
      ...(d.variantOptions ? { valores: [...d.variantOptions] } : {}),
    };
  }
  return { nombre: n.name, id: n.id, tipo: n.type, descripcion: n.description ?? '', propiedades };
});
return { pagina: pagina.name, paginaId: pagina.id, componentes };
