import { DEMO, guardarPrueba } from '../prueba';

async function pedir(ruta: string, init: RequestInit & { headers?: Record<string, string> }) {
  const r = await fetch(`/__admin/${ruta}`, { ...init, headers: { 'x-admin': '1', ...init.headers } });
  const datos = await r.json().catch(() => null);
  if (!r.ok || !datos) throw new Error(datos?.error ?? 'No se pudo guardar');
  return datos;
}

export const guardar = async (que: 'motos' | 'combos' | 'ajustes', datos: unknown) =>
  DEMO ? guardarPrueba(que, datos) : pedir(que, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(datos) });

/** Achica la foto antes de guardarla para que la web cargue rápido. */
export async function subirFoto(archivo: File, nombre: string): Promise<string> {
  const img = await createImageBitmap(archivo);
  const escala = Math.min(1, (DEMO ? 900 : 1600) / Math.max(img.width, img.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(img.width * escala);
  lienzo.height = Math.round(img.height * escala);
  lienzo.getContext('2d')!.drawImage(img, 0, 0, lienzo.width, lienzo.height);
  if (DEMO) return lienzo.toDataURL('image/webp', 0.8);
  const blob = await new Promise<Blob | null>(ok => lienzo.toBlob(ok, 'image/webp', 0.86));
  if (!blob) throw new Error('No se pudo leer la foto');
  const { ruta } = await pedir(`foto?nombre=${encodeURIComponent(nombre)}`, { method: 'POST', headers: { 'content-type': blob.type }, body: blob });
  return ruta;
}
