import { useState } from 'react';
import type { Moto } from '../../types';
import { pesos, waLink, type Sitio } from '../datos';
import { Chips, Ejemplo } from '.';

/** Precio base único para toda la web: patentada si está cargado, si no contado. */
export const precioBase = (m: Moto) => m.precioPatentada ?? m.precio;

export function Cotizador({ moto, sitio }: { moto: Moto; sitio: Sitio }) {
  const [anticipo, setAnticipo] = useState('');
  const [medio, setMedio] = useState<'tarjeta' | 'dni'>('tarjeta');
  const base = precioBase(moto);
  const entrega = Math.min(Number(anticipo.replace(/\D/g, '')) || 0, base);
  const resto = base - entrega;
  const { tarjeta, dni, promos } = sitio.financiacion;
  const porcentajes = [0, 20, 30, 50];
  const elegido = porcentajes.find(p => Math.round(base * p / 100) === entrega) ?? null;

  if (!base) return (
    <div className="cotizador">
      <p className="nota">Consultá el precio de este modelo para calcular las cuotas.</p>
      <a className="boton boton--borde" target="_blank" rel="noopener noreferrer"
        href={waLink(sitio.whatsapp.comercial, `Hola, quiero cotizar la ${moto.nombre}.`)}>
        Pedir cotización
      </a>
    </div>
  );

  return (
    <div className="cotizador">
      <label className="campo">
        <span>¿Cuánto entregás de anticipo?</span>
        <input inputMode="numeric" placeholder="$ 0" value={entrega ? pesos(entrega) : ''}
          onChange={e => setAnticipo(e.target.value)} />
      </label>
      <Chips etiqueta="Atajos de anticipo" valor={elegido}
        opciones={porcentajes.map(p => ({ id: p, texto: p ? `${p} %` : 'Nada' }))}
        onChange={p => setAnticipo(String(Math.round(base * p / 100)))} />
      <Chips etiqueta="Medio de financiación" valor={medio} onChange={setMedio}
        opciones={[{ id: 'tarjeta', texto: 'Tarjeta de crédito' }, { id: 'dni', texto: 'Crédito con DNI' }]} />

      <Ejemplo sitio={sitio} />
      <dl className="resumen">
        <div><dt>Precio {moto.precioPatentada ? 'patentada' : 'contado'}</dt><dd>{pesos(base)}</dd></div>
        <div><dt>Anticipo</dt><dd>{pesos(entrega)}</dd></div>
        <div><dt>A financiar</dt><dd>{pesos(resto)}</dd></div>
      </dl>

      {resto === 0 ? <p className="nota">Con ese anticipo no queda nada para financiar.</p> : (
        <table className="tabla">
          <thead><tr><th>Cuotas</th><th>{medio === 'tarjeta' ? 'Valor por cuota' : 'Cuota aproximada'}</th></tr></thead>
          <tbody>
            {medio === 'tarjeta'
              ? tarjeta.map(t => (
                <tr key={t.cuotas}><td>{t.cuotas} cuotas fijas{t.cuotaPorMillon * t.cuotas === 1e6 ? ' sin interés' : ''}</td><td>{pesos(resto / 1e6 * t.cuotaPorMillon)}</td></tr>
              ))
              : dni.map(t => (
                <tr key={t.cuotas}><td>{t.cuotas} cuotas</td><td>{pesos(resto * t.desde / t.cuotas)} a {pesos(resto * t.hasta / t.cuotas)}</td></tr>
              ))}
          </tbody>
        </table>
      )}
      {promos.map(p => <p key={p} className="promo">{p}</p>)}
      <a className="boton boton--borde" target="_blank" rel="noopener noreferrer"
        href={waLink(sitio.whatsapp.comercial, `Hola, quiero cotizar la ${moto.nombre} ${medio === 'dni' ? 'con crédito DNI' : 'con tarjeta'}${entrega ? `, entregando ${pesos(entrega)}` : ' sin anticipo'}.`)}>
        Pedir esta cotización
      </a>
    </div>
  );
}

export function CreditoDni({ sitio, moto }: { sitio: Sitio; moto?: Moto }) {
  const url = sitio.financiacion.quotifyUrl;
  return (
    <section className="bloque">
      <h2>¿Tenés crédito disponible?</h2>
      <p>{url ? 'Analizalo con tu DNI. El análisis lo hace Quotify y queda sujeto a la aprobación de la financiera.'
        : 'Escribinos y lo analizamos con tu DNI. Queda sujeto a la aprobación de la financiera.'}</p>
      <a className="boton boton--rojo" target="_blank" rel="noopener noreferrer"
        href={url ?? waLink(sitio.whatsapp.comercial, `Hola, quiero saber si tengo crédito con DNI${moto ? ` para la ${moto.nombre}` : ''}.`)}>
        {url ? 'Analizar mi crédito' : 'Consultar mi crédito por WhatsApp'}
      </a>
    </section>
  );
}
