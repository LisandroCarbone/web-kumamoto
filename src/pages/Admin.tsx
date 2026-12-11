import { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { formatPrice } from '../services/dataService';
import type { Moto, ItemBoutique } from '../types';

const ADMIN_PIN = 'HONDA2026';

type Tab = 'motos' | 'boutique';
type ModalMode = 'create' | 'edit' | null;

export default function Admin() {
  const { motos, itemsBoutique, categorias, config } = useData();
  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  
  const [activeTab, setActiveTab] = useState<Tab>('motos');
  
  const [localMotos, setLocalMotos] = useState<Moto[]>([]);
  const [localBoutique, setLocalBoutique] = useState<ItemBoutique[]>([]);
  
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [editingItem, setEditingItem] = useState<any>(null); // Moto or ItemBoutique

  useEffect(() => {
    setLocalMotos(motos);
    setLocalBoutique(itemsBoutique);
    const auth = sessionStorage.getItem('kuma_admin_auth');
    if (auth === 'true') setAuthenticated(true);
  }, [motos, itemsBoutique]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === ADMIN_PIN) {
      setAuthenticated(true);
      sessionStorage.setItem('kuma_admin_auth', 'true');
      setError('');
    } else {
      setError('PIN incorrecto');
    }
  };

  const getApiUrl = (tab: Tab, id?: string, action?: string) => {
    let url = `/api/${tab}`;
    if (id) url += `/${id}`;
    if (action) url += `/${action}`;
    return url;
  };

  const toggleStock = async (id: string, tab: Tab) => {
    try {
      const res = await fetch(getApiUrl(tab, id, 'stock'), { method: 'PATCH' });
      if (!res.ok) throw new Error('Error al actualizar');
      const updatedItem = await res.json();
      
      if (tab === 'motos') {
        setLocalMotos(prev => prev.map(m => m.id === id ? updatedItem : m));
      } else {
        setLocalBoutique(prev => prev.map(m => m.id === id ? updatedItem : m));
      }
    } catch (err) {
      alert('Error de conexión con el servidor.');
    }
  };

  const deleteItem = async (id: string, nombre: string, tab: Tab) => {
    if (!window.confirm(`¿Seguro que deseas eliminar "${nombre}"?`)) return;
    try {
      const res = await fetch(getApiUrl(tab, id), { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar');
      
      if (tab === 'motos') setLocalMotos(prev => prev.filter(m => m.id !== id));
      else setLocalBoutique(prev => prev.filter(m => m.id !== id));
    } catch (err) {
      alert('Error de conexión con el servidor.');
    }
  };

  // ----- MODAL LOGIC -----
  const openModal = (mode: ModalMode, item: any = null) => {
    setModalMode(mode);
    if (mode === 'create') {
      if (activeTab === 'motos') {
        setEditingItem({
          id: '', nombre: '', categoria: 'sport', precio: 0, imagen: '', imagenes: [],
          slogan: '', descripcion: '', colores: [], stock: true, nuevo: false, destacado: false,
          specs: { motor: '', potencia: '', torque: '', peso: '', tanque: '', asiento: '', frenos: '', neumaticos: '', transmision: '' }
        });
      } else {
        setEditingItem({
          id: '', nombre: '', categoria: 'indumentaria', descripcion: '', precio: 0, imagen: '',
          tallas: [], colores: [], stock: true, nuevo: false, destacado: false
        });
      }
    } else {
      setEditingItem(JSON.parse(JSON.stringify(item))); // clone
    }
  };

  const handleModalSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let finalItem = { ...editingItem };
      // Generate ID if create
      if (modalMode === 'create') {
        finalItem.id = finalItem.nombre.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      }

      // Convert comma separated strings to arrays if they are strings
      const parseArray = (val: any) => typeof val === 'string' ? val.split(',').map(s => s.trim()).filter(Boolean) : val;
      
      if (finalItem.colores) finalItem.colores = parseArray(finalItem.colores);
      if (finalItem.imagenes) finalItem.imagenes = parseArray(finalItem.imagenes);
      if (finalItem.tallas) finalItem.tallas = parseArray(finalItem.tallas);

      const res = await fetch(getApiUrl(activeTab, finalItem.id), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalItem)
      });
      if (!res.ok) throw new Error('Error saving');
      
      const savedItem = await res.json();
      
      if (activeTab === 'motos') {
        if (modalMode === 'create') setLocalMotos(prev => [...prev, savedItem]);
        else setLocalMotos(prev => prev.map(m => m.id === savedItem.id ? savedItem : m));
      } else {
        if (modalMode === 'create') setLocalBoutique(prev => [...prev, savedItem]);
        else setLocalBoutique(prev => prev.map(m => m.id === savedItem.id ? savedItem : m));
      }
      setModalMode(null);
    } catch (err) {
      alert('Error guardando los datos.');
    }
  };

  const handleChange = (field: string, value: any, isSpec = false) => {
    setEditingItem((prev: any) => {
      if (isSpec) {
        return { ...prev, specs: { ...prev.specs, [field]: value } };
      }
      return { ...prev, [field]: value };
    });
  };

  // ----- RENDER -----
  if (!authenticated) {
    return (
      <div className="admin-login-container">
        <form className="admin-login-box" onSubmit={handleLogin}>
          <div className="admin-login-icon">K</div>
          <h2>Acceso Administración</h2>
          <p>Ingrese el PIN para gestionar el catálogo</p>
          <input 
            type="password" 
            value={pin} 
            onChange={e => setPin(e.target.value)} 
            placeholder="PIN de acceso"
            autoFocus
          />
          {error && <div className="admin-error">{error}</div>}
          <button type="submit" className="btn btn--primary">Ingresar</button>
        </form>
      </div>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <div className="admin-header">
          <div>
            <h1 className="section-header__title" style={{ fontSize: 'var(--text-3xl)' }}>Panel de Administración</h1>
            <p className="text-muted">Gestioná los modelos, boutique, precios y stock.</p>
          </div>
          <button className="btn btn--outline" onClick={() => { sessionStorage.removeItem('kuma_admin_auth'); setAuthenticated(false); }}>
            Cerrar Sesión
          </button>
        </div>

        <div className="admin-tabs">
          <button className={`admin-tab ${activeTab === 'motos' ? 'active' : ''}`} onClick={() => setActiveTab('motos')}>Motos</button>
          <button className={`admin-tab ${activeTab === 'boutique' ? 'active' : ''}`} onClick={() => setActiveTab('boutique')}>Boutique</button>
        </div>

        <div className="admin-panel-actions">
          <button className="btn btn--primary" onClick={() => openModal('create')}>
            + Nuevo Artículo en {activeTab === 'motos' ? 'Motos' : 'Boutique'}
          </button>
        </div>

        <div className="admin-panel">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Imagen</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Atributos</th>
                  <th>Stock</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {(activeTab === 'motos' ? localMotos : localBoutique).map((item: any) => (
                  <tr key={item.id}>
                    <td>
                      <img src={item.imagen} alt={item.nombre} className="admin-table-img" />
                    </td>
                    <td>
                      <div style={{ fontWeight: 'bold' }}>{item.nombre}</div>
                      <div className="text-muted" style={{ fontSize: '12px' }}>{item.id}</div>
                    </td>
                    <td>
                      <span className="badge badge--gray">
                        {activeTab === 'motos' ? 
                          (categorias.find(c => c.id === item.categoria)?.nombre || item.categoria) :
                          (config?.boutique?.categorias.find(c => c.id === item.categoria)?.nombre || item.categoria)
                        }
                      </span>
                    </td>
                    <td>{formatPrice(item.precio)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {item.nuevo && <span className="badge badge--red" style={{fontSize:'10px'}}>Nuevo</span>}
                        {item.destacado && <span className="badge badge--gray" style={{fontSize:'10px'}}>Destacado</span>}
                      </div>
                    </td>
                    <td>
                      <label className="toggle-switch">
                        <input type="checkbox" checked={item.stock} onChange={() => toggleStock(item.id, activeTab)} />
                        <span className="toggle-slider"></span>
                      </label>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn-icon" onClick={() => openModal('edit', item)} title="Editar">✎</button>
                        <button className="btn-icon text-red" onClick={() => deleteItem(item.id, item.nombre, activeTab)} title="Eliminar">🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* CRUD MODAL */}
      {modalMode && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h3>{modalMode === 'create' ? 'Nuevo' : 'Editar'} Artículo ({activeTab})</h3>
              <button className="btn-icon" onClick={() => setModalMode(null)}>✕</button>
            </div>
            
            <form className="admin-form" onSubmit={handleModalSave}>
              <div className="admin-form-grid">
                <div className="form-group">
                  <label>Nombre</label>
                  <input required type="text" value={editingItem.nombre} onChange={e => handleChange('nombre', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Categoría</label>
                  <select value={editingItem.categoria} onChange={e => handleChange('categoria', e.target.value)}>
                    {(activeTab === 'motos' ? categorias : config?.boutique?.categorias || []).map(c => (
                      <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Precio ($)</label>
                  <input required type="number" value={editingItem.precio} onChange={e => handleChange('precio', Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label>Imagen Principal (Ruta)</label>
                  <input required type="text" value={editingItem.imagen} onChange={e => handleChange('imagen', e.target.value)} />
                </div>
                
                {activeTab === 'motos' && (
                  <div className="form-group">
                    <label>Slogan</label>
                    <input type="text" value={editingItem.slogan} onChange={e => handleChange('slogan', e.target.value)} />
                  </div>
                )}
                
                <div className="form-group full-width">
                  <label>Descripción</label>
                  <textarea rows={3} value={editingItem.descripcion} onChange={e => handleChange('descripcion', e.target.value)} />
                </div>

                <div className="form-group">
                  <label>Colores (separados por coma)</label>
                  <input type="text" value={Array.isArray(editingItem.colores) ? editingItem.colores.join(', ') : editingItem.colores} onChange={e => handleChange('colores', e.target.value)} />
                </div>

                {activeTab === 'motos' ? (
                  <div className="form-group">
                    <label>Imágenes Galería (separadas por coma)</label>
                    <input type="text" value={Array.isArray(editingItem.imagenes) ? editingItem.imagenes.join(', ') : editingItem.imagenes} onChange={e => handleChange('imagenes', e.target.value)} />
                  </div>
                ) : (
                  <div className="form-group">
                    <label>Tallas (separadas por coma)</label>
                    <input type="text" value={Array.isArray(editingItem.tallas) ? editingItem.tallas.join(', ') : editingItem.tallas} onChange={e => handleChange('tallas', e.target.value)} />
                  </div>
                )}

                <div className="form-group checkbox-group">
                  <label className="toggle-switch-label">
                    <input type="checkbox" checked={editingItem.stock} onChange={e => handleChange('stock', e.target.checked)} />
                    En Stock
                  </label>
                  <label className="toggle-switch-label">
                    <input type="checkbox" checked={editingItem.nuevo} onChange={e => handleChange('nuevo', e.target.checked)} />
                    Etiqueta "Nuevo"
                  </label>
                  <label className="toggle-switch-label">
                    <input type="checkbox" checked={editingItem.destacado} onChange={e => handleChange('destacado', e.target.checked)} />
                    Destacado
                  </label>
                </div>
              </div>

              {activeTab === 'motos' && (
                <>
                  <h4 style={{marginTop:'var(--space-xl)', marginBottom:'var(--space-md)', color:'var(--honda-red)'}}>Especificaciones Técnicas</h4>
                  <div className="admin-form-grid specs-grid">
                    {Object.keys(editingItem.specs || {}).map(specKey => (
                      <div className="form-group" key={specKey}>
                        <label style={{textTransform:'capitalize'}}>{specKey}</label>
                        <input type="text" value={editingItem.specs[specKey]} onChange={e => handleChange(specKey, e.target.value, true)} />
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="admin-modal-footer">
                <button type="button" className="btn btn--outline" onClick={() => setModalMode(null)}>Cancelar</button>
                <button type="submit" className="btn btn--primary">Guardar Cambios</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
