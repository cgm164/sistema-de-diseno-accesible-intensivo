// Datos de los fundamentos, leídos de la copia de Figma (src/tokens/figma.json).
// Las páginas de documentación no repiten ningún valor: todo sale de aquí.
import figma from '../../tokens/figma.json';

export type Ambito =
  | 'FRAME_FILL'
  | 'SHAPE_FILL'
  | 'TEXT_FILL'
  | 'STROKE_COLOR'
  | 'STROKE_FLOAT'
  | 'GAP'
  | 'WIDTH_HEIGHT'
  | 'CORNER_RADIUS'
  | 'FONT_SIZE'
  | 'OPACITY';

export interface Variable {
  nombre: string;
  tipo: 'COLOR' | 'FLOAT';
  css: string;
  valor?: string | number;
  alias?: string;
  descripcion: string;
  ambitos: Ambito[];
  coleccion: string;
  modo: string;
}

export interface EstiloDeTexto {
  nombre: string;
  descripcion: string;
  uso: string;
  familia: string;
  estilo: string;
  peso: number;
  tamano: number;
  interlineado: string;
  espaciado: string;
  decoracion: string;
  variables: { fontSize?: string };
}

export const archivoFigma = figma.archivo;
export const fechaExportacion = figma.exportado;

export const variables: Variable[] = figma.colecciones.flatMap((c) =>
  c.variables.map((v) => ({ ...(v as Omit<Variable, 'coleccion' | 'modo'>), coleccion: c.nombre, modo: c.modo })),
);

export const coleccion = (nombre: string) => variables.filter((v) => v.coleccion === nombre);
export const paleta = coleccion('Paleta');
export const roles = coleccion('Roles');
export const medidas = coleccion('Medidas');
export const estilosDeTexto = figma.estilosDeTexto as EstiloDeTexto[];

const porNombre = new Map(variables.map((v) => [v.nombre, v]));
export const variable = (nombre: string) => {
  const v = porNombre.get(nombre);
  if (!v) throw new Error(`La variable «${nombre}» no está en figma.json`);
  return v;
};

/** Cadena de alias hasta el valor final: color/action → tinta-900 → #161616 */
export function cadena(v: Variable): Variable[] {
  return v.alias ? [v, ...cadena(variable(v.alias))] : [v];
}
export const valorFinal = (v: Variable) => cadena(v).at(-1)!.valor!;
export const hex = (v: Variable) => String(valorFinal(v)).toUpperCase();
export const usoCss = (v: Variable) => `var(${v.css})`;

