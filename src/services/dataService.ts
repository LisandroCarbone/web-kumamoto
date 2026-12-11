import type { Moto, Categoria } from '../types';

/** Format a price number → "$ 15.000.000" or "Consultar" */
export function formatPrice(precio: number): string {
  if (!precio || precio === 0) return 'Consultar';
  return '$ ' + precio.toLocaleString('es-AR');
}

/** Calculate monthly installment with compound interest */
export function calcCuota(
  precio: number,
  cuotas: number,
  tasaAnual: number,
  anticipoPct: number
): number {
  const capital = precio * (1 - anticipoPct / 100);
  const tasaMensual = tasaAnual / 100 / 12;
  if (tasaMensual === 0) return capital / cuotas;
  const cuota = capital * (tasaMensual * Math.pow(1 + tasaMensual, cuotas)) /
    (Math.pow(1 + tasaMensual, cuotas) - 1);
  return Math.round(cuota);
}

/** Filter motos by search query (name, slogan, description) */
export function searchMotos(motos: Moto[], query: string): Moto[] {
  const q = query.toLowerCase().trim();
  if (!q) return motos;
  return motos.filter(m =>
    m.nombre.toLowerCase().includes(q) ||
    m.slogan.toLowerCase().includes(q) ||
    m.descripcion.toLowerCase().includes(q) ||
    m.categoria.toLowerCase().includes(q)
  );
}

/** Sort motos by criteria */
export type SortOption = 'default' | 'precio-asc' | 'precio-desc' | 'nombre-asc' | 'stock';

export function sortMotos(motos: Moto[], sort: SortOption): Moto[] {
  const list = [...motos];
  switch (sort) {
    case 'precio-asc':  return list.sort((a, b) => a.precio - b.precio);
    case 'precio-desc': return list.sort((a, b) => b.precio - a.precio);
    case 'nombre-asc':  return list.sort((a, b) => a.nombre.localeCompare(b.nombre));
    case 'stock':       return list.sort((a, b) => (b.stock ? 1 : 0) - (a.stock ? 1 : 0));
    default:            return list;
  }
}

/** Get category label by id */
export function getCatLabel(categorias: Categoria[], id: string): string {
  return categorias.find(c => c.id === id)?.nombre ?? id.toUpperCase();
}

/** Spec display labels */
export const SPEC_LABELS: Record<string, string> = {
  motor: 'Motor',
  potencia: 'Potencia',
  torque: 'Torque',
  peso: 'Peso',
  tanque: 'Depósito',
  asiento: 'Altura de asiento',
  frenos: 'Frenos',
  neumaticos: 'Neumáticos',
  transmision: 'Transmisión',
};
