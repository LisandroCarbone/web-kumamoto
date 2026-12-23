import { useEffect, useState, type FormEvent } from 'react';
import { useData } from '../DataContext';
import { waLink, type Sitio } from '../datos';
import { Campo } from '.';

interface Hora { hora: string; lugares?: number }

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const texto = (fecha: string, o: Intl.DateTimeFormatOptions) => new Date(`${fecha}T12:00:00`).toLocaleDateString('es-AR', o);
const yaPaso = (fecha: string, hora: string) => new Date(`${fecha}T${hora}:00`) <= new Date();

/** Próximos días de taller (lunes a sábado) que todavía tengan algún horario por delante. */
function proximosDias(horarios: string[]) {
  const dias: string[] = [];
  for (let i = 0; dias.length < 18 && i < 30; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const fecha = iso(d);
    if (d.getDay() !== 0 && horarios.some(h => !yaPaso(fecha, h))) dias.push(fecha);
  }
  return dias;
}

/** Con los flujos de n8n conectados reserva en la agenda de Google; si no, manda el pedido por WhatsApp. */
export function Turnero({ sitio }: { sitio: Sitio }) {
  const { motos } = useData();
  const { disponibilidadUrl, reservaUrl, horarios } = sitio.taller.turnos;
  const enLinea = Boolean(disponibilidadUrl && reservaUrl);
  const [dias] = useState(() => proximosDias(horarios));
  const [fecha, setFecha] = useState(dias[0]);
  const [hora, setHora] = useState<string | null>(null);
  const [libres, setLibres] = useState<Hora[] | 'cargando' | 'error'>('cargando');
  const [vuelta, setVuelta] = useState(0);
  const [estado, setEstado] = useState<'' | 'enviando' | 'ok' | 'ocupado' | 'limite' | 'error' | 'whatsapp'>('');
  const [linkWa, setLinkWa] = useState('');

  useEffect(() => {
    let vigente = true;
    setHora(null);
    if (!enLinea) {
      setLibres(horarios.filter(h => !yaPaso(fecha, h)).map(h => ({ hora: h })));
      return;
    }
    setLibres('cargando');
    fetch(`${disponibilidadUrl}?fecha=${fecha}`, { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => { if (vigente) setLibres(Array.isArray(d.horarios) ? d.horarios : 'error'); })
      // Si la agenda no responde no se muestran horarios: mejor eso que dar un turno ocupado.
      .catch(() => { if (vigente) setLibres('error'); });
    return () => { vigente = false; };
  }, [fecha, vuelta, enLinea, disponibilidadUrl, horarios]);

  async function reservar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (!hora) return;
    if (!enLinea) {
      const link = waLink(sitio.whatsapp.servicio, [
        `Hola, quiero un turno de taller para el ${texto(fecha, { weekday: 'long', day: 'numeric', month: 'long' })} a las ${hora}.`,
        `Nombre: ${d.nombre}`, `Moto: ${d.moto}${d.patente ? ` (${d.patente})` : ''}`, `Service: ${d.service}`,
        d.comentario && `Comentario: ${d.comentario}`,
      ].filter(Boolean).join('\n'));
      window.open(link, '_blank', 'noopener');
      setLinkWa(link);
      setEstado('whatsapp');
      return;
    }
    setEstado('enviando');
    try {
      const r = await fetch(reservaUrl!, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...d, fecha, hora }) });
      const respuesta = await r.json();
      if (respuesta.ok) setEstado('ok');
      else if (respuesta.motivo === 'ocupado') { setEstado('ocupado'); setVuelta(v => v + 1); }
      else setEstado(respuesta.motivo === 'limite' ? 'limite' : 'error');
    } catch {
      setEstado('error');
    }
  }

  const dia = texto(fecha, { weekday: 'long', day: 'numeric', month: 'long' });

  if (estado === 'ok') return (
    <div className="turnero">
      <p className="admin-ok" role="status"><strong>¡Listo! Tu turno quedó reservado</strong> para el {dia} a las {hora}.</p>
      <button type="button" className="boton boton--borde" onClick={() => { setEstado(''); setVuelta(v => v + 1); }}>Sacar otro turno</button>
    </div>
  );

  return (
    <div className="turnero">
      <h3>1. Elegí el día</h3>
      <div className="turnero__dias" role="group" aria-label="Día">
        {dias.map(f => (
          <button key={f} type="button" className="turnero__dia" aria-pressed={f === fecha} onClick={() => { setFecha(f); setEstado(''); }}>
            <span>{texto(f, { weekday: 'short' })}</span><b>{texto(f, { day: 'numeric' })}</b><span>{texto(f, { month: 'short' })}</span>
          </button>
        ))}
      </div>

      <h3>2. Elegí el horario</h3>
      {estado === 'ocupado' && <p className="aviso" role="alert">Ese horario se acaba de completar. Elegí otro.</p>}
      {libres === 'cargando' ? <p className="nota">Buscando horarios…</p>
        : libres === 'error' ? <p className="aviso">No pudimos consultar la agenda. Pedí tu turno por WhatsApp.</p>
        : libres.length === 0 ? <p className="nota">No quedan horarios ese día. Probá con otro.</p>
        : (
          <div className="chips" role="group" aria-label="Horario">
            {libres.map(h => (
              <button key={h.hora} type="button" className="chip" aria-pressed={h.hora === hora} onClick={() => setHora(h.hora)}>
                {h.hora}{h.lugares === 1 ? ' · último lugar' : ''}
              </button>
            ))}
          </div>
        )}
      {libres === 'error' && <a className="boton boton--wa" target="_blank" rel="noopener noreferrer" href={waLink(sitio.whatsapp.servicio, `Hola, quiero un turno de taller para el ${dia}.`)}>Pedir turno por WhatsApp</a>}

      {hora && (
        <form className="formulario" onSubmit={reservar}>
          <h3>3. Tus datos</h3>
          <Campo label="Nombre y apellido"><input name="nombre" required minLength={2} maxLength={60} autoComplete="name" /></Campo>
          <Campo label="Celular"><input name="telefono" required type="tel" inputMode="tel" minLength={8} maxLength={20} autoComplete="tel" /></Campo>
          {enLinea && <Campo label="Email (opcional, para la confirmación)"><input name="email" type="email" maxLength={80} autoComplete="email" /></Campo>}
          <div className="par">
            <Campo label="Tu moto"><select name="moto">{motos.map(m => <option key={m.id}>{m.nombre}</option>)}<option>Otro modelo</option></select></Campo>
            <Campo label="Patente (opcional)"><input name="patente" maxLength={10} /></Campo>
          </div>
          <Campo label="¿Qué necesitás?">
            <select name="service">{sitio.taller.services.map(s => <option key={s.km}>Service {s.km}</option>)}<option>Otro arreglo</option></select>
          </Campo>
          <Campo label="Comentario (opcional)"><input name="comentario" maxLength={300} /></Campo>
          {/* Trampa para bots: las personas no lo ven. */}
          <input name="web" className="turnero__trampa" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          {estado === 'limite' && <p className="aviso" role="alert">Ya se pidieron varios turnos seguidos. Escribinos por WhatsApp y lo coordinamos.</p>}
          {estado === 'error' && <p className="aviso" role="alert">No se pudo reservar. Probá de nuevo o pedilo por WhatsApp.</p>}
          {estado === 'whatsapp' && <p className="admin-ok" role="status">Mandá el mensaje en WhatsApp y te confirmamos. <a href={linkWa} target="_blank" rel="noopener noreferrer">Abrir WhatsApp</a></p>}
          <button type="submit" className="boton boton--rojo" disabled={estado === 'enviando'}>
            {estado === 'enviando' ? 'Reservando…' : enLinea ? `Reservar ${dia} ${hora}` : 'Pedir este turno por WhatsApp'}
          </button>
        </form>
      )}
    </div>
  );
}
