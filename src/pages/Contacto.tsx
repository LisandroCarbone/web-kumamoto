import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { Reveal } from '../components/ui/Reveal';

export default function Contacto() {
  const { motos, config } = useData();
  const conc = config?.concesionaria;
  const waBase = `https://wa.me/${conc?.whatsapp ?? ''}`;

  const [form, setForm] = useState({ nombre:'', telefono:'', email:'', moto:'', tipo:'venta', mensaje:'' });
  const [sent, setSent] = useState(false);
  const [waUrl, setWaUrl] = useState(waBase);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre || !form.telefono) { alert('Por favor completá nombre y teléfono.'); return; }
    const text = encodeURIComponent(
      `Hola! Soy ${form.nombre}.\nConsulta sobre: ${form.tipo}${form.moto ? ' - ' + form.moto : ''}.\nTeléfono: ${form.telefono}${form.mensaje ? '\n' + form.mensaje : ''}`
    );
    setWaUrl(`${waBase}?text=${text}`);
    setSent(true);
  };

  return (
    <>
      <section className="page-hero">
        <div className="page-hero__bg" />
        <div className="container">
          <div className="page-hero__content">
            <div className="breadcrumb"><Link to="/">Inicio</Link><span>›</span><span>Contacto</span></div>
            <h1 className="page-hero__title">Contacto</h1>
            <p className="page-hero__subtitle">Estamos para ayudarte. Contactanos sobre el modelo que buscás.</p>
          </div>
        </div>
      </section>

      <section className="section contact-section">
        <div className="container">
          <div className="contact-grid">

            {/* FORM */}
            <Reveal direction="left" className="contact-form-wrap">
              <div className="contact-form-header">
                <h2>Envianos tu consulta</h2>
                <p>Completá el formulario y te respondemos a la brevedad.</p>
              </div>

              {!sent ? (
                <form className="contact-form" onSubmit={handleSubmit} noValidate>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="nombre">Nombre completo *</label>
                      <input id="nombre" name="nombre" type="text" className="form-input"
                        placeholder="Juan García" value={form.nombre} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="telefono">Teléfono *</label>
                      <input id="telefono" name="telefono" type="tel" className="form-input"
                        placeholder="+54 11 0000-0000" value={form.telefono} onChange={handleChange} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="email">Email</label>
                    <input id="email" name="email" type="email" className="form-input"
                      placeholder="juan@email.com" value={form.email} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="moto">Modelo de interés</label>
                    <select id="moto" name="moto" className="form-select" value={form.moto} onChange={handleChange}>
                      <option value="">Seleccioná un modelo (opcional)</option>
                      {motos.map(m => <option key={m.id} value={m.nombre}>{m.nombre}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="tipo">Tipo de consulta</label>
                    <select id="tipo" name="tipo" className="form-select" value={form.tipo} onChange={handleChange}>
                      <option value="venta">Compra / Venta</option>
                      <option value="financiacion">Financiación</option>
                      <option value="service">Service / Postventa</option>
                      <option value="repuestos">Repuestos</option>
                      <option value="otro">Otro</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="mensaje">Mensaje</label>
                    <textarea id="mensaje" name="mensaje" className="form-textarea" rows={4}
                      placeholder="Contanos en qué te podemos ayudar..." value={form.mensaje} onChange={handleChange} />
                  </div>
                  <button type="submit" className="btn btn--primary btn--lg" style={{ width:'100%', justifyContent:'center' }}>
                    📨 Enviar consulta
                  </button>
                  <p className="form-privacy">Tus datos son privados y solo se usarán para responderte.</p>
                </form>
              ) : (
                <div className="contact-form-success">
                  <div className="success-icon">✅</div>
                  <h3>¡Consulta enviada!</h3>
                  <p>Te responderemos a la brevedad. También podés contactarnos por WhatsApp para una respuesta más rápida.</p>
                  <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--lg" style={{ marginTop:'1.5rem' }}>
                    💬 Ir al WhatsApp
                  </a>
                </div>
              )}
            </Reveal>

            {/* INFO */}
            <Reveal direction="right" className="contact-info">
              <div className="contact-info-card">
                <h3 className="contact-info-card__title">Información de contacto</h3>
                <div className="contact-info-items">
                  {[
                    { icon:'📍', label:'Dirección',  value: conc?.direccion },
                    { icon:'📞', label:'Teléfono',   value: conc?.telefono, href: `tel:${conc?.telefono}` },
                    { icon:'✉️', label:'Email',      value: conc?.email,    href: `mailto:${conc?.email}` },
                    { icon:'🕐', label:'Horarios',   value: `${conc?.horarios.lunesViernes} / ${conc?.horarios.sabado}` },
                  ].map(item => (
                    <div key={item.label} className="contact-info-item">
                      <span className="contact-info-item__icon">{item.icon}</span>
                      <div>
                        <div className="contact-info-item__label">{item.label}</div>
                        <div className="contact-info-item__value">
                          {item.href ? <a href={item.href} className="footer__link">{item.value}</a> : item.value}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <a href={`${waBase}?text=${encodeURIComponent('Hola! Quería hacer una consulta sobre motos Honda.')}`}
                 target="_blank" rel="noopener noreferrer" className="wa-direct-btn">
                <span style={{ fontSize:'2rem' }}>💬</span>
                <div>
                  <div style={{ fontWeight:700 }}>WhatsApp directo</div>
                  <div style={{ fontSize:'.875rem', opacity:.8 }}>Respuesta en minutos</div>
                </div>
                <span style={{ marginLeft:'auto', fontSize:'1.2rem' }}>→</span>
              </a>

              <div className="contact-map">
                <div className="map-placeholder">
                  <span style={{ fontSize:'3rem' }}>🗺️</span>
                  <p>Av. Bartolomé Mitre 3171<br />Avellaneda, Buenos Aires</p>
                  <a href="https://www.google.com/maps/search/Av.+Bartolomé+Mitre+3171+Avellaneda+Buenos+Aires"
                     target="_blank" rel="noopener noreferrer" className="btn btn--outline btn--sm">
                    Ver en Google Maps
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
