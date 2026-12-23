/** Videos y privacidad. */
import { useData } from '../DataContext';
import type { Sitio } from '../datos';
import { Pantalla } from '../ui';

export function Videos({ sitio }: { sitio: Sitio }) {
  const { config } = useData();
  const redes = config?.concesionaria.redesSociales;
  return (
    <Pantalla titulo="Videos">
      {sitio.videos.length ? (
        <ul className="grilla">{sitio.videos.map(v => (
          <li key={v.url} className="tarjeta tarjeta__cuerpo"><small>{v.categoria}</small>
            <a href={v.url} target="_blank" rel="noopener noreferrer">{v.titulo}</a></li>
        ))}</ul>
      ) : (
        <section className="bloque">
          <h2>Todavía no hay videos cargados</h2>
          <p>Vamos a subir entregas, recorridas por los modelos y tips de mantenimiento.</p>
          {redes && <a className="boton boton--borde" href={redes.instagram} target="_blank" rel="noopener noreferrer">Seguinos en Instagram</a>}
        </section>
      )}
    </Pantalla>
  );
}

export function Privacidad() {
  const { config } = useData();
  return (
    <Pantalla titulo="Privacidad" ancho="angosto">
      <section className="bloque">
        <p>Los formularios de este sitio no guardan tus datos: arman un mensaje y abren WhatsApp. Lo que mandás queda en esa conversación y lo usamos para responder tu consulta.</p>
        <p>El mapa es de Google y puede usar sus propias cookies.</p>
        <p>Para consultar, corregir o borrar tus datos, escribinos a {config?.concesionaria.email}.</p>
      </section>
    </Pantalla>
  );
}
