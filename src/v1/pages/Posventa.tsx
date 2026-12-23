/** Taller, Repuestos y Accesorios. */
import { useState } from 'react';
import { useData } from '../DataContext';
import type { Sitio } from '../datos';
import { BotonWa, Campo, Chips, FormWa, Pantalla, textoPrecio } from '../ui';
import { asset } from '../datos';
import { clave } from '../planilla';
import { Turnero } from '../ui/Turnero';

export function Taller({ sitio }: { sitio: Sitio }) {
  const { services, turneroUrl, recepcion, turnos } = sitio.taller;
  return (
    <Pantalla titulo="Taller oficial">
      <div className="dos">
        <section className="bloque">
          <h2>Sacá tu turno</h2>
          {recepcion && <p className="nota">{recepcion}</p>}
          <Turnero sitio={sitio} />
          {turneroUrl && !turnos.reservaUrl && <a href={turneroUrl} target="_blank" rel="noopener noreferrer">Turnero de service actual</a>}
        </section>
        <section className="bloque">
          <h2>¿Cuándo le toca el service?</h2>
          <table className="tabla tabla--services">
            <thead><tr><th>Kilómetros</th><th>Qué se hace</th><th>Precio</th></tr></thead>
            <tbody>{services.map(s => <tr key={s.km}><td>{s.km}</td><td>{s.tareas}</td><td>{textoPrecio(sitio, s.precio)}</td></tr>)}</tbody>
          </table>
          <p className="nota">Plan orientativo. El de tu modelo está en el manual de usuario.</p>
        </section>
      </div>
    </Pantalla>
  );
}

export function Repuestos({ sitio }: { sitio: Sitio }) {
  const { motos, combosWeb, planilla } = useData();
  const { mercadoLibreUrl } = sitio.repuestos;
  return (
    <Pantalla titulo="Repuestos originales">
      {mercadoLibreUrl ? (
        <a className="boton-ml" href={mercadoLibreUrl} target="_blank" rel="noopener noreferrer">
          <strong>Comprá en nuestra tienda de Mercado Libre</strong><span>Repuestos y accesorios originales, con envío</span>
        </a>
      ) : (
        <span className="boton-ml boton-ml--sin" aria-disabled="true">
          <strong>Nuestra tienda de Mercado Libre</strong><span>Muy pronto</span>
        </span>
      )}
      <div className="dos">
        <section className="bloque">
          <h2>Combos</h2>
          <ul className="combos">{combosWeb.filter(c => c.publicado).map(c => {
            const precio = planilla?.combos.get(clave(c.nombre))?.precio;
            return (
              <li key={c.id}>
                {c.foto && <img src={asset(c.foto)} alt={c.nombre} loading="lazy" />}
                <h3>{c.nombre}</h3>
                <ul className="lista">{c.items.map(i => <li key={i}>{i}</li>)}</ul>
                <div className="combos__pie">
                  <b>{precio && sitio.mostrarValores ? textoPrecio(sitio, precio) : ''}</b>
                  <BotonWa sitio={sitio} area="repuestos" mensaje={`Hola, quiero consultar por el combo ${c.nombre}.`} className="boton--chico">Consultar</BotonWa>
                </div>
              </li>
            );
          })}</ul>
        </section>
        <section className="bloque">
          <h2>Decinos qué necesitás</h2>
          <p>Repuestos, lubricantes y aceites. Te confirmamos precio y stock.</p>
          <FormWa numero={sitio.whatsapp.repuestos} boton="Consultar por WhatsApp"
            armar={d => `Hola, busco un repuesto.\nMoto: ${d.moto}\nRepuesto: ${d.repuesto}`}>
            <Campo label="Tu moto"><select name="moto">{motos.map(m => <option key={m.id}>{m.nombre}</option>)}<option>Otro modelo</option></select></Campo>
            <Campo label="¿Qué repuesto buscás?"><input name="repuesto" required placeholder="Pastillas de freno delanteras" /></Campo>
          </FormWa>
        </section>
      </div>
    </Pantalla>
  );
}

export function Accesorios({ sitio }: { sitio: Sitio }) {
  const { itemsBoutique, config } = useData();
  const [cat, setCat] = useState('todo');
  const cats = config?.boutique.categorias.filter(c => itemsBoutique.some(i => i.categoria === c.id)) ?? [];
  const lista = cat === 'todo' ? itemsBoutique : itemsBoutique.filter(i => i.categoria === cat);
  return (
    <Pantalla titulo="Accesorios">
      <p className="bajada">Cascos, indumentaria y seguridad. Consultá talles y stock.</p>
      <Chips etiqueta="Categorías" valor={cat} onChange={setCat}
        opciones={[{ id: 'todo', texto: 'Todo' }, ...cats.map(c => ({ id: c.id, texto: c.nombre }))]} />
      <ul className="grilla grilla--accesorios">{lista.map(i => (
        <li key={i.id} className="tarjeta">
          <div className="foto foto--pendiente">Foto pendiente</div>
          <div className="tarjeta__cuerpo">
            <h2>{i.nombre}</h2>
            <b>{textoPrecio(sitio, i.precio)}</b>
            <BotonWa sitio={sitio} area="repuestos" mensaje={`Hola, quiero consultar por: ${i.nombre}.`}>Consultar</BotonWa>
          </div>
        </li>
      ))}</ul>
    </Pantalla>
  );
}
