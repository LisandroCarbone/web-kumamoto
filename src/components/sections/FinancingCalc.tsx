import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { formatPrice, calcCuota } from '../../services/dataService';

const CUOTAS_OPTIONS = [12, 18, 24, 36, 48, 60];

export function FinancingCalc() {
  const { motos, config } = useData();
  const fin = config?.financiacion;

  const [motoPrice, setMotoPrice] = useState(0);
  const [cuotas,    setCuotas]    = useState(24);
  const [anticipo,  setAnticipo]  = useState(fin?.anticipo ?? 30);

  const cuota    = motoPrice ? calcCuota(motoPrice, cuotas, fin?.tasaAnual ?? 45, anticipo) : 0;
  const antMonto = motoPrice * anticipo / 100;
  const capital  = motoPrice - antMonto;

  return (
    <div className="financing-calculator-mini" id="miniCalc">
      <div className="mini-calc__title">Calculadora rápida</div>

      <div className="mini-calc__field">
        <label>Modelo</label>
        <select id="calcMoto" onChange={e => setMotoPrice(Number(e.target.value))}>
          <option value={0}>Seleccioná un modelo</option>
          {motos.filter(m => m.precio > 0).map(m => (
            <option key={m.id} value={m.precio}>{m.nombre}</option>
          ))}
        </select>
      </div>

      <div className="mini-calc__field">
        <label>Cuotas</label>
        <select value={cuotas} onChange={e => setCuotas(Number(e.target.value))}>
          {CUOTAS_OPTIONS.map(c => (
            <option key={c} value={c}>{c} cuotas</option>
          ))}
        </select>
      </div>

      <div className="mini-calc__result">
        <div className="mini-calc__result-label">Cuota estimada desde</div>
        <div className="mini-calc__result-value">{cuota ? formatPrice(cuota) + '/mes' : '—'}</div>
        <div className="mini-calc__result-note">* Valor referencial. Sujeto a aprobación.</div>
      </div>

      <Link to="/financiacion" className="btn btn--primary" style={{ width:'100%', justifyContent:'center', marginTop:'1rem' }}>
        Ver financiación completa
      </Link>
    </div>
  );
}
