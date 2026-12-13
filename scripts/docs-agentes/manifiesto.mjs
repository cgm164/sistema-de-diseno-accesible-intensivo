// Lee el manifiesto de componentes que genera `storybook build` (manifests/components.json) y lo
// normaliza. Storybook avisa de que su esquema no es API pública: aquí se aceptan las dos formas
// conocidas (react-docgen y react-component-meta, en línea o partido con $ref) y, si cambia,
// se falla con un mensaje claro en vez de publicar docs vacías.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const leerJson = (ruta) => JSON.parse(readFileSync(ruta, 'utf8'));

/** Sigue los { $ref: 'ruta.json#/puntero' } relativos al archivo donde aparecen. */
function resolver(valor, base, cache) {
  if (Array.isArray(valor)) return valor.map((v) => resolver(v, base, cache));
  if (!valor || typeof valor !== 'object') return valor;
  if (typeof valor.$ref === 'string') {
    const [archivo, puntero = ''] = valor.$ref.split('#');
    const ruta = join(dirname(base), archivo);
    if (!cache.has(ruta)) cache.set(ruta, leerJson(ruta));
    let destino = cache.get(ruta);
    for (const parte of puntero.split('/').filter(Boolean)) destino = destino?.[decodeURIComponent(parte)];
    if (destino === undefined) throw new Error(`Manifiesto de Storybook: no encuentro ${valor.$ref}`);
    return resolver(destino, ruta, cache);
  }
  return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, resolver(v, base, cache)]));
}

const fallo = (msg) => {
  throw new Error(
    `Manifiesto de Storybook: ${msg}. Puede que Storybook haya cambiado su formato; ` +
      'revisa scripts/docs-agentes/manifiesto.mjs.',
  );
};

/** Una prop normalizada, venga de react-docgen o de react-component-meta. */
function normalizarProp(nombre, p) {
  const tipo = p.type?.name ?? p.tsType?.raw ?? p.tsType?.name ?? '';
  const defecto = p.defaultValue?.value;
  const padre = p.parent?.fileName ?? '';
  return {
    nombre,
    tipo,
    requerida: Boolean(p.required),
    porDefecto: defecto === undefined || defecto === null ? undefined : String(defecto),
    descripcion: (p.description ?? '').trim(),
    // Propia si se declara en src/; si no, viene de la librería base (React Aria).
    propia: !padre || padre.startsWith('src/'),
    origen: p.parent?.name,
  };
}

/** Quita de un fragmento los atributos que solo existen para Storybook (fn(), mocks…). */
function limpiarFragmento(historia) {
  if (Array.isArray(historia.template)) {
    return historia.template
      .map((t) => (typeof t === 'string' ? t : /\bfn\(/.test(t.text ?? '') ? '' : (t.text ?? '')))
      .join('');
  }
  return historia.snippet.replace(/\s+\w+=\{fn\(\)\}/g, '');
}

/**
 * Si un fragmento usa una componente auxiliar declarada en el archivo de historias
 * (render: () => <OpcionesDeRegalo />), Storybook solo da la llamada. Se añade su código, con las
 * constantes de primer nivel que use y los hooks de React que necesite, para que el ejemplo se entienda solo.
 */
function conAuxiliares(codigo, fuente, exportadas) {
  const declaraciones = new Map();
  const declaracion =
    /^(?:\/\*\*(?:(?!\*\/)[\s\S])*\*\/\n)?(?:function (\w+)\b[\s\S]*?^\}|const (\w+) = (?:[^\n]*;|[[{(]\n[\s\S]*?^[\]})];))$/gm;
  for (const m of fuente.matchAll(declaracion)) {
    const nombre = m[1] ?? m[2];
    if (nombre !== 'meta') declaraciones.set(nombre, m[0]);
  }
  const incluidas = [];
  const pendientes = [...codigo.matchAll(/<([A-Z]\w*)/g)].map((m) => m[1]).filter((n) => !exportadas.has(n));
  while (pendientes.length) {
    const nombre = pendientes.shift();
    const decl = declaraciones.get(nombre);
    if (!decl || incluidas.includes(decl)) continue;
    incluidas.unshift(decl);
    for (const [otro] of declaraciones) if (new RegExp(`\\b${otro}\\b`).test(decl) && otro !== nombre) pendientes.push(otro);
  }
  if (!incluidas.length) return codigo;
  const hooks = [...new Set([...incluidas.join('\n').matchAll(/\b(use[A-Z]\w*)\s*[<(]/g)].map((m) => m[1]))];
  const cabecera = hooks.length ? `import { ${hooks.join(', ')} } from 'react';\n\n` : '';
  return `${cabecera}${incluidas.join('\n\n')}\n\n${codigo}`;
}

/**
 * Devuelve un Map nombre de componente → { descripcion, props, historias }.
 * @param {string} dir carpeta de salida de `storybook build`
 * @param {{ raiz: string, exportadas: string[] }} proyecto
 */
export function leerManifiesto(dir, { raiz, exportadas }) {
  const ruta = join(dir, 'manifests/components.json');
  if (!existsSync(ruta)) fallo(`no existe ${ruta}; ejecuta antes \`storybook build\``);
  const crudo = leerJson(ruta);
  if (!crudo.components || typeof crudo.components !== 'object') fallo('falta «components»');

  const componentes = new Map();
  for (const entrada of Object.values(crudo.components)) {
    const c = resolver(entrada, ruta, new Map());
    if (typeof c.name !== 'string') fallo(`una componente no tiene «name» (${c.id})`);

    const docgen = c.docgen ?? c;
    const meta = docgen.reactComponentMeta ?? docgen.reactDocgen;
    if (!meta?.props) fallo(`«${c.name}» no tiene props (ni reactComponentMeta ni reactDocgen)`);

    const fuenteHistorias = c.stories?.stories ?? c.stories;
    const historias = Object.values(fuenteHistorias ?? {});
    if (!historias.length || historias.some((h) => typeof h.snippet !== 'string')) {
      fallo(`«${c.name}» no tiene historias con «snippet»`);
    }

    const rutaHistorias = c.path ?? c.stories?.path;
    const fuente = rutaHistorias ? readFileSync(join(raiz, rutaHistorias), 'utf8') : '';
    const publicas = new Set(exportadas);
    componentes.set(c.name, {
      descripcion: (c.description ?? meta.description ?? '').trim(),
      props: Object.entries(meta.props).map(([n, p]) => normalizarProp(n, p)),
      historias: historias.map((h) => ({
        id: h.id,
        nombre: h.name,
        codigo: conAuxiliares(limpiarFragmento(h).trim(), fuente, publicas),
      })),
    });
  }
  return componentes;
}
