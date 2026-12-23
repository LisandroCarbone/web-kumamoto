import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../DataContext';
import { SPEC_LABELS } from '../../services/dataService';
import { asset, type Sitio } from '../datos';
import { BotonWa, Etiquetas, Foto, Pantalla, textoPrecio, tieneFoto } from '../ui';
import { Cotizador, CreditoDni } from '../ui/Cotizador';

export default function Moto({ sitio }: { sitio: Sitio }) {
  const { id } = useParams();
  const { motos } = useData();
  const [foto, setFoto] = useState(0);
  const moto = motos.find(m => m.id === id);

  if (!moto) {
    return (
      <Pantalla titulo="Moto no encontrada" volver="/motos" volverTexto="Motos">
        <p>Ese modelo no está en el catálogo.</p>
        <Link className="boton boton--rojo" to="/motos">Ver todas las motos</Link>
      </Pantalla>
    );
  }
  const fotos = moto.imagenes?.length ? moto.imagenes : [moto.imagen];
  return (
    <Pantalla titulo={moto.nombre} volver="/motos" volverTexto="Motos">
      <div className="detalle">
        <div className="detalle__foto">
          {tieneFoto(moto, sitio) ? (
            <>
              <img className="foto foto--grande" src={asset(fotos[foto] ?? fotos[0])} alt={moto.nombre} />
              <div className="miniaturas">
                {fotos.map((f, i) => (
                  <button key={f} type="button" aria-label={`Foto ${i + 1}`} aria-pressed={i === foto} onClick={() => setFoto(i)}>
                    <img src={asset(f)} alt="" />
                  </button>
                ))}
              </div>
            </>
          ) : <Foto sitio={sitio} className="foto--grande" />}
          <Etiquetas moto={moto} />
          {moto.planHonda && <Link className="boton boton--borde" to="/plan-de-ahorro">Ver el plan de ahorro de este modelo</Link>}
          <p>{moto.descripcion}</p>
          {moto.colores.length > 0 && <p className="nota">Colores: {moto.colores.join(', ')}.</p>}
        </div>

        <div className="detalle__precio">
          <section className="bloque">
            <div className="precios precios--grandes">
              <div><small>Contado</small><b>{textoPrecio(sitio, moto.precio)}</b></div>
              <div><small>Contado patentada</small><b className="rojo">{textoPrecio(sitio, moto.precioPatentada ?? null)}</b></div>
            </div>
            <Cotizador moto={moto} sitio={sitio} />
          </section>
          <CreditoDni sitio={sitio} moto={moto} />
          <BotonWa sitio={sitio} area="comercial" mensaje={moto.stock === false ? `Hola, ¿cuándo vuelve a entrar la ${moto.nombre}?` : `Hola, quiero consultar por la ${moto.nombre}.`}>{moto.stock === false ? 'Consultar ingreso por WhatsApp' : 'Consultar esta moto por WhatsApp'}</BotonWa>
        </div>

        {Object.values(moto.specs).some(Boolean) && <section className="bloque detalle__ficha">
          <h2>Ficha técnica</h2>
          <dl className="resumen">
            {Object.entries(moto.specs).map(([k, v]) => <div key={k}><dt>{SPEC_LABELS[k] ?? k}</dt><dd>{v}</dd></div>)}
          </dl>
          <p className="nota">Ficha orientativa, confirmá los datos con Ventas.</p>
        </section>}
      </div>
    </Pantalla>
  );
}
