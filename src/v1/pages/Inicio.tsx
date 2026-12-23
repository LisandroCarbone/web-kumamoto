import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useData } from '../DataContext';
import type { Sitio, Area } from '../datos';
import { BotonWa } from '../ui';

export const SECCIONES = [
  { a: '/financiacion', t: 'Financiación', d: 'Calculá tu cuota y consultá tu crédito' },
  { a: '/plan-de-ahorro', t: 'Plan de ahorro', d: 'Cómo funciona y cómo sumarte' },
  { a: '/usados', t: 'Usados y permutas', d: 'Tomamos tu moto' },
  { a: '/taller', t: 'Taller y turnos', d: 'Services y turnos' },
  { a: '/repuestos', t: 'Repuestos', d: 'Originales Honda y combos' },
  { a: '/accesorios', t: 'Accesorios', d: 'Cascos, indumentaria y seguridad' },
  { a: '/test-ride', t: 'Test ride', d: 'Probá la moto antes' },
  { a: '/videos', t: 'Videos', d: 'Entregas, modelos y tips' },
];

const AREAS: { id: Area; nombre: string; detalle: string }[] = [
  { id: 'comercial', nombre: 'Comercial', detalle: 'Venta de motos' },
  { id: 'repuestos', nombre: 'Repuestos', detalle: 'Repuestos y accesorios' },
  { id: 'servicio', nombre: 'Servicio', detalle: 'Taller y turnos' },
];

export default function Inicio({ sitio }: { sitio: Sitio }) {
  const { config } = useData();
  const { hash } = useLocation();
  const [abierto, setAbierto] = useState(false);
  const direccion = config?.concesionaria.direccion ?? '';
  const q = encodeURIComponent(`Honda ${direccion}`);

  useEffect(() => { document.title = 'Kumamoto Honda | Concesionario oficial'; }, []);
  useEffect(() => { if (hash === '#contacto' && direccion) document.getElementById('contacto')?.scrollIntoView(); }, [hash, direccion]);

  return (
    <main className="inicio">
      <section className="portada">
        <h1>{sitio.titulo}</h1>
        <p>Motos 0 km, financiación, repuestos originales y taller.</p>
      </section>

      <nav className="recuadros" aria-label="Secciones">
        <Link to="/motos" className="recuadro recuadro--principal">
          <strong>Motos 0 km</strong><span>Modelos, ficha y cuotas</span>
        </Link>
        {SECCIONES.map((s, i) => (
          <Link key={s.a} to={s.a} className="recuadro" style={{ animationDelay: `${60 + i * 35}ms` }}>
            <strong>{s.t}</strong><span>{s.d}</span>
          </Link>
        ))}
      </nav>

      <div className="contacto" id="contacto">
        <section className="bloque">
          <h2>¿Querés hablar con nosotros?</h2>
          <button type="button" className="boton boton--wa" aria-expanded={abierto} onClick={() => setAbierto(v => !v)}>
            Escribinos por WhatsApp
          </button>
          {abierto && (
            <ul className="areas">
              {AREAS.map(a => (
                <li key={a.id}>
                  <BotonWa sitio={sitio} area={a.id} className="boton--area" mensaje={`Hola, quiero hacer una consulta de ${a.detalle.toLowerCase()}.`}>
                    <strong>{a.nombre}</strong><span>{a.detalle}</span>
                  </BotonWa>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bloque bloque--mapa">
          <iframe title="Mapa del local" src={`https://www.google.com/maps?q=${q}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          <h2>Dónde estamos y horarios</h2>
          <p>{direccion}</p>
          <dl className="resumen">
            {sitio.horarios.map(h => <div key={h.dia}><dt>{h.dia}</dt><dd>{h.horas}</dd></div>)}
          </dl>
          <a className="boton boton--borde" href={`https://www.google.com/maps/dir/?api=1&destination=${q}`} target="_blank" rel="noopener noreferrer">Cómo llegar</a>
        </section>
      </div>
    </main>
  );
}
