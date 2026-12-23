import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { DataState, Moto, Categoria, Config, ItemBoutique, Combo } from '../types';
import { cargarPlanilla, clave, type Planilla } from './planilla';
import { leerPrueba } from './prueba';

interface Datos extends DataState {
  /** Motos tal cual están guardadas, incluidas las ocultas (para el admin). */
  crudas: Moto[];
  combos: Combo[];
  planilla: Planilla | null;
  recargar: () => Promise<void>;
}

const VACIO: Omit<Datos, 'recargar'> = {
  motos: [], crudas: [], categorias: [], itemsBoutique: [], combos: [], planilla: null, config: null, loading: true, error: null,
};

const DataContext = createContext<Datos>({ ...VACIO, recargar: async () => {} });

async function leer<T>(url: string): Promise<T> {
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw new Error(url);
  return r.json();
}

/** Los precios de la planilla mandan sobre los guardados en la moto. */
function conPrecios(m: Moto, p: Planilla): Moto {
  const v = p.precios.get(clave(m.nombre));
  if (v) return { ...m, precio: v.contado ?? 0, precioPatentada: v.patentada ?? undefined };
  return p.remota ? { ...m, precio: 0, precioPatentada: undefined } : m;
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(VACIO);

  const recargar = useCallback(async () => {
    try {
      const [guardadas, categorias, itemsBoutique, config, combosGuardados, sitio] = await Promise.all([
        leer<Moto[]>('/data/nueva/motos.json'),
        leer<Categoria[]>('/data/categorias.json'),
        leer<ItemBoutique[]>('/data/indumentaria.json'),
        leer<Config>('/data/config.json'),
        leer<Combo[]>('/data/nueva/combos.json').catch(() => []),
        leer<{ planillaId?: string | null }>('/data/nueva/sitio.json'),
      ]);
      const crudas = leerPrueba<Moto[]>('motos') ?? guardadas;
      const combos = leerPrueba<Combo[]>('combos') ?? combosGuardados;
      const planilla = await cargarPlanilla(sitio.planillaId);
      const motos = crudas.filter(m => m.publicada !== false).map(m => conPrecios(m, planilla));
      setState({ motos, crudas, categorias, itemsBoutique, config, combos, planilla, loading: false, error: null });
    } catch (err) {
      setState(s => ({ ...s, loading: false, error: 'Error cargando datos' }));
      console.error('DataContext error:', err);
    }
  }, []);

  useEffect(() => { recargar(); }, [recargar]);

  return <DataContext.Provider value={{ ...state, recargar }}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
