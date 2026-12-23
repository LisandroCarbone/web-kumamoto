/** Junta lo guardado en la web con lo que dice la planilla. La planilla manda. */
import type { Categoria, Combo, Moto } from '../types';
import { clave, type Planilla, type Precio } from './planilla';

const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const idCategoria = (texto: string, categorias: Categoria[]) =>
  categorias.find(c => clave(c.id) === clave(texto) || clave(c.nombre) === clave(texto))?.id ?? slug(texto);

function aplicar(m: Moto, v: Precio, categorias: Categoria[]): Moto {
  return {
    ...m,
    precio: v.contado ?? 0,
    precioPatentada: v.patentada ?? undefined,
    publicada: v.ocultar === undefined ? m.publicada : !v.ocultar,
    stock: v.sinStock === undefined ? m.stock : !v.sinStock,
    planHonda: v.planHonda ?? m.planHonda,
    tasaCero: v.tasaCero ?? m.tasaCero,
    categoria: v.categoria ? idCategoria(v.categoria, categorias) : m.categoria,
    cilindrada: v.cilindrada ?? m.cilindrada,
    descripcion: v.descripcion ?? m.descripcion,
    ...(v.fotos.length ? { imagen: v.fotos[0], imagenes: v.fotos } : {}),
  };
}

/** Motos guardadas + las que Fede haya agregado como fila nueva (necesitan la columna Categoría). */
export function motosConPlanilla(guardadas: Moto[], categorias: Categoria[], p: Planilla): Moto[] {
  const usadas = new Set<string>();
  const conocidas = guardadas.map(m => {
    const v = p.precios.get(clave(m.nombre));
    if (!v) return p.remota ? { ...m, precio: 0, precioPatentada: undefined } : m;
    usadas.add(clave(m.nombre));
    return aplicar(m, v, categorias);
  });
  const nuevas = [...p.precios].filter(([k, v]) => !usadas.has(k) && v.categoria).map(([, v]) => aplicar({
    id: slug(v.nombre), nombre: v.nombre, categoria: '', precio: 0, imagen: '', slogan: '', descripcion: '',
    specs: {}, colores: [], stock: true, nuevo: true, destacado: false,
  }, v, categorias));
  return [...conocidas, ...nuevas];
}

/** Combos guardados + los nuevos de la planilla (necesitan la columna "Qué incluye"). */
export function combosConPlanilla(guardados: Combo[], p: Planilla): Combo[] {
  const usados = new Set<string>();
  const conocidos = guardados.map(c => {
    const v = p.combos.get(clave(c.nombre));
    if (!v) return c;
    usados.add(clave(c.nombre));
    return {
      ...c,
      items: v.items.length ? v.items : c.items,
      publicado: v.ocultar === undefined ? c.publicado : !v.ocultar,
      foto: v.fotos[0] ?? c.foto,
    };
  });
  const nuevos = [...p.combos].filter(([k, v]) => !usados.has(k) && v.items.length)
    .map(([, v]) => ({ id: slug(v.nombre), nombre: v.nombre, items: v.items, foto: v.fotos[0], publicado: !v.ocultar }));
  return [...conocidos, ...nuevos];
}
