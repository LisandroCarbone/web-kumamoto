import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { HeroSlider } from '../components/sections/HeroSlider';
import { StatsBar } from '../components/sections/StatsBar';
import { FinancingCalc } from '../components/sections/FinancingCalc';
import { MotoCard } from '../components/ui/MotoCard';
import { CategoryCard } from '../components/ui/CategoryCard';
import { Reveal } from '../components/ui/Reveal';

export default function Home() {
  const { motos, categorias, config, loading } = useData();

  // Scroll-reveal for dynamically rendered cards
  useEffect(() => {
    if (loading) return;
    const els = document.querySelectorAll<HTMLElement>('.moto-card.reveal, .cat-card.reveal');
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
    }, { threshold: 0.06 });
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, [loading, motos, categorias]);

  const slides       = config?.heroSlides ?? [];
  const destacadas   = motos.filter(m => m.destacado).slice(0, 6);
  const conc         = config?.concesionaria;
  const waMsg        = encodeURIComponent('Hola! Me interesa una moto Honda.');
  const waUrl        = conc ? `https://wa.me/${conc.whatsapp}?text=${waMsg}` : '#';

  return (
    <>
      {/* HERO */}
      <HeroSlider slides={slides} />
      <div className="glow-line" />

      {/* STATS */}
      <StatsBar />
      <div className="glow-line" />

      {/* CATEGORIES */}
      <section className="section categories-section" id="categorias">
        <div className="container">
          <Reveal className="section-header text-center">
            <span className="section-header__eyebrow">Encontrá la tuya</span>
            <h2 className="section-header__title">Categorías Honda</h2>
            <div className="divider" />
            <p className="section-header__subtitle">
              Desde motos urbanas hasta adventure extremas. Honda tiene un modelo para cada estilo de vida.
            </p>
          </Reveal>
          <div className="categories-grid">
            {categorias.map((cat, i) => (
              <CategoryCard key={cat.id} cat={cat} delay={Math.min(i + 1, 4) as 1|2|3|4} />
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="section featured-section" id="destacados">
        <div className="container">
          <Reveal className="section-header flex-between">
            <div>
              <span className="section-header__eyebrow">En stock</span>
              <h2 className="section-header__title">Modelos Destacados</h2>
            </div>
            <Link to="/catalogo" className="btn btn--outline">Ver todos →</Link>
          </Reveal>
          <div className="featured-grid">
            {destacadas.map((moto, i) => (
              <MotoCard key={moto.id} moto={moto} categorias={categorias}
                delay={Math.min(i + 1, 3) as 1|2|3} eager={i < 3} />
            ))}
          </div>
        </div>
      </section>

      {/* FINANCING BANNER */}
      <section className="financing-banner" id="financiacion">
        <div className="financing-banner__bg" />
        <div className="container">
          <div className="financing-banner__content">
            <Reveal direction="left" className="financing-banner__left">
              <span className="section-header__eyebrow">Sin complicaciones</span>
              <h2 className="financing-banner__title">Financiá tu<br /><span>Honda</span></h2>
              <p className="financing-banner__desc">
                Hasta 60 cuotas fijas. Aprobación rápida. Sin trámites complicados.
              </p>
              <div className="financing-banner__pills">
                {['✓ Hasta 60 cuotas', '✓ Sin veraz excluyente', '✓ Aprobación express'].map(p => (
                  <div key={p} className="pill">{p}</div>
                ))}
              </div>
              <Link to="/financiacion" className="btn btn--primary btn--lg" style={{ marginTop:'2rem' }}>
                Calculá tu cuota →
              </Link>
            </Reveal>
            <Reveal direction="right">
              <FinancingCalc />
            </Reveal>
          </div>
        </div>
      </section>

      {/* WHY US */}
      <section className="section why-section" id="porQueElegirnos">
        <div className="container">
          <Reveal className="section-header text-center">
            <span className="section-header__eyebrow">Nuestra propuesta de valor</span>
            <h2 className="section-header__title">¿Por qué Kumamoto?</h2>
            <div className="divider" />
          </Reveal>
          <div className="why-grid">
            {WHY_ITEMS.map((item, i) => (
              <Reveal key={item.title} delay={Math.min(i + 1, 5) as 1|2|3|4|5} className="feature-card">
                <div className="feature-card__icon">{item.icon}</div>
                <div className="feature-card__title">{item.title}</div>
                <div className="feature-card__desc">{item.desc}</div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* NEW MODEL BANNER */}
      <section className="new-banner" id="nuevos">
        <div className="container">
          <div className="new-banner__inner">
            <Reveal className="new-banner__content">
              <span className="badge badge--red">Nuevo 2025</span>
              <h2 className="new-banner__title">XR300L TORNADO</h2>
              <p className="new-banner__subtitle">Nace una nueva leyenda</p>
              <p className="new-banner__desc">
                La Tornado vuelve renovada con motor DOHC 300cc, más tecnología y el ADN aventurero que la hizo histórica.
              </p>
              <div className="new-banner__specs">
                {[['300cc','Motor DOHC'],['26.5 CV','Potencia'],['140 kg','Peso'],['6 vel.','Caja']].map(([v,l]) => (
                  <div key={l} className="new-banner__spec"><span>{v}</span><small>{l}</small></div>
                ))}
              </div>
              <Link to="/modelo/xr300l-tornado" className="btn btn--primary btn--lg">Ver modelo completo →</Link>
            </Reveal>
            <Reveal direction="right" className="new-banner__image">
              <img src="/assets/banners/hero-tornado.jpg" alt="Honda XR300L Tornado" loading="lazy" />
              <div className="new-banner__glow" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* QUICK CONTACT */}
      <section className="section contact-quick" id="contactoRapido">
        <div className="container">
          <Reveal className="contact-quick__inner">
            <div className="contact-quick__text">
              <h2 className="contact-quick__title">¿Listo para tu próxima moto?</h2>
              <p className="contact-quick__subtitle">
                Visitanos en Avellaneda o contactanos ahora mismo. Nuestro equipo está listo para asesorarte.
              </p>
              <div className="contact-quick__info">
                <div className="contact-info-item">
                  <span className="contact-info-item__icon">📍</span>
                  <div>
                    <div className="contact-info-item__label">Dirección</div>
                    <div className="contact-info-item__value">{conc?.direccion}</div>
                  </div>
                </div>
                <div className="contact-info-item">
                  <span className="contact-info-item__icon">🕐</span>
                  <div>
                    <div className="contact-info-item__label">Horarios</div>
                    <div className="contact-info-item__value">
                      {conc?.horarios.lunesViernes}<br />{conc?.horarios.sabado}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="contact-quick__actions">
              <Link to="/contacto" className="btn btn--primary btn--xl" style={{width:'100%',justifyContent:'center'}}>
                📨 Contactar ahora
              </Link>
              <a href={waUrl} target="_blank" rel="noopener noreferrer"
                 className="btn btn--ghost btn--xl"
                 style={{width:'100%',justifyContent:'center',background:'rgba(37,211,102,0.1)',borderColor:'#25D366',color:'#25D366'}}>
                💬 WhatsApp directo
              </a>
              <a href={`tel:${conc?.telefono}`}
                 className="btn btn--outline btn--xl"
                 style={{width:'100%',justifyContent:'center'}}>
                📞 {conc?.telefono}
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

const WHY_ITEMS = [
  { icon:'🏆', title:'Concesionario Oficial Honda', desc:'Garantía original, repuestos certificados y técnicos especializados.' },
  { icon:'🛡️', title:'3 Años de Garantía',         desc:'Todos los modelos 0km incluyen 3 años de garantía oficial Honda.' },
  { icon:'💳', title:'Financiación Flexible',       desc:'Hasta 60 cuotas fijas. Trámite rápido y aprobación express.' },
  { icon:'🔧', title:'Service Autorizado',          desc:'Taller con técnicos certificados y equipamiento oficial de diagnóstico.' },
  { icon:'📦', title:'Repuestos Originales',        desc:'Stock permanente de repuestos originales Honda con factura oficial.' },
  { icon:'⭐', title:'+16 Años de Experiencia',     desc:'Desde 2008 acompañando a los apasionados de las motos en Buenos Aires.' },
];
