import { Link } from 'react-router-dom';
import { Reveal } from '../components/ui/Reveal';

export default function Nosotros() {
  return (
    <>
      <section className="page-hero">
        <div className="page-hero__bg" style={{ background:'radial-gradient(ellipse 50% 100% at 20% 50%,rgba(204,0,0,.08) 0%,transparent 70%)' }} />
        <div className="container">
          <div className="page-hero__content">
            <div className="breadcrumb"><Link to="/">Inicio</Link><span>›</span><span>Nosotros</span></div>
            <h1 className="page-hero__title">Kumamoto</h1>
            <p style={{ fontSize:'var(--text-xl)', color:'var(--honda-red)', fontWeight:600, margin:'.5rem 0' }}>Honda Oficial — Avellaneda, Buenos Aires</p>
            <p className="page-hero__subtitle">Más de 16 años siendo la concesionaria Honda de confianza en el Gran Buenos Aires.</p>
          </div>
        </div>
      </section>

      <section className="section" style={{ background:'var(--bg-base)' }}>
        <div className="container">

          <Reveal className="reveal" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'var(--space-4xl)', alignItems:'center', marginBottom:'var(--space-5xl)' }}>
            <div>
              <span className="section-header__eyebrow">Nuestra historia</span>
              <h2 style={{ fontFamily:'var(--font-display)', fontSize:'var(--text-5xl)', letterSpacing:'.02em', margin:'.5rem 0 1.5rem', lineHeight:1 }}>
                Desde 2008<br />con Honda
              </h2>
              <p style={{ color:'var(--text-secondary)', lineHeight:1.8, marginBottom:'1rem' }}>
                Kumamoto Honda nació en 2008 con una sola misión: llevar la excelencia Honda a cada apasionado de las motos en Buenos Aires. Lo que empezó como un pequeño local, hoy es una de las concesionarias más reconocidas de la región.
              </p>
              <p style={{ color:'var(--text-secondary)', lineHeight:1.8 }}>
                Nuestro equipo de técnicos certificados y asesores comerciales trabaja todos los días para que tu experiencia sea perfecta, desde el primer contacto hasta el último kilómetro.
              </p>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'var(--space-md)' }}>
              {[['16+','años de experiencia'],['2500+','motos entregadas'],['15','modelos en catálogo'],['98%','satisfacción']].map(([n,l]) => (
                <div key={l} className="stat-block" style={{ background:'var(--bg-card)', border:'1px solid var(--border-card)', borderRadius:'var(--radius-xl)' }}>
                  <div className="stat-block__number">{n}</div>
                  <div className="stat-block__label">{l}</div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className="section-header text-center">
            <span className="section-header__eyebrow">Lo que nos define</span>
            <h2 className="section-header__title">Nuestros valores</h2>
            <div className="divider" />
          </Reveal>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'var(--space-lg)', marginTop:'var(--space-2xl)' }}>
            {[
              { icon:'🤝', title:'Confianza',  desc:'Construimos relaciones duraderas basadas en la honestidad y el compromiso con cada cliente.' },
              { icon:'💡', title:'Expertise',  desc:'Equipo certificado Honda con capacitación permanente para ofrecerte el mejor asesoramiento.' },
              { icon:'❤️', title:'Pasión',     desc:'Somos moteros. Vivimos y respiramos motos. Esa pasión es la que transmitimos en cada interacción.' },
            ].map((item, i) => (
              <Reveal key={item.title} delay={Math.min(i+1,3) as 1|2|3} className="feature-card">
                <div className="feature-card__icon">{item.icon}</div>
                <div className="feature-card__title">{item.title}</div>
                <div className="feature-card__desc">{item.desc}</div>
              </Reveal>
            ))}
          </div>

          <Reveal className="reveal" style={{ marginTop:'var(--space-5xl)', textAlign:'center' }}>
            <h2 style={{ fontFamily:'var(--font-display)', fontSize:'var(--text-5xl)', letterSpacing:'.02em', marginBottom:'var(--space-lg)' }}>
              ¿Querés conocernos?
            </h2>
            <p style={{ color:'var(--text-secondary)', marginBottom:'var(--space-xl)' }}>
              Visitanos en Avellaneda o contactanos. Estamos para ayudarte a encontrar tu Honda ideal.
            </p>
            <div style={{ display:'flex', gap:'var(--space-md)', justifyContent:'center', flexWrap:'wrap' }}>
              <Link to="/contacto" className="btn btn--primary btn--xl">Contactarnos</Link>
              <Link to="/catalogo" className="btn btn--outline btn--xl">Ver catálogo</Link>
            </div>
          </Reveal>

        </div>
      </section>
    </>
  );
}
