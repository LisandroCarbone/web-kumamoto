import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useData } from '../DataContext';
import { SPEC_LABELS } from '../../services/dataService';
import type { Combo, Moto, Spec } from '../../types';
import { asset, esSubida, pesos } from '../datos';
import { borrarPrueba, DEMO } from '../prueba';
import { clave } from '../planilla';
import { Campo, Chips, Pantalla } from '../ui';
import { guardar, subirFoto } from './api';

const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
const idLibre = (nombre: string, usados: string[]) => {
  const base = slug(nombre);
  let id = base, n = 2;
  while (usados.includes(id)) id = `${base}-${n++}`;
  return id;
};

const MOTO_NUEVA: Moto = {
  id: '', nombre: '', categoria: 'cub', precio: 0, imagen: '', imagenes: [], slogan: '', descripcion: '', specs: {},
  colores: [], stock: true, nuevo: true, destacado: false, publicada: true, planHonda: false, tasaCero: false,
};

/** Ejecuta un guardado y muestra cómo salió. */
function useGuardado() {
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  async function hacer(accion: () => Promise<unknown>, listo = 'Guardado.') {
    setOcupado(true);
    setAviso(null);
    try {
      await accion();
      setAviso({ ok: true, texto: listo });
      return true;
    } catch (e) {
      setAviso({ ok: false, texto: (e as Error).message });
      return false;
    } finally {
      setOcupado(false);
    }
  }
  const cartel = aviso && <p className={aviso.ok ? 'admin-ok' : 'aviso'} role="status">{aviso.texto}</p>;
  return { hacer, ocupado, cartel };
}

function Borrar({ onClick }: { onClick: () => void }) {
  const [seguro, setSeguro] = useState(false);
  return (
    <button type="button" className="boton boton--borde admin-borrar" onClick={() => (seguro ? onClick() : setSeguro(true))} onBlur={() => setSeguro(false)}>
      {seguro ? '¿Seguro? Borrar' : 'Borrar'}
    </button>
  );
}

function Fotos({ fotos, nombre, onChange, hacer }: { fotos: string[]; nombre: string; onChange: (f: string[]) => void; hacer: ReturnType<typeof useGuardado>['hacer'] }) {
  async function elegir(e: ChangeEvent<HTMLInputElement>) {
    const archivos = Array.from(e.target.files ?? []);
    e.target.value = '';
    await hacer(async () => {
      const nuevas: string[] = [];
      for (const a of archivos) nuevas.push(await subirFoto(a, nombre || 'foto'));
      onChange([...fotos, ...nuevas]);
    }, 'Foto subida. Falta guardar la publicación.');
  }
  return (
    <div className="campo">
      <span>Fotos (la primera es la portada)</span>
      {fotos.length > 0 && (
        <ul className="admin-fotos">{fotos.map((f, i) => (
          <li key={f}>
            <img src={asset(f)} alt={`Foto ${i + 1}`} />
            {i > 0 && <button type="button" onClick={() => onChange([f, ...fotos.filter(x => x !== f)])}>Portada</button>}
            <button type="button" onClick={() => onChange(fotos.filter(x => x !== f))}>Sacar</button>
          </li>
        ))}</ul>
      )}
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={elegir} />
    </div>
  );
}

