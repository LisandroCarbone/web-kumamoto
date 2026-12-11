import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { MotoCard } from '../components/ui/MotoCard';
import { Reveal } from '../components/ui/Reveal';
import { searchMotos, sortMotos, type SortOption } from '../services/dataService';

export default function Catalogo() {
  const { motos, categorias } = useData();
  const [params, setParams] = useSearchParams();

  const [query,   setQuery]   = useState('');
  const [sort,    setSort]    = useState<SortOption>('default');
  const [listView, setListView] = useState(false);

  const catParam = params.get('cat') ?? 'todos';



  const filtered = useMemo(() => {
    let list = catParam !== 'todos' ? motos.filter(m => m.categoria === catParam) : [...motos];
    list = searchMotos(list, query);
    return sortMotos(list, sort);
  }, [motos, catParam, query, sort]);

  const setCategory = (cat: string) => {
    const next = new URLSearchParams(params);
    if (cat === 'todos') next.delete('cat'); else next.set('cat', cat);
    setParams(next);
  };

  return (
    <>
      <section className="page-hero">
        <div className="page-hero__bg" />
        <div className="container">
          <div className="page-hero__content">
            <div className="breadcrumb">
              <a href="/">Inicio</a><span>›</span><span>Catálogo</span>
            </div>
            <h1 className="page-hero__title">Catálogo Honda</h1>
            <p className="page-hero__subtitle">
              Encontrá la moto que buscás. Todos los modelos Honda disponibles en Kumamoto.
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
                  placeholder="Buscar modelo..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </div>
              <select
                className="catalog-sort-select"
                value={sort}
                onChange={e => setSort(e.target.value as SortOption)}
              >
                <option value="default">Ordenar por...</option>
                <option value="precio-asc">Precio: menor a mayor</option>
                <option value="precio-desc">Precio: mayor a menor</option>
                <option value="nombre-asc">Nombre A-Z</option>
                <option value="stock">En stock primero</option>
              </select>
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

          {/* Results bar */}
          <Reveal className="catalog-results-bar">
            <span className="catalog-results-count">
              {filtered.length} modelo{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
            </span>
            <div className="catalog-view-toggle">
              <button className={`view-btn${!listView ? ' active' : ''}`} onClick={() => setListView(false)} aria-label="Vista grilla">⊞</button>
              <button className={`view-btn${listView ? ' active' : ''}`} onClick={() => setListView(true)} aria-label="Vista lista">☰</button>
            </div>
          </Reveal>

          {/* Grid */}
          {filtered.length > 0 ? (
            <div className={`catalog-grid${listView ? ' list-view' : ''}`}>
              {filtered.map((moto, i) => (
                <MotoCard key={moto.id} moto={moto} categorias={categorias}
                  delay={Math.min((i % 3) + 1, 3) as 1|2|3} />
              ))}
            </div>
          ) : (
            <div className="catalog-empty">
              <div className="catalog-empty__icon">🏍️</div>
              <h3>No encontramos modelos</h3>
              <p>Probá con otro filtro o buscá otro término.</p>
              <button className="btn btn--primary" onClick={() => { setQuery(''); setCategory('todos'); }}>
                Ver todos los modelos
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
