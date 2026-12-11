import { useCompare } from '../context/CompareContext';
import { useData } from '../context/DataContext';
import { Link, Navigate } from 'react-router-dom';
import { formatPrice } from '../services/dataService';

export default function Comparador() {
  const { compareIds, toggleCompare } = useCompare();
  const { motos, loading } = useData();

  if (loading) return null;
  if (compareIds.length === 0) return <Navigate to="/catalogo" replace />;

  const compareMotos = compareIds.map(id => motos.find(m => m.id === id)).filter(Boolean);

  const renderRow = (label: string, field: string) => (
    <div className="compare-table__row">
      <div className="compare-table__label">{label}</div>
      {compareMotos.map((moto, idx) => (
        <div key={idx} className="compare-table__value">
          {/* @ts-ignore - Dynamic access */}
          {field.includes('.') ? moto[field.split('.')[0]][field.split('.')[1]] : moto[field] || '-'}
        </div>
      ))}
    </div>
  );

  return (
    <>
      <section className="page-hero">
        <div className="page-hero__bg" style={{ background: 'radial-gradient(ellipse 50% 100% at 20% 50%, rgba(204,0,0,0.08) 0%, transparent 70%)' }} />
        <div className="container">
          <div className="page-hero__content">
            <div className="breadcrumb">
              <Link to="/">Inicio</Link><span>›</span><Link to="/catalogo">Catálogo</Link><span>›</span><span>Comparador</span>
            </div>
            <h1 className="page-hero__title">Comparador de Modelos</h1>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="compare-container">
            <div className="compare-grid" style={{ gridTemplateColumns: `200px repeat(${compareMotos.length}, 1fr)` }}>
              
              {/* Header row */}
              <div className="compare-table__header-empty" />
              {compareMotos.map((moto, idx) => moto && (
                <div key={idx} className="compare-table__header-moto">
                  <button 
                    className="compare-remove-btn"
                    onClick={() => toggleCompare(moto.id)}
                    aria-label="Quitar modelo"
                  >✕</button>
                  <img src={moto.imagen} alt={moto.nombre} className="compare-img" />
                  <h3 className="compare-title">{moto.nombre}</h3>
                  <div className="compare-price">{formatPrice(moto.precio)}</div>
                  <Link to={`/modelo/${moto.id}`} className="btn btn--outline btn--sm" style={{ marginTop: 'var(--space-md)' }}>Ver detalles</Link>
                </div>
              ))}

              {/* Data rows */}
              <div className="compare-section-title">Especificaciones</div>
              {renderRow('Motor', 'specs.motor')}
              {renderRow('Potencia', 'specs.potencia')}
              {renderRow('Torque', 'specs.torque')}
              {renderRow('Transmisión', 'specs.transmision')}
              
              <div className="compare-section-title">Chasis y Dimensiones</div>
              {renderRow('Peso', 'specs.peso')}
              {renderRow('Tanque', 'specs.tanque')}
              {renderRow('Asiento', 'specs.asiento')}
              
              <div className="compare-section-title">Frenos y Suspensión</div>
              {renderRow('Freno Delantero', 'specs.frenoDelantero')}
              {renderRow('Freno Trasero', 'specs.frenoTrasero')}
              
              <div className="compare-section-title">Otros</div>
              <div className="compare-table__row">
                <div className="compare-table__label">Colores</div>
                {compareMotos.map((moto, idx) => moto && (
                  <div key={idx} className="compare-table__value">
                    {moto.colores.join(', ')}
                  </div>
                ))}
              </div>
              {renderRow('Garantía', 'garantia')}
            </div>
            
            {compareIds.length < 2 && (
              <div className="compare-add-more">
                <Link to="/catalogo" className="btn btn--primary">Agregar otro modelo a la comparativa</Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