function FormMoto({ inicial, cerrar }: { inicial: Moto; cerrar: () => void }) {
  const { crudas, categorias, planilla, recargar } = useData();
  const { hacer, ocupado, cartel } = useGuardado();
  // Las fotos de ejemplo de la web anterior no se muestran acá: solo las subidas por el admin.
  const [m, setM] = useState<Moto>(inicial);
  const [fotos, setFotos] = useState<string[]>(() => (inicial.imagenes?.length ? inicial.imagenes : [inicial.imagen]).filter(esSubida));
  const [colores, setColores] = useState(inicial.colores.join(', '));
  const poner = <K extends keyof Moto>(k: K, v: Moto[K]) => setM(a => ({ ...a, [k]: v }));
  const precio = planilla?.precios.get(clave(m.nombre));

  const casilla = (k: 'publicada' | 'stock' | 'planHonda' | 'tasaCero' | 'nuevo' | 'destacado', texto: string) => (
    <label className="admin-casilla"><input type="checkbox" checked={k === 'publicada' ? m.publicada !== false : Boolean(m[k])} onChange={e => poner(k, e.target.checked)} /> {texto}</label>
  );

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const id = m.id || idLibre(m.nombre, crudas.map(x => x.id));
    const moto: Moto = {
      ...m, id, nombre: m.nombre.trim(),
      colores: colores.split(',').map(c => c.trim()).filter(Boolean),
      imagen: fotos[0] ?? (esSubida(inicial.imagen) ? '' : inicial.imagen),
      imagenes: fotos.length ? fotos : (inicial.imagenes ?? []).filter(f => !esSubida(f)),
    };
    const lista = m.id ? crudas.map(x => (x.id === id ? moto : x)) : [...crudas, moto];
    if (await hacer(async () => { await guardar('motos', lista); await recargar(); })) cerrar();
  }

  return (
    <form className="bloque formulario" onSubmit={enviar}>
      <h2>{inicial.id ? `Editar ${inicial.nombre}` : 'Moto nueva'}</h2>
      <Campo label="Nombre del modelo"><input required value={m.nombre} onChange={e => poner('nombre', e.target.value)} placeholder="XR 150 L" /></Campo>
      <p className="nota">
        El precio sale de la planilla (hoja Precios, con el mismo nombre).{' '}
        {precio?.contado ? `Hoy: ${pesos(precio.contado)}.` : 'Este nombre todavía no tiene precio ahí.'}
      </p>
      <div className="par">
        <Campo label="Categoría">
          <select value={m.categoria} onChange={e => poner('categoria', e.target.value)}>
            {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </Campo>
        <Campo label="Cilindrada (cc)"><input type="number" min="0" value={m.cilindrada ?? ''} onChange={e => poner('cilindrada', Number(e.target.value) || undefined)} /></Campo>
      </div>
      {precio && <p className="nota">Plan Honda, Tasa 0, sin stock y ocultar se marcan en la planilla (hoja Precios).</p>}
      <fieldset className="admin-tags">
        <legend>Etiquetas</legend>
        {precio?.planHonda === undefined && casilla('planHonda', 'Plan Honda')}
        {precio?.tasaCero === undefined && casilla('tasaCero', 'Tasa 0')}
        {casilla('nuevo', 'Nueva')}
        {casilla('destacado', 'Destacada')}
        {precio?.sinStock === undefined && casilla('stock', 'Hay stock')}
        {precio?.ocultar === undefined && casilla('publicada', 'Se ve en la web')}
      </fieldset>
      <Fotos fotos={fotos} nombre={m.nombre} onChange={setFotos} hacer={hacer} />
      <Campo label="Frase corta"><input value={m.slogan} onChange={e => poner('slogan', e.target.value)} /></Campo>
      <Campo label="Descripción"><textarea rows={4} value={m.descripcion} onChange={e => poner('descripcion', e.target.value)} /></Campo>
      <Campo label="Colores (separados por coma)"><input value={colores} onChange={e => setColores(e.target.value)} placeholder="Rojo, Negro" /></Campo>
      <details>
        <summary>Ficha técnica</summary>
        <div className="formulario">
          {Object.entries(SPEC_LABELS).map(([k, t]) => (
            <Campo key={k} label={t}><input value={m.specs[k as keyof Spec] ?? ''} onChange={e => poner('specs', { ...m.specs, [k]: e.target.value || undefined })} /></Campo>
          ))}
        </div>
      </details>
      {cartel}
      <div className="admin-acciones">
        <button type="submit" className="boton boton--rojo" disabled={ocupado}>Guardar moto</button>
        <button type="button" className="boton boton--borde" onClick={cerrar}>Cancelar</button>
        {inicial.id && <Borrar onClick={async () => { if (await hacer(async () => { await guardar('motos', crudas.filter(x => x.id !== inicial.id)); await recargar(); })) cerrar(); }} />}
      </div>
    </form>
  );
}