export function rgb(v: Variable) {
  const h = String(valorFinal(v)).slice(1);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

// ---------- Medidas ----------
export const enRem = (v: Variable) => v.nombre.startsWith('space/') || v.nombre.startsWith('font-size/');
export const px = (v: Variable) => Number(valorFinal(v));
export const rem = (n: number) => `${Number((n / 16).toFixed(4))}rem`;
export const grupoDeMedida = (prefijo: string) => medidas.filter((v) => v.nombre.startsWith(prefijo));

// ---------- Ámbitos de Figma y su equivalente en CSS ----------
export const ambitos: Record<Ambito, { figma: string; css: string }> = {
  FRAME_FILL: { figma: 'Relleno de marcos', css: 'background-color' },
  SHAPE_FILL: { figma: 'Relleno de formas', css: 'background-color, fill' },
  TEXT_FILL: { figma: 'Color de texto', css: 'color' },
  STROKE_COLOR: { figma: 'Color de trazo', css: 'border-color, outline-color' },
  STROKE_FLOAT: { figma: 'Grosor de trazo', css: 'outline-width, border-width' },
  GAP: { figma: 'Separación y relleno', css: 'gap, padding, margin' },
  WIDTH_HEIGHT: { figma: 'Ancho y alto', css: 'width, height, min-width, min-height' },
  CORNER_RADIUS: { figma: 'Radio de esquinas', css: 'border-radius' },
  FONT_SIZE: { figma: 'Tamaño de letra', css: 'font-size' },
  OPACITY: { figma: 'Opacidad', css: 'opacity' },
};

// ---------- Color: grupos, contraste y fondos ----------
export const gruposDeRoles = [
  { nombre: 'Fondos', roles: roles.filter((r) => r.nombre.startsWith('color/background/')) },
  { nombre: 'Texto', roles: roles.filter((r) => r.nombre.startsWith('color/text/')) },
  {
    nombre: 'Acción y marca',
    roles: roles.filter(
      (r) => !r.nombre.startsWith('color/background/') && !r.nombre.startsWith('color/text/') && !esEstado(r),
    ),
  },
  { nombre: 'Estado', roles: roles.filter(esEstado) },
];
function esEstado(r: Variable) {
  return r.nombre === 'color/error' || r.nombre === 'color/success';
}

/** Fondos sobre los que se usa un rol, según su descripción en Figma. */
export function fondosDe(r: Variable): Variable[] {
  const d = r.descripcion;
  const explicitos = [...d.matchAll(/(?:Sobre|encima de) (color\/[a-z/-]+[a-z])/g)].map((m) => variable(m[1]));
  if (explicitos.length) return explicitos;
  if (/Sobre page y card/.test(d)) return [variable('color/background/page'), variable('color/background/card')];
  if (/Sobre page/.test(d)) return [variable('color/background/page')];
  return [];
}

/** Roles que se usan encima de un fondo (relación inversa de fondosDe). */
export const rolesSobre = (fondo: Variable) => roles.filter((r) => fondosDe(r).some((f) => f.nombre === fondo.nombre));

/** Roles que apuntan a un color de la paleta. */
export const rolesQueUsan = (color: Variable) => roles.filter((r) => r.alias === color.nombre);

function luminancia(v: Variable) {
  const [r, g, b] = rgb(v).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: Variable, b: Variable) {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

export const esDeTexto = (r: Variable) => r.ambitos.includes('TEXT_FILL');

export interface Veredicto {
  etiqueta: string;
  cumple: boolean;
}

/** Criterios WCAG 2.2: 1.4.3 / 1.4.6 para texto, 1.4.11 para bordes e iconos. */
export function veredictos(r: Variable, ratio: number): Veredicto[] {
  if (!esDeTexto(r)) return [{ etiqueta: 'No texto ≥ 3:1', cumple: ratio >= 3 }];
  return [
    { etiqueta: 'AA texto', cumple: ratio >= 4.5 },
    { etiqueta: 'AA grande', cumple: ratio >= 3 },
    { etiqueta: 'AAA texto', cumple: ratio >= 7 },
  ];
}

export const formatoRatio = (n: number) => `${n.toFixed(1).replace('.', ',')}:1`;

// ---------- Tipografía ----------
/** "Título 1" → "titulo-1", igual que scripts/tokens.mjs */
export const slug = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/\s+/g, '-');

export const propiedadesDeTexto = [
  { sufijo: 'familia', css: 'font-family' },
  { sufijo: 'tamano', css: 'font-size' },
  { sufijo: 'peso', css: 'font-weight' },
  { sufijo: 'interlineado', css: 'line-height' },
  { sufijo: 'espaciado', css: 'letter-spacing' },
  { sufijo: 'decoracion', css: 'text-decoration' },
] as const;

export const tokenDeTexto = (e: EstiloDeTexto, sufijo: string) => `--texto-${slug(e.nombre)}-${sufijo}`;

/** Estilo en línea que aplica un estilo de texto usando solo sus tokens. */
export function cssDeEstilo(e: EstiloDeTexto) {
  const t = (s: string) => `var(${tokenDeTexto(e, s)})`;
  return {
    fontFamily: t('familia'),
    fontSize: t('tamano'),
    fontWeight: t('peso'),
    lineHeight: t('interlineado'),
    letterSpacing: t('espaciado'),
    textDecoration: t('decoracion'),
  };
}

/** Variable font-size/* del estilo: la enlazada en Figma o la que coincide en valor. */
export function tamanoDeEstilo(e: EstiloDeTexto) {
  const enlazada = e.variables.fontSize ? variable(e.variables.fontSize) : undefined;
  const coincidente = medidas.find((v) => v.nombre.startsWith('font-size/') && v.valor === e.tamano);
  return { variable: enlazada ?? coincidente, enlazadaEnFigma: Boolean(enlazada) };
}
