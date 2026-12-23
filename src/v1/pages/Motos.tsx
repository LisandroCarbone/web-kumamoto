import { Link, useSearchParams } from 'react-router-dom';
import { useData } from '../DataContext';
import { pesos, type Sitio } from '../datos';
import { BotonWa, Chips, Ejemplo, Etiquetas, Foto, Pantalla, textoPrecio } from '../ui';
import { precioBase } from '../ui/Cotizador';

export default function Motos({ sitio }: { sitio: Sitio }) {
  const { motos, categorias } = useData();
  const [params, setParams] = useSearchParams();
  const cat = params.get('categoria') ?? 'todas';
  const presentes = categorias.filter(c => motos.some(m => m.categoria === c.id));
  const otras = [...new Set(motos.map(m => m.categoria))].filter(id => !presentes.some(c => c.id === id));
  const lista = cat === 'todas' ? motos
    : cat === 'plan-honda' ? motos.filter(m => m.planHonda)
    : cat === 'tasa-0' ? motos.filter(m => m.tasaCero)
    : motos.filter(m => m.categoria === cat);
  const marcas = [
    ...(motos.some(m => m.planHonda) ? [{ id: 'plan-honda', texto: 'Plan Honda' }] : []),
    ...(motos.some(m => m.tasaCero) ? [{ id: 'tasa-0', texto: 'Tasa 0' }] : []),
  ];
  const doce = sitio.financiacion.tarjeta.find(t => t.cuotas === 12);
  const nombreCat = (id: string) => categorias.find(c => c.id === id)?.nombre.toLowerCase() ?? id;
  const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <Pantalla titulo="Motos 0 km">
      <Chips etiqueta="Categorías" valor={cat}
        onChange={id => setParams(id === 'todas' ? {} : { categoria: id }, { replace: true })}
        opciones={[{ id: 'todas', texto: 'Todas' }, ...marcas, ...[...presentes.map(c => c.id), ...otras].map(id => ({ id, texto: capital(nombreCat(id)) }))]} />
      <ul className="grilla grilla--motos">
        {lista.map(m => (
          <li key={m.id} className="tarjeta">
            <Link to={`/motos/${m.id}`} className="tarjeta__foto" tabIndex={-1} aria-hidden="true"><Foto moto={m} sitio={sitio} /></Link>
            <Etiquetas moto={m} />
            <div className="tarjeta__cuerpo">
              <h2>{m.nombre}</h2>
              <p className="tarjeta__sub">{m.slogan}</p>
              <div className="precios">
                <div><small>Precio contado</small><b>{textoPrecio(sitio, m.precio)}</b></div>
                {sitio.mostrarValores && doce && precioBase(m) > 0 && (
                  <div><small>o 12 cuotas de</small><b className="rojo">{pesos(precioBase(m) / 1e6 * doce.cuotaPorMillon)}</b></div>
                )}
              </div>
              <div className="acciones">
                <BotonWa sitio={sitio} area="comercial" mensaje={m.stock === false ? `Hola, ¿cuándo vuelve a entrar la ${m.nombre}?` : `Hola, me interesa la ${m.nombre}.`} className="boton--crece">{m.stock === false ? 'Consultar ingreso' : 'Quiero esta moto'}</BotonWa>
                <Link className="boton boton--borde" to={`/motos/${m.id}`}>Ficha</Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <p className="nota">Consultá con Ventas el costo de patentamiento y gestoría.</p>
      <Ejemplo sitio={sitio} />
    </Pantalla>
  );
}