function Motos() {
  const { crudas, motos, planilla, recargar } = useData();
  const { hacer, ocupado, cartel } = useGuardado();
  const [editando, setEditando] = useState<Moto | null>(null);
  const [buscar, setBuscar] = useState('');
  if (editando) return <FormMoto inicial={editando} cerrar={() => setEditando(null)} />;

  const alternar = (id: string, k: 'planHonda' | 'tasaCero') =>
    hacer(async () => { await guardar('motos', crudas.map(m => (m.id === id ? { ...m, [k]: !m[k] } : m))); await recargar(); });
  const lista = crudas.filter(m => clave(m.nombre).includes(clave(buscar)));

  /** Botón para marcar la etiqueta; si la maneja la planilla queda fijo y muestra lo que dice la hoja. */
  const chip = (m: Moto, k: 'planHonda' | 'tasaCero', texto: string) => {
    const hoja = planilla?.precios.get(clave(m.nombre))?.[k];
    return <button type="button" className="chip" disabled={ocupado || hoja !== undefined} title={hoja === undefined ? undefined : 'Se cambia en la planilla'}
      aria-pressed={hoja ?? Boolean(m[k])} onClick={() => alternar(m.id, k)}>{texto}</button>;
  };

  return (
    <section className="bloque">
      <button type="button" className="boton boton--rojo" onClick={() => setEditando(MOTO_NUEVA)}>+ Nueva moto</button>
      <Campo label="Buscar"><input value={buscar} onChange={e => setBuscar(e.target.value)} placeholder="Wave" /></Campo>
      <p className="nota">Plan Honda hoy: {motos.filter(m => m.planHonda).length}. Tasa 0 hoy: {motos.filter(m => m.tasaCero).length}.</p>
      {cartel}
      <ul className="filas admin-lista">{lista.map(m => (
        <li key={m.id}>
          <div><strong>{m.nombre}</strong>{!motos.some(x => x.id === m.id) && <span>Oculta</span>}</div>
          {chip(m, 'planHonda', 'Plan Honda')}
          {chip(m, 'tasaCero', 'Tasa 0')}
          <button type="button" className="boton boton--borde boton--chico" onClick={() => setEditando(m)}>Editar</button>
        </li>
      ))}</ul>
    </section>
  );
}

function FormCombo({ inicial, cerrar }: { inicial: Combo; cerrar: () => void }) {
  const { combos, planilla, recargar } = useData();
  const { hacer, ocupado, cartel } = useGuardado();
  const [c, setC] = useState(inicial);
  const [items, setItems] = useState(inicial.items.join('\n'));
  const precio = planilla?.combos.get(clave(c.nombre))?.precio;

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const id = c.id || idLibre(c.nombre, combos.map(x => x.id));
    const combo: Combo = { ...c, id, nombre: c.nombre.trim(), items: items.split('\n').map(i => i.trim()).filter(Boolean) };
    const lista = c.id ? combos.map(x => (x.id === id ? combo : x)) : [...combos, combo];
    if (await hacer(async () => { await guardar('combos', lista); await recargar(); })) cerrar();
  }

  return (
    <form className="bloque formulario" onSubmit={enviar}>
      <h2>{inicial.id ? `Editar ${inicial.nombre}` : 'Combo nuevo'}</h2>
      <Campo label="Nombre del combo"><input required value={c.nombre} onChange={e => setC({ ...c, nombre: e.target.value })} placeholder="Kit service" /></Campo>
      <p className="nota">El precio sale de la planilla (hoja Combos, con el mismo nombre). {precio ? `Hoy: ${pesos(precio)}.` : 'Todavía no tiene precio ahí.'}</p>
      <Campo label="Qué incluye (una cosa por línea)"><textarea rows={5} required value={items} onChange={e => setItems(e.target.value)} placeholder={'Aceite\nFiltro de aceite'} /></Campo>
      <Fotos fotos={c.foto ? [c.foto] : []} nombre={c.nombre} onChange={f => setC({ ...c, foto: f[f.length - 1] })} hacer={hacer} />
      <label className="admin-casilla"><input type="checkbox" checked={c.publicado} onChange={e => setC({ ...c, publicado: e.target.checked })} /> Se ve en la web</label>
      {cartel}
      <div className="admin-acciones">
        <button type="submit" className="boton boton--rojo" disabled={ocupado}>Guardar combo</button>
        <button type="button" className="boton boton--borde" onClick={cerrar}>Cancelar</button>
        {inicial.id && <Borrar onClick={async () => { if (await hacer(async () => { await guardar('combos', combos.filter(x => x.id !== inicial.id)); await recargar(); })) cerrar(); }} />}
      </div>
    </form>
  );
}

