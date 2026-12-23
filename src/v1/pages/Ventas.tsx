/** Plan de ahorro, Usados y Test ride. */
import { useData } from '../DataContext';
import type { Sitio } from '../datos';
import { Link } from 'react-router-dom';
import { BotonWa, Campo, Ejemplo, Foto, FormWa, Pantalla, textoPrecio } from '../ui';
import { waLink } from '../datos';
import { clave } from '../planilla';
import type { Moto } from '../../types';

function OpcionesMoto() {
  const { motos } = useData();
  return <>{motos.map(m => <option key={m.id}>{m.nombre}</option>)}</>;
}

const TIPO: Record<string, string> = { business: 'Calle', 'on-off': 'On/Off', cub: 'Cub', scooter: 'Scooter' };
const cilindrada = (m: Moto) => m.cilindrada ?? (Number(/(\d+)\s*cc/i.exec(m.specs.motor ?? '')?.[1]) || null);

export function PlanAhorro({ sitio }: { sitio: Sitio }) {
  const { motos, planilla } = useData();
  const { preguntas, urlHonda } = sitio.planAhorro;
  // En el orden de la hoja Plan Honda de la planilla; las que no están, al final.
  const orden = [...(planilla?.planes.keys() ?? [])];
  const puesto = (m: Moto) => (orden.indexOf(clave(m.nombre)) + 1 || orden.length + 1);
  const planes = motos.filter(m => m.planHonda).sort((a, b) => puesto(a) - puesto(b)).map(m => ({ moto: m, v: planilla?.planes.get(clave(m.nombre)) }));
  const valor = (n: number | null | undefined) => (sitio.mostrarValores && n ? '$' + Math.round(n).toLocaleString('es-AR') : 'Consultar');
  const cuotasDesde = planes.flatMap(p => (p.v?.cuotaResto ? [p.v.cuotaResto] : []));
  const plazos = [...new Set(planes.flatMap(p => (p.v?.meses ? [p.v.meses] : [])))].sort((a, b) => a - b);
  const vigencia = planes.find(p => p.v?.vigencia)?.v?.vigencia;
  const pasos = [
    ['Elegís tu Honda', 'Escogés el modelo y te suscribís al plan.'],
    ['Pagás tu cuota', 'Cada mes pagás una cuota que se calcula sobre el valor de la moto vigente.'],
    ['Adjudicación', 'Todos los meses hay un acto: la moto se entrega por sorteo o por licitación.'],
    ['Retirás tu 0 km', 'Una vez adjudicado, retirás tu Honda y seguís pagando las cuotas restantes.'],
  ];
  return (
    <Pantalla titulo="Plan de ahorro Honda">
      <section className="plan-cabecera">
        <h2>Tu Honda 0 km, en cuotas</h2>
        <p>Con Honda Plan pagás tu moto 0 km en cuotas, en pesos. Suscribite en Kumamoto, concesionario oficial.</p>
        {planes.length > 0 && (
          <dl className="plan-datos">
            <div><dd>{planes.length}</dd><dt>modelos</dt></div>
            {sitio.mostrarValores && cuotasDesde.length > 0 && <div><dd>{valor(Math.min(...cuotasDesde))}</dd><dt>cuota desde</dt></div>}
            {plazos.length > 0 && <div><dd>{plazos.join(' y ')}</dd><dt>cuotas</dt></div>}
          </dl>
        )}
      </section>

      <section>
        <h2 className="titulo-planes">Cómo funciona</h2>
        <ol className="plan-pasos">{pasos.map(([a, b]) => <li key={a}><strong>{a}</strong><span>{b}</span></li>)}</ol>
      </section>

      <section>
        <h2 className="titulo-planes">Planes vigentes</h2>
        {planes.length ? (
          <ul className="planes">{planes.map(({ moto, v }) => (
            <li key={moto.id} className="plan-card">
              <div className="plan-card__cabeza">
                <h3>{moto.nombre}</h3>
                <span>{[TIPO[moto.categoria] ?? moto.categoria, cilindrada(moto) && `${cilindrada(moto)} cc`].filter(Boolean).join(' · ')}</span>
              </div>
              <Link to={`/motos/${moto.id}`} className="plan-card__foto" tabIndex={-1} aria-hidden="true"><Foto moto={moto} sitio={sitio} /></Link>
              <div className="plan-card__cuerpo">
                {moto.stock === false && <p className="etiquetas"><span className="etiqueta etiqueta--sinstock">Sin stock</span></p>}
                <p className="plan-card__plan"><b>Plan 100%</b>{v?.meses ? ` · ${v.meses} cuotas` : ''}</p>
                <p className="plan-card__rotulo">Cuota desde</p>
                <p className="plan-card__precio">{valor(v?.cuotaResto)}</p>
                <p className="plan-card__rango">{v?.meses ? `de la cuota 5 a la ${v.meses}` : 'Pedinos el valor de este plan'}</p>
                <dl>
                  <div><dt>Cuota 1</dt><dd>{valor(v?.cuota1)}</dd></div>
                  <div><dt>Cuotas 2 a 4</dt><dd>{valor(v?.cuotas2a4)}</dd></div>
                  <div><dt>Cuotas 5 a {v?.meses || 'final'}</dt><dd>{valor(v?.cuotaResto)}</dd></div>
                  <div><dt>Valor móvil</dt><dd>{valor(v?.valorMovil)}</dd></div>
                </dl>
                <a className="plan-card__boton" target="_blank" rel="noopener noreferrer"
                  href={waLink(sitio.whatsapp.comercial, `Hola, quiero suscribirme al plan de ahorro de la ${moto.nombre}.`)}>Quiero este plan</a>
                <Link className="plan-card__boton plan-card__boton--borde" to={`/motos/${moto.id}`}>Ver la moto</Link>
              </div>
            </li>
          ))}</ul>
        ) : (
          <div className="bloque">
            <p>Estamos actualizando nuestros planes. Consultanos o mirá los oficiales de Honda.</p>
            <BotonWa sitio={sitio} area="comercial" mensaje="Hola, quiero información sobre el plan de ahorro.">Consultar por WhatsApp</BotonWa>
          </div>
        )}
        {vigencia && <p className="nota plan-legal">Valores vigentes desde el {vigencia}, según Honda Plan (hondaplan.com.ar). Las cuotas se recalculan según el valor móvil vigente al momento del pago. No incluyen accesorios ni gastos de entrega.</p>}
        <Ejemplo sitio={sitio} />
        <a className="boton boton--borde" href={urlHonda} target="_blank" rel="noopener noreferrer">Ver Honda Plan de ahorro</a>
      </section>

      {preguntas.length > 0 && (
        <section>
          <h2 className="titulo-planes">Preguntas frecuentes</h2>
          <div className="bloque">{preguntas.map(q => <details key={q.p}><summary>{q.p}</summary><p>{q.r}</p></details>)}</div>
        </section>
      )}
    </Pantalla>
  );
}

