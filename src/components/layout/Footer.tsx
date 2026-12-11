import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';

export function Footer() {
  const { config } = useData();
  const c = config?.concesionaria;
  const year = new Date().getFullYear();

  return (
    <footer className="footer" id="footer">
      <div className="container--wide">
        {/* Grid matches CSS: footer__grid → 2fr 1fr 1fr 1fr */}
        <div className="footer__grid">

          {/* Brand col */}
          <div>
            <Link to="/" className="navbar__logo" style={{ marginBottom: 'var(--space-lg)', display:'inline-flex' }}>
              <div className="navbar__logo-icon">K</div>
              <div className="navbar__logo-text">
                <span className="navbar__logo-name">KUMAMOTO</span>
                <span className="navbar__logo-sub">HONDA OFICIAL</span>
              </div>
            </Link>
            <p className="footer__brand-desc">{c?.descripcion}</p>
            <div className="footer__social" style={{ gap:'var(--space-sm)', marginTop:'var(--space-lg)' }}>
              {c?.redesSociales.instagram && (
                <a href={c.redesSociales.instagram} target="_blank" rel="noopener noreferrer"
                   className="footer__social-link" aria-label="Instagram">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="2" width="20" height="20" rx="5"/>
                    <circle cx="12" cy="12" r="4"/>
                    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
                  </svg>
                </a>
              )}
              {c?.redesSociales.facebook && (
                <a href={c.redesSociales.facebook} target="_blank" rel="noopener noreferrer"
                   className="footer__social-link" aria-label="Facebook">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* Nav col */}
          <div>
            <div className="footer__col-title">Navegación</div>
            <ul className="footer__links" style={{ listStyle:'none', padding:0, margin:0 }}>
              {[
                ['/', 'Inicio'], ['/catalogo', 'Catálogo'], ['/boutique', 'Boutique'], ['/financiacion', 'Financiación'],
                ['/postventa', 'Postventa'], ['/nosotros', 'Nosotros'], ['/contacto', 'Contacto'],
              ].map(([to, label]) => (
                <li key={to}><Link to={to} className="footer__link">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Info col */}
          <div>
            <div className="footer__col-title">Información</div>
            <div className="footer__links">
              <span className="footer__link">📍 {c?.direccion}</span>
              <a href={`tel:${c?.telefono}`} className="footer__link">📞 {c?.telefono}</a>
              <a href={`mailto:${c?.email}`} className="footer__link">✉️ {c?.email}</a>
              <span className="footer__link">🕐 {c?.horarios.lunesViernes}</span>
              <span className="footer__link">🕐 {c?.horarios.sabado}</span>
            </div>
          </div>

          {/* CTA col */}
          <div>
            <div className="footer__col-title">¿Consultás?</div>
            <p style={{ fontSize:'var(--text-sm)', color:'var(--text-muted)', marginBottom:'var(--space-lg)', lineHeight:1.6 }}>
              Respondemos a la brevedad. También por WhatsApp.
            </p>
            {c?.whatsapp && (
              <a
                href={`https://wa.me/${c.whatsapp}?text=${encodeURIComponent('Hola! Me interesa una Honda.')}`}
                target="_blank" rel="noopener noreferrer"
                className="btn btn--primary"
                style={{ width:'100%', justifyContent:'center' }}
              >
                💬 WhatsApp directo
              </a>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer__bottom">
          <div>
            <span className="footer__copy">© {year} Kumamoto Honda. Todos los derechos reservados.</span>
            <span className="footer__copy" style={{ marginLeft: '10px' }}>Concesionaria oficial Honda Argentina.</span>
          </div>
          <div>
            <Link to="/admin" className="footer__copy" style={{ textDecoration: 'none' }}>Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
