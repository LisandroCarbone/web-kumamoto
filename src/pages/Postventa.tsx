import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { Reveal } from '../components/ui/Reveal';

export default function Postventa() {
  const { config } = useData();
  const servicios = config?.postventa?.servicios ?? [];
  const ICONS = ['🔧','📅','📦','🛡️','💻','🏍️'];

  return (
    <>
      <section className="page-hero">
        <div className="page-hero__bg" />
        <div className="container">
          <div className="page-hero__content">
            <div className="breadcrumb"><Link to="/">Inicio</Link><span>›</span><span>Postventa</span></div>
            <h1 className="page-hero__title">Postventa</h1>
            <p className="page-hero__subtitle">Tu Honda merece el mejor cuidado. Técnicos certificados, repuestos originales y garantía oficial.</p>
          </div>
        </div>
      </section>

      <section className="section" style={{ background:'var(--bg-base)' }}>
        <div className="container">
          <Reveal className="section-header text-center">
            <span className="section-header__eyebrow">Nuestros servicios</span>
            <h2 className="section-header__title">¿Qué ofrecemos?</h2>
            <div className="divider" />
          </Reveal>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'var(--space-lg)', marginTop:'var(--space-2xl)' }}>
            {servicios.map((s, i) => (
              <Reveal key={s.nombre} delay={Math.min(i+1,5) as 1|2|3|4|5} className="feature-card">
                <div className="feature-card__icon">{ICONS[i] ?? '✓'}</div>
                <div className="feature-card__title">{s.nombre}</div>
                <div className="feature-card__desc">{s.descripcion}</div>
              </Reveal>
            ))}
          </div>

          <Reveal className="reveal" style={{ marginTop:'var(--space-5xl)' }}>
            <div style={{ background:'var(--bg-card)', border:'1px solid var(--border-card)', borderRadius:'var(--radius-2xl)', padding:'var(--space-3xl)', display:'grid', gridTemplateColumns:'1fr 1fr', gap:'var(--space-4xl)', alignItems:'center' }}>
              <div>
                <span className="section-header__eyebrow">Sin esperas</span>
                <h2 style={{ fontFamily:'var(--font-display)', fontSize:'var(--text-5xl)', letterSpacing:'.02em', margin:'.5rem 0 1rem', lineHeight:1 }}>
                  Pedí tu turno de service
                </h2>
                <p style={{ color:'var(--text-secondary)', lineHeight:1.7, marginBottom:'1.5rem' }}>
                  Reservá tu turno de service de manera sencilla. Nuestro equipo de técnicos certificados Honda te atenderá en el horario que más te convenga.
                </p>
                <Link to="/contacto" className="btn btn--primary btn--lg">Pedir turno →</Link>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'var(--space-md)' }}>
                {[['3','años garantía'],['0km','1er service gratis'],['100%','repuestos orig.'],['✓','técnicos cert.']].map(([n,l]) => (
                  <div key={l} className="stat-block" style={{ background:'var(--bg-surface)', border:'1px solid var(--border-subtle)' }}>
                    <div className="stat-block__number">{n}</div>
                    <div className="stat-block__label">{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
