import { useEffect, useState } from 'react';

export type Area = 'comercial' | 'repuestos' | 'servicio';

export interface Sitio {
  preciosConfirmados: boolean;
  /** Se completa al cargar: mostrar importes (confirmados, de la planilla real, o probando en la compu). */
  mostrarValores?: boolean;
  planillaId?: string | null;
  fotosReales: boolean;
  titulo: string;
  razonSocial: string | null;
  cuit: string | null;
  whatsapp: Record<Area, string>;
  horarios: { dia: string; horas: string }[];
  financiacion: {
    /** Cuota por cada $1.000.000 financiado (la tabla de coeficientes de Fede). */
    tarjeta: { cuotas: number; cuotaPorMillon: number }[];
    dni: { cuotas: number; desde: number; hasta: number }[];
    promos: string[];
    quotifyUrl: string | null;
  };
  planAhorro: {
    planes: { modelo: string; tipo: string; meses: number; cuota1: number; cuotas2a4: number; cuotaResto: number; valorMovil: number }[];
    vigencia: string | null;
    preguntas: { p: string; r: string }[];
    urlHonda: string;
  };
  taller: { turnos: { disponibilidadUrl: string | null; reservaUrl: string | null; horarios: string[] }; turneroUrl: string | null; recepcion: string | null; services: { km: string; tareas: string; precio: number | null }[] };
  repuestos: { mercadoLibreUrl: string | null; promos: { nombre: string; detalle: string; precio: number | null }[] };
  usados: { enVenta: { modelo: string; anio: number; km: number; precio: number | null }[] };
  testRide: { requisitos: string[] };
  videos: { titulo: string; categoria: string; url: string }[];
}

let cache: Promise<Sitio> | null = null;

export function useSitio(): Sitio | null {
  const [sitio, setSitio] = useState<Sitio | null>(null);
  useEffect(() => {
    cache ??= fetch('/data/nueva/sitio.json').then(r => r.json());
    cache.then(setSitio).catch(() => { cache = null; });
  }, []);
  return sitio;
}

export const pesos = (n: number) => '$ ' + Math.round(n).toLocaleString('es-AR');

export const waLink = (numero: string, mensaje: string) =>
  `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;

/** Ruta absoluta: los JSON traen "assets/..." sin barra y en /motos/:id se rompe. */
export const asset = (ruta: string) => (/^(\/|data:|https:)/.test(ruta) ? ruta : `/${ruta}`);

/** Foto cargada desde el admin (guardada en la web, o en el navegador en modo prueba). */
export const esSubida = (ruta: string | undefined) => Boolean(ruta?.startsWith('assets/fotos/') || ruta?.startsWith('data:image/') || ruta?.startsWith('https://'));