function Combos() {
  const { combos } = useData();
  const [editando, setEditando] = useState<Combo | null>(null);
  if (editando) return <FormCombo inicial={editando} cerrar={() => setEditando(null)} />;
  return (
    <section className="bloque">
      <button type="button" className="boton boton--rojo" onClick={() => setEditando({ id: '', nombre: '', items: [], publicado: true })}>+ Nuevo combo</button>
      <ul className="filas">{combos.map(c => (
        <li key={c.id}>
          <div><strong>{c.nombre}</strong><span>{c.publicado ? c.items.join(', ') : 'Oculto'}</span></div>
          <button type="button" className="boton boton--borde boton--chico" onClick={() => setEditando(c)}>Editar</button>
        </li>
      ))}</ul>
    </section>
  );
}

function Ajustes({ mercadoLibreUrl, planillaId }: { mercadoLibreUrl: string | null; planillaId?: string | null }) {
  const { hacer, ocupado, cartel } = useGuardado();
  const [link, setLink] = useState(mercadoLibreUrl ?? '');
  const [planilla, setPlanilla] = useState(planillaId ?? '');
  const leida = useData().planilla;
  return (
    <form className="bloque formulario" onSubmit={async e => {
      e.preventDefault();
      if (await hacer(() => guardar('ajustes', { mercadoLibreUrl: link, planilla }))) window.location.reload();
    }}>
      <h2>Links</h2>
      <Campo label="Tienda de Mercado Libre"><input value={link} onChange={e => setLink(e.target.value)} placeholder="https://www.mercadolibre.com.ar/tienda/…" /></Campo>
      <Campo label="Planilla de Google con los precios"><input value={planilla} onChange={e => setPlanilla(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/…" /></Campo>
      <p className="nota">La planilla tiene que estar compartida como “cualquiera con el enlace puede ver”. Si queda vacía, se usan los valores de ejemplo.</p>
      {planillaId && leida && (leida.precios.size
        ? <p className="admin-ok">Planilla conectada: {leida.precios.size} modelos leídos.</p>
        : <p className="aviso">No pude leer la planilla. Revisá que esté compartida con el enlace y que no hayan cambiado los nombres de las pestañas.</p>)}
      {cartel}
      <button type="submit" className="boton boton--rojo" disabled={ocupado}>Guardar</button>
    </form>
  );
}

export default function Admin({ mercadoLibreUrl, planillaId }: { mercadoLibreUrl: string | null; planillaId?: string | null }) {
  const [seccion, setSeccion] = useState<'motos' | 'combos' | 'ajustes'>('motos');
  return (
    <Pantalla titulo="Administrar la web" ancho="angosto">
      {DEMO && (
        <p className="aviso">
          Modo prueba: podés tocar todo, los cambios se ven solo en este navegador.{' '}
          <button type="button" className="chip" onClick={() => { borrarPrueba(); window.location.reload(); }}>Volver a como estaba</button>
        </p>
      )}
      <Chips etiqueta="Qué administrar" valor={seccion} onChange={setSeccion}
        opciones={[{ id: 'motos', texto: 'Motos' }, { id: 'combos', texto: 'Combos de repuestos' }, ...(DEMO ? [] : [{ id: 'ajustes' as const, texto: 'Links' }])]} />
      {seccion === 'motos' && <Motos />}
      {seccion === 'combos' && <Combos />}
      {seccion === 'ajustes' && <Ajustes mercadoLibreUrl={mercadoLibreUrl} planillaId={planillaId} />}
    </Pantalla>
  );
}
