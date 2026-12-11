import { useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';

import { useData } from '../context/DataContext';
import { formatPrice, getCatLabel, SPEC_LABELS } from '../services/dataService';
import { ModelGallery } from '../components/sections/ModelGallery';
import { MotoCard } from '../components/ui/MotoCard';
import { Reveal } from '../components/ui/Reveal';

export default function Modelo() {
  const { id } = useParams<{ id: string }>();
  const { motos, categorias, config } = useData();

  const moto = motos.find(m => m.id === id);
  if (motos.length > 0 && !moto) return <Navigate to="/catalogo" replace />;
  if (!moto) return <div style={{ paddingTop:'10rem', textAlign:'center', color:'var(--text-secondary)' }}>Cargando...</div>;

  const conc      = config?.concesionaria;
  const catLabel  = getCatLabel(categorias, moto.categoria);
  const precio    = formatPrice(moto.precio);
  const waMsg     = encodeURIComponent(`Hola! Me interesa la Honda ${moto.nombre}. ¿Pueden darme información?`);
  const waUrl     = `https://wa.me/${conc?.whatsapp ?? ''}?text=${waMsg}`;
  const related   = motos.filter(m => m.categoria === moto.categoria && m.id !== moto.id).slice(0, 3);

  const specHighlights = [
    { icon:'⚙️', label:'Motor',    value: moto.specs.motor?.split(',')[0] },
    { icon:'⚡', label:'Potencia', value: moto.specs.potencia },
    { icon:'⚖️', label:'Peso',     value: moto.specs.peso },
    { icon:'⛽', label:'Depósito', value: moto.specs.tanque },
  ].filter(i => i.value);

  return (
    <main style={{ paddingTop: 'var(--navbar-height)' }}>

      {/* ── HERO ── */}
      <section className="model-hero" id="modelHero">
        <div className="model-hero__bg" />
        <div className="container">
          <div className="breadcrumb" style={{ paddingTop:'2rem' }}>
            <Link to="/">Inicio</Link><span>›</span>
            <Link to="/catalogo">Catálogo</Link><span>›</span>
            <span>{moto.nombre}</span>
          </div>

          <div className="model-hero__grid">
            {/* Info */}
            <div className="model-hero__info">
              <div className="model-hero__badges">
                {moto.nuevo && <span className="badge badge--red">Nuevo 2025</span>}
                {moto.stock
                  ? <span className="badge badge--green">✓ En stock</span>
                  : <span className="badge badge--gray">Sin stock — Consultar</span>}
                {moto.garantia && <span className="badge badge--yellow">{moto.garantia}</span>}
              </div>

              <div className="model-hero__cat">{catLabel}</div>
              <h1 className="model-hero__name">{moto.nombre}</h1>
              <p className="model-hero__slogan">{moto.slogan}</p>
              <p className="model-hero__desc">{moto.descripcion}</p>

              <div className="model-hero__price-block">
                <div className="model-hero__price-label">Precio desde</div>
                <div className="model-hero__price">{precio}</div>
              </div>

              {moto.colores.length > 0 && (
                <ColorPicker colores={moto.colores} />
              )}

              <div className="model-hero__actions">
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--xl">
                  💬 Consultar por WhatsApp
                </a>
                <Link to="/contacto" className="btn btn--outline btn--xl">📨 Enviar consulta</Link>
              </div>

              <div className="model-hero__guaranty">
                <span className="badge badge--green">✓ 3 años de garantía oficial Honda</span>
                {moto.stock
                  ? <span style={{ color:'#22C55E', fontSize:'.875rem', fontWeight:600 }}>● En stock disponible</span>
                  : <span style={{ color:'#EF4444', fontSize:'.875rem' }}>● Sin stock — consultá disponibilidad</span>}
              </div>
            </div>

            {/* Gallery */}
            <ModelGallery moto={moto} />
          </div>
        </div>
      </section>

      {/* ── SPECS ── */}
      <section className="section model-specs-section">
        <div className="container container--narrow">
          <Reveal className="section-header text-center">
            <span className="section-header__eyebrow">Detalles técnicos</span>
            <h2 className="section-header__title">Especificaciones</h2>
            <div className="divider" />
          </Reveal>
          <Reveal className="model-specs-grid">
            <div className="model-specs-card">
              <table className="spec-table">
                <tbody>
                  {Object.entries(moto.specs).map(([k, v]) => v ? (
                    <tr key={k}>
                      <td>{SPEC_LABELS[k] ?? k}</td>
                      <td>{v}</td>
                    </tr>
                  ) : null)}
                  {moto.consumo  && <tr><td>Consumo promedio</td><td>{moto.consumo}</td></tr>}
                  {moto.garantia && <tr><td>Garantía</td><td>{moto.garantia} oficial Honda</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="model-specs-highlights">
              {specHighlights.map(item => (
                <div key={item.label} className="spec-highlight">
                  <div className="spec-highlight__icon">{item.icon}</div>
                  <div>
                    <div className="spec-highlight__label">{item.label}</div>
                    <div className="spec-highlight__value">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── CTA ── */}
      <Reveal className="model-cta-section">
        <div className="model-cta-inner">
          <div>
            <h2 className="model-cta-title">¿Te interesa este modelo?</h2>
            <p className="model-cta-subtitle">Contactanos ahora y te asesoramos sin compromiso. Financiación disponible.</p>
          </div>
          <div className="model-cta-actions">
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--lg">💬 WhatsApp</a>
            <Link to="/financiacion" className="btn btn--outline btn--lg">💳 Ver financiación</Link>
            <Link to="/contacto"     className="btn btn--ghost btn--lg">📨 Contactar</Link>
          </div>
        </div>
      </Reveal>

      {/* ── RELATED ── */}
      {related.length > 0 && (
        <section className="section related-section">
          <div className="container">
            <Reveal>
              <span className="section-header__eyebrow">También puede interesarte</span>
              <h2 className="section-header__title">Modelos relacionados</h2>
            </Reveal>
            <div className="related-grid" style={{ marginTop:'var(--space-2xl)' }}>
              {related.map((m, i) => (
                <MotoCard key={m.id} moto={m} categorias={categorias} delay={Math.min(i+1,3) as 1|2|3} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

function ColorPicker({ colores }: { colores: string[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="model-hero__colors">
      <div className="model-hero__colors-label">Colores disponibles</div>
      <div className="color-swatches">
        {colores.map((c, i) => (
          <button key={c} className={`color-swatch${i === active ? ' active' : ''}`} onClick={() => setActive(i)}>{c}</button>
        ))}
      </div>
    </div>
  );
}

