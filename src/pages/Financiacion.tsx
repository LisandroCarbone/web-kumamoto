import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { formatPrice, calcCuota } from '../services/dataService';
import { Reveal } from '../components/ui/Reveal';

const CUOTAS_OPTIONS = [12, 18, 24, 36, 48, 60];

export default function Financiacion() {
  const { motos, config } = useData();
  const fin = config?.financiacion;

  const [motoPrice, setMotoPrice] = useState(0);
  const [cuotas,    setCuotas]    = useState(24);
  const [anticipo,  setAnticipo]  = useState(fin?.anticipo ?? 30);

  const cuota    = motoPrice ? calcCuota(motoPrice, cuotas, fin?.tasaAnual ?? 45, anticipo) : 0;
  const antMonto = motoPrice * anticipo / 100;
  const capital  = motoPrice - antMonto;

  return (
    <>
      <section className="page-hero">
        <div className="page-hero__bg" />
        <div className="container">
          <div className="page-hero__content">
            <div className="breadcrumb"><Link to="/">Inicio</Link><span>›</span><span>Financiación</span></div>
            <h1 className="page-hero__title">Financiación</h1>
            <p className="page-hero__subtitle">Tu Honda puede ser tuya hoy. Hasta 60 cuotas fijas con aprobación express.</p>
          </div>
        </div>
      </section>

      <section className="section fin-section">
        <div className="container">

          <Reveal className="fin-calculator">
            <div className="fin-calc__header">
              <h2 className="fin-calc__title">Calculá tu cuota</h2>
              <p className="fin-calc__subtitle">Ingresá los datos y calculá tu cuota mensual estimada</p>
            </div>
            <div className="fin-calc__body">
              <div className="fin-calc__inputs">
                <div className="form-group">
                  <label className="form-label">Seleccioná el modelo</label>
                  <select className="form-select" onChange={e => setMotoPrice(Number(e.target.value))}>
                    <option value={0}>Elegí un modelo</option>
                    {motos.filter(m => m.precio > 0).map(m => (
                      <option key={m.id} value={m.precio}>{m.nombre} — {formatPrice(m.precio)}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Anticipo: <strong>{anticipo}%</strong></label>
                  <input type="range" className="form-range" min={20} max={70} step={5}
                    value={anticipo} onChange={e => setAnticipo(Number(e.target.value))} />
                  <div className="fin-range-labels"><span>20%</span><span>70%</span></div>
                </div>
                <div className="form-group">
                  <label className="form-label">Cantidad de cuotas</label>
                  <div className="cuotas-grid">
                    {CUOTAS_OPTIONS.map(c => (
                      <button key={c} className={`cuotas-btn${c === cuotas ? ' active' : ''}`} onClick={() => setCuotas(c)}>{c}</button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="fin-calc__result">
                <div className="fin-result__main">
                  <div className="fin-result__label">Cuota mensual estimada</div>
                  <div className="fin-result__value">{cuota ? formatPrice(cuota) + '/mes' : '—'}</div>
                  <div className="fin-result__note">* Valor referencial. Sujeto a condiciones y aprobación crediticia.</div>
                </div>
                {motoPrice > 0 && (
                  <div className="fin-result__breakdown">
                    <div className="fin-result__row"><span>Precio del modelo</span><span>{formatPrice(motoPrice)}</span></div>
                    <div className="fin-result__row"><span>Anticipo {anticipo}%</span><span>{formatPrice(antMonto)}</span></div>
                    <div className="fin-result__row"><span>Monto a financiar</span><span>{formatPrice(capital)}</span></div>
                    <div className="fin-result__row fin-result__row--highlight">
                      <span>Cuota estimada</span><span>{formatPrice(cuota)} x {cuotas}</span>
                    </div>
                  </div>
                )}
                <Link to="/contacto" className="btn btn--primary" style={{ width:'100%', justifyContent:'center', marginTop:'1.5rem' }}>
                  Solicitar financiación →
                </Link>
              </div>
            </div>
          </Reveal>

          <div className="fin-info-grid reveal" style={{ marginTop:'var(--space-4xl)' }}>
            <div className="fin-info-card">
              <div className="feature-card__icon">📋</div>
              <div className="feature-card__title">Requisitos</div>
              <ul className="fin-list">
                {(fin?.requisitos ?? ['DNI vigente','Recibo de sueldo o constancia de ingresos','Servicio a nombre del titular']).map(r => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div className="fin-info-card">
              <div className="feature-card__icon">⚡</div>
              <div className="feature-card__title">Aprobación rápida</div>
              <div className="feature-card__desc">Tu solicitud se procesa en el día. Sin burocracia innecesaria.</div>
            </div>
            <div className="fin-info-card">
              <div className="feature-card__icon">🔒</div>
              <div className="feature-card__title">Cuotas fijas</div>
              <div className="feature-card__desc">Planificá tus gastos con cuotas fijas en pesos. Sin sorpresas.</div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
