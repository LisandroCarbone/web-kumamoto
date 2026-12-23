import { useEffect, type ReactNode, type FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Moto } from '../../types';
import { asset, pesos, waLink, type Sitio, esSubida } from '../datos';

export function Pantalla({ titulo, volver = '/', volverTexto = 'Inicio', ancho, children }:
  { titulo: string; volver?: string; volverTexto?: string; ancho?: 'angosto'; children: ReactNode }) {
  useEffect(() => { document.title = `${titulo} | Kumamoto Honda`; }, [titulo]);
  return (
    <main className={`pantalla${ancho ? ' pantalla--angosta' : ''}`}>
      <div className="encabezado">
        <Link to={volver} className="volver">← {volverTexto}</Link>
        <h1>{titulo}</h1>
      </div>
      {children}
    </main>
  );
}

/** Las fotos subidas desde el admin siempre se muestran; las viejas de ejemplo no. */
export const tieneFoto = (moto: Moto, sitio: Sitio) =>
  Boolean(moto.imagen) && (sitio.fotosReales || esSubida(moto.imagen));

export function Etiquetas({ moto }: { moto: Moto }) {
  if (!moto.planHonda && !moto.tasaCero && moto.stock !== false) return null;
  return (
    <span className="etiquetas">
      {moto.stock === false && <span className="etiqueta etiqueta--sinstock">Sin stock</span>}
      {moto.planHonda && <span className="etiqueta etiqueta--plan">Plan Honda</span>}
      {moto.tasaCero && <span className="etiqueta etiqueta--tasa">Tasa 0</span>}
    </span>
  );
}

export function Foto({ moto, sitio, className = '' }: { moto?: Moto; sitio: Sitio; className?: string }) {
  // Un link de Drive sin compartir no carga: mejor "Foto pendiente" que una imagen rota.
  const [rota, setRota] = useState('');
  if (moto && tieneFoto(moto, sitio) && rota !== moto.imagen) {
    return <img className={`foto ${className}`} src={asset(moto.imagen)} alt={moto.nombre} loading="lazy" onError={() => setRota(moto.imagen)} />;
  }
  return <div className={`foto foto--pendiente ${className}`}>Foto pendiente</div>;
}

export function Ejemplo({ sitio }: { sitio: Sitio }) {
  if (sitio.preciosConfirmados) return null;
  return <p className="aviso">Valores de ejemplo. Precios y recargos a confirmar: consultanos antes de decidir.</p>;
}

export const textoPrecio = (sitio: Sitio, precio: number | null | undefined) =>
  sitio.mostrarValores && precio ? pesos(precio) : 'Consultar';

export function BotonWa({ sitio, area, mensaje, children, className = '' }:
  { sitio: Sitio; area: keyof Sitio['whatsapp']; mensaje: string; children: ReactNode; className?: string }) {
  return (
    <a className={`boton boton--wa ${className}`} href={waLink(sitio.whatsapp[area], mensaje)} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

/** Formulario que arma el mensaje y abre WhatsApp. No guarda ni envía datos a ningún servidor. */
export function FormWa({ numero, armar, boton, children }:
  { numero: string; armar: (d: Record<string, string>) => string; boton: string; children: ReactNode }) {
  const [url, setUrl] = useState<string | null>(null);
  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const link = waLink(numero, armar(datos));
    window.open(link, '_blank', 'noopener');
    setUrl(link);
  }
  return (
    <form className="formulario" onSubmit={enviar} onChange={() => setUrl(null)}>
      {children}
      <button type="submit" className="boton boton--rojo">{boton}</button>
      {url && (
        <p className="nota" role="status">
          Falta un paso: mandá el mensaje en WhatsApp. ¿No se abrió?{' '}
          <a href={url} target="_blank" rel="noopener noreferrer">Abrilo desde acá</a>.
        </p>
      )}
    </form>
  );
}

export function Campo({ label, children }: { label: string; children: ReactNode }) {
  return <label className="campo"><span>{label}</span>{children}</label>;
}

export function Chips<T extends string | number>({ opciones, valor, onChange, etiqueta }:
  { opciones: { id: T; texto: string }[]; valor: T | null; onChange: (v: T) => void; etiqueta: string }) {
  return (
    <div className="chips" role="group" aria-label={etiqueta}>
      {opciones.map(o => (
        <button key={o.id} type="button" className="chip" aria-pressed={valor === o.id} onClick={() => onChange(o.id)}>
          {o.texto}
        </button>
      ))}
    </div>
  );
}
