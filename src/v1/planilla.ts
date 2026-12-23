/** Lo del día a día sale de la planilla de Fede: precios, cuotas, plan de ahorro, combos,
 *  y también qué se ve, qué no tiene stock, las etiquetas, las fotos y las altas.
 *  Con `planillaId` en sitio.json lee la hoja de Google; si no, los CSV de ejemplo de /data/planilla. */

/** Una fila de la hoja Precios. Los campos sin dato quedan en `undefined` y manda lo guardado en la web. */
export interface Precio {
  nombre: string;
  contado: number | null;
  patentada: number | null;
  ocultar?: boolean;
  sinStock?: boolean;
  planHonda?: boolean;
  tasaCero?: boolean;
  categoria?: string;
  cilindrada?: number;
  fotos: string[];
  descripcion?: string;
}
export interface FilaCombo { nombre: string; precio: number | null; items: string[]; ocultar?: boolean; fotos: string[] }
export interface PlanValores { meses: number; cuota1: number | null; cuotas2a4: number | null; cuotaResto: number | null; valorMovil: number | null; vigencia: string }
export interface Planilla {
  /** true = datos de la planilla real de Google (no los de ejemplo) */
  remota: boolean;
  precios: Map<string, Precio>;
  cuotas: { cuotas: number; cuotaPorMillon: number }[];
  planes: Map<string, PlanValores>;
  combos: Map<string, FilaCombo>;
}

/** "XR 150 L", "xr150l" y "XR150L" son la misma moto. */
export const clave = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

export function numero(texto: string | undefined): number | null {
  let t = (texto ?? '').replace(/[$\s]/g, '');
  if (!t) return null;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, '');
  else t = t.replace(',', '.');
  const n = Number(t);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Casilla de la planilla (TRUE/FALSE) o un "sí"/"no" escrito a mano. */
export function siNo(texto: string | undefined): boolean | undefined {
  const t = clave(texto ?? '');
  if (['true', 'verdadero', 'si', 'x'].includes(t)) return true;
  if (['false', 'falso', 'no'].includes(t)) return false;
  return undefined;
}

/** Acepta links de Google Drive ("cualquiera con el enlace") o de una imagen. Varios, separados por espacio o coma. */
export function fotos(texto: string | undefined): string[] {
  return (texto ?? '').split(/[\s,;]+/).filter(l => l.startsWith('https://')).map(l => {
    const id = /(?:drive|docs)\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^ ]*&)?id=)([\w-]{20,})/.exec(l)?.[1];
    return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w1600` : l;
  });
}

function filasCsv(csv: string): string[][] {
  const filas: string[][] = [];
  let fila: string[] = [], celda = '', comillas = false;
  for (let i = 0; i < csv.length; i++) {
    const c = csv[i];
    if (comillas) {
      if (c !== '"') celda += c;
      else if (csv[i + 1] === '"') { celda += '"'; i++; }
      else comillas = false;
    } else if (c === '"') comillas = true;
    else if (c === ',') { fila.push(celda); celda = ''; }
    else if (c === '\n') { fila.push(celda); filas.push(fila); fila = []; celda = ''; }
    else if (c !== '\r') celda += c;
  }
  if (celda || fila.length) { fila.push(celda); filas.push(fila); }
  return filas;
}

/** Devuelve las filas como objetos. Si faltan las columnas esperadas, no devuelve nada. */
async function hoja(url: string, columnas: string[]): Promise<Record<string, string>[]> {
  try {
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) return [];
    const [titulos = [], ...filas] = filasCsv((await r.text()).replace(/^\uFEFF/, ''));
    const claves = titulos.map(clave);
    if (!columnas.every(c => claves.includes(c))) return [];
    return filas.map(f => Object.fromEntries(claves.map((k, i) => [k, (f[i] ?? '').trim()])));
  } catch {
    return [];
  }
}

export async function cargarPlanilla(planillaId: string | null | undefined): Promise<Planilla> {
  const url = (pestana: string, archivo: string) => planillaId
    ? `https://docs.google.com/spreadsheets/d/${planillaId}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(pestana)}`
    : `/data/nueva/planilla/${archivo}.csv`;

  const [precios, cuotas, planes, combos] = await Promise.all([
    hoja(url('Precios', 'precios'), ['modelo', 'preciocontado']),
    hoja(url('Cuotas', 'cuotas'), ['cuotas', 'cuotapor1000000']),
    hoja(url('Plan Honda', 'plan-honda'), ['modelo', 'valormovil']),
    hoja(url('Combos', 'combos'), ['combo', 'precio']),
  ]);

  return {
    remota: Boolean(planillaId),
    precios: new Map(precios.filter(f => f.modelo).map(f => [clave(f.modelo), {
      nombre: f.modelo, contado: numero(f.preciocontado), patentada: numero(f.preciopatentada),
      ocultar: siNo(f.ocultar), sinStock: siNo(f.sinstock), planHonda: siNo(f.planhonda), tasaCero: siNo(f.tasa0),
      categoria: f.categoria || undefined, cilindrada: numero(f.cilindrada) ?? undefined,
      fotos: fotos(f.fotolink), descripcion: f.descripcion || undefined,
    }])),
    cuotas: cuotas.flatMap(f => {
      const n = numero(f.cuotas), v = numero(f.cuotapor1000000);
      return n && v ? [{ cuotas: n, cuotaPorMillon: v }] : [];
    }),
    planes: new Map(planes.filter(f => f.modelo).map(f => [clave(f.modelo), {
      meses: numero(f.cuotas) ?? 0, cuota1: numero(f.cuota1), cuotas2a4: numero(f.cuotas2a4),
      cuotaResto: numero(f.cuotadesdela5), valorMovil: numero(f.valormovil), vigencia: f.vigentedesde ?? '',
    }])),
    combos: new Map(combos.filter(f => f.combo).map(f => [clave(f.combo), {
      nombre: f.combo, precio: numero(f.precio), ocultar: siNo(f.ocultar), fotos: fotos(f.fotolink),
      items: (f.queincluye ?? '').split(/[\n;,]+/).map(i => i.trim()).filter(Boolean),
    }])),
  };
}
