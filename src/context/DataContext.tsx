import React, { createContext, useContext, useEffect, useState } from 'react';
import type { DataState, Moto, Categoria, Config, ItemBoutique } from '../types';

const DataContext = createContext<DataState>({
  motos: [], categorias: [], itemsBoutique: [], config: null, loading: true, error: null,
});

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DataState>({
    motos: [], categorias: [], itemsBoutique: [], config: null, loading: true, error: null,
  });

  useEffect(() => {
    async function load() {
      try {
        const [motosRes, catsRes, boutRes, configRes] = await Promise.all([
          fetch('/data/motos.json'),
          fetch('/data/categorias.json'),
          fetch('/data/indumentaria.json'),
          fetch('/data/config.json'),
        ]);
        const motos: Moto[]       = await motosRes.json();
        const categorias: Categoria[] = await catsRes.json();
        const itemsBoutique: ItemBoutique[] = await boutRes.json();
        const config: Config      = await configRes.json();
        setState({ motos, categorias, itemsBoutique, config, loading: false, error: null });
      } catch (err) {
        setState(s => ({ ...s, loading: false, error: 'Error cargando datos' }));
        console.error('DataContext error:', err);
      }
    }
    load();
  }, []);

  return <DataContext.Provider value={state}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