export function Usados({ sitio }: { sitio: Sitio }) {
  const { enVenta } = sitio.usados;
  return (
    <Pantalla titulo="Usados y permutas" ancho="angosto">
      <section className="bloque">
        <h2>Tomamos tu moto como parte de pago</h2>
        <p>Completá los datos y te pasamos una cotización por WhatsApp. Las fotos (frente, costados y tablero) mandalas en el mismo chat.</p>
        <FormWa numero={sitio.whatsapp.comercial} boton="Pedir cotización"
          armar={d => `Hola, quiero entregar mi moto como parte de pago.\nMi moto: ${d.marca} ${d.modelo}, año ${d.anio}, ${d.km} km.\nQuiero llevarme: ${d.quiero}.\nAhora te mando las fotos.`}>
          <div className="par">
            <Campo label="Marca"><input name="marca" required placeholder="Honda" /></Campo>
            <Campo label="Modelo"><input name="modelo" required placeholder="CG 150" /></Campo>
            <Campo label="Año"><input name="anio" required type="number" min="1980" max="2027" placeholder="2020" /></Campo>
            <Campo label="Kilómetros"><input name="km" required type="number" min="0" placeholder="15000" /></Campo>
          </div>
          <Campo label="¿Qué moto querés llevarte?"><select name="quiero"><OpcionesMoto /></select></Campo>
        </FormWa>
      </section>
      {enVenta.length > 0 && (
        <section className="bloque">
          <h2>Usados en venta</h2>
          <ul className="grilla">{enVenta.map(u => (
            <li key={u.modelo + u.km} className="tarjeta tarjeta__cuerpo"><h3>{u.modelo} {u.anio}</h3><p>{u.km.toLocaleString('es-AR')} km</p><b>{textoPrecio(sitio, u.precio)}</b></li>
          ))}</ul>
        </section>
      )}
    </Pantalla>
  );
}

export function TestRide({ sitio }: { sitio: Sitio }) {
  const hoy = new Date().toLocaleDateString('en-CA');
  return (
    <Pantalla titulo="Test ride" ancho="angosto">
      <section className="bloque">
        <h2>Probala antes de comprarla</h2>
        <p>Vas a necesitar:</p>
        <ul className="lista">{sitio.testRide.requisitos.map(r => <li key={r}>{r}</li>)}</ul>
        <FormWa numero={sitio.whatsapp.comercial} boton="Pedir test ride"
          armar={d => `Hola, quiero hacer un test ride.\nNombre: ${d.nombre}\nMoto: ${d.moto}\nDía preferido: ${d.dia.split('-').reverse().join('/')}`}>
          <Campo label="Moto que querés probar"><select name="moto"><OpcionesMoto /></select></Campo>
          <Campo label="Día preferido"><input name="dia" type="date" required min={hoy} /></Campo>
          <Campo label="Nombre"><input name="nombre" required autoComplete="name" /></Campo>
        </FormWa>
      </section>
    </Pantalla>
  );
}
