/** En la web publicada el admin es de prueba: los cambios quedan solo en el navegador de quien los hace. */
export const DEMO = !import.meta.env.DEV;
const LLAVE = 'kumamoto-prueba-';

export function leerPrueba<T>(que: string): T | null {
  if (!DEMO) return null;
  try {
    return JSON.parse(localStorage.getItem(LLAVE + que) ?? 'null');
  } catch {
    return null;
  }
}

export function guardarPrueba(que: string, datos: unknown) {
  try {
    localStorage.setItem(LLAVE + que, JSON.stringify(datos));
  } catch {
    throw new Error('No entra en el navegador: probá con menos fotos.');
  }
}

export function borrarPrueba() {
  try {
    ['motos', 'combos'].forEach(q => localStorage.removeItem(LLAVE + q));
  } catch { /* sin almacenamiento no hay nada que borrar */ }
}
