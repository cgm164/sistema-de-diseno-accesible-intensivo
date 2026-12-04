/** Contrato de accesibilidad de una componente. Ver la skill /nueva-componente-codigo. */
export interface Contrato {
  patron: { nombre: string; url: string };
  ejemplos: { nombre: string; url: string }[];
  base: string;
  nombreAccesible: string;
  descripcion?: string;
  teclado: { tecla: string; accion: string; fuente: string }[];
  atributos: { estado: string; elemento: string; atributo: string; valor: string }[];
  foco: string[];
  /** prueba: nombre de la historia que lo cubre, o «Revisión manual». */
  criterios: { id: string; nombre: string; como: string; prueba: string }[];
  manual: string[];
}
