import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { BoutiqueCard } from '../components/ui/BoutiqueCard';
import { Reveal } from '../components/ui/Reveal';

export default function Boutique() {
  const { itemsBoutique, config } = useData();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');

  const catParam = params.get('cat') ?? 'todos';
  const categorias = config?.boutique?.categorias ?? [];

  const filtered = useMemo(() => {
    let list = catParam !== 'todos' ? itemsBoutique.filter(i => i.categoria === catParam) : [...itemsBoutique];
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(i => 
        i.nombre.toLowerCase().includes(q) || 
        i.descripcion.toLowerCase().includes(q)
      );
    }
    return list;
  }, [itemsBoutique, catParam, query]);

  const setCategory = (cat: string) => {
    const next = new URLSearchParams(params);
    if (cat === 'todos') next.delete('cat'); else next.set('cat', cat);
    setParams(next);
  };

  return (
    <>
      <section className="page-hero">
        <div className="page-hero__bg" style={{ background: 'radial-gradient(ellipse 50% 100% at 80% 50%, rgba(204,0,0,0.08) 0%, transparent 70%)' }} />
        <div className="container">
          <div className="page-hero__content">
            <div className="breadcrumb">
              <a href="/">Inicio</a><span>›</span><span>Boutique</span>
            </div>
            <h1 className="page-hero__title">Boutique Oficial</h1>
            <p className="page-hero__subtitle">
              Llevá la pasión Honda a todos lados. Indumentaria, cascos y accesorios originales.
            </p>
          </div>
        </div>
      </section>

      <section className="section catalog-section">
        <div className="container">
          
          {/* Filters */}
          <Reveal className="catalog-filters">
            <div className="catalog-filters__row">
              <div className="catalog-filters__search">
                <span className="catalog-filters__search-icon">🔍</span>
                <input
                  type="text"
                  className="catalog-search-input"
                  placeholder="Buscar accesorios..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="catalog-filters__chips">
              <button className={`chip${catParam === 'todos' ? ' active' : ''}`} onClick={() => setCategory('todos')}>
                Todos
              </button>
              {categorias.map(cat => (
                <button key={cat.id} className={`chip${catParam === cat.id ? ' active' : ''}`} onClick={() => setCategory(cat.id)}>
                  {cat.icono} {cat.nombre}
                </button>
              ))}
            </div>
          </Reveal>

          {/* Results */}
          <Reveal className="catalog-results-bar">
            <span className="catalog-results-count">
              {filtered.length} artículo{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
            </span>
          </Reveal>

          {filtered.length > 0 ? (
            <div className="boutique-grid">
              {filtered.map(item => (
                <BoutiqueCard key={item.id} item={item} categorias={categorias} />
              ))}
            </div>
          ) : (
            <div className="catalog-empty">
              <div className="catalog-empty__icon">👕</div>
              <h3>No encontramos artículos</h3>
              <p>Probá con otro filtro o buscá otro término.</p>
              <button className="btn btn--primary" onClick={() => { setQuery(''); setCategory('todos'); }}>
                Ver todos
              </button>
            </div>
          )}

        </div>
      </section>
    </>
  );
}
