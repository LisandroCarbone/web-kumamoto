import { useCompare } from '../../context/CompareContext';
import { useData } from '../../context/DataContext';
import { Link } from 'react-router-dom';

export function CompareBar() {
  const { compareIds, clearCompare, toggleCompare } = useCompare();
  const { motos } = useData();

  if (compareIds.length === 0) return null;

  const compareMotos = compareIds.map(id => motos.find(m => m.id === id)).filter(Boolean);

  return (
    <div className="compare-bar">
      <div className="compare-bar__inner">
        <div className="compare-bar__items">
          {compareMotos.map(moto => moto && (
            <div key={moto.id} className="compare-bar__item">
              <img src={moto.imagen} alt={moto.nombre} className="compare-bar__item-img" />
              <span className="compare-bar__item-name">{moto.nombre}</span>
              <button 
                className="compare-bar__item-remove" 
                onClick={() => toggleCompare(moto.id)}
                aria-label="Quitar de la comparación"
              >
                ✕
              </button>
            </div>
          ))}
          
          {compareIds.length === 1 && (
            <div className="compare-bar__placeholder">
              Agregá otro modelo para comparar
            </div>
          )}
        </div>
        
        <div className="compare-bar__actions">
          <button className="btn btn--ghost btn--sm" onClick={clearCompare}>Limpiar</button>
          <Link 
            to="/comparador" 
            className={`btn btn--primary btn--sm ${compareIds.length < 2 ? 'disabled' : ''}`}
            onClick={e => compareIds.length < 2 && e.preventDefault()}
          >
            Comparar modelos
          </Link>
        </div>
      </div>
    </div>
  );
}
