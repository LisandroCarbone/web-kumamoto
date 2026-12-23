import { useState } from 'react';
import { useData } from '../DataContext';
import type { Sitio } from '../datos';
import { Pantalla, Campo } from '../ui';
import { Cotizador, CreditoDni } from '../ui/Cotizador';

export default function Financiacion({ sitio }: { sitio: Sitio }) {
  const { motos } = useData();
  const [id, setId] = useState('wave-110s');
  const moto = motos.find(m => m.id === id) ?? motos[0];
  return (
    <Pantalla titulo="Financiación">
      <div className="dos">
        <section className="bloque">
          <h2>Calculá tu cuota</h2>
          <Campo label="Elegí la moto">
            <select value={moto?.id} onChange={e => setId(e.target.value)}>
              {motos.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
            </select>
          </Campo>
          {moto && <Cotizador key={moto.id} moto={moto} sitio={sitio} />}
        </section>
        <CreditoDni sitio={sitio} moto={moto} />
      </div>
    </Pantalla>
  );
}
