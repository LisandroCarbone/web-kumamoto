import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import type { Moto, Categoria } from '../../types';
import { formatPrice, getCatLabel } from '../../services/dataService';
import { useCompare } from '../../context/CompareContext';

interface Props {
  moto: Moto;
  categorias: Categoria[];
  delay?: 1 | 2 | 3;
  eager?: boolean;
}

export function MotoCard({ moto, categorias, delay, eager }: Props) {
  const precio = formatPrice(moto.precio);
  const catNombre = getCatLabel(categorias, moto.categoria);
  const { compareIds, toggleCompare, isComparing } = useCompare();
  
  const ref = useRef<HTMLAnchorElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.unobserve(el); } },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isSelected = isComparing(moto.id);
  const isDisabled = !isSelected && compareIds.length >= 2;

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isDisabled) {
      toggleCompare(moto.id);
    }
  };

  return (
    <Link
      ref={ref}
      to={`/modelo/${moto.id}`}
      className={`moto-card reveal ${visible ? 'visible' : ''} ${delay ? `reveal--delay-${delay}` : ''} ${isSelected ? 'selected' : ''}`}
    >
      <div className="moto-card__image-wrap">
        <img
          className="moto-card__image"
          src={moto.imagen}
          alt={moto.nombre}
          loading={eager ? 'eager' : 'lazy'}
          onError={(e) => { (e.target as HTMLImageElement).src = '/assets/motos/placeholder.jpg'; }}
        />
        <div className="moto-card__badges">
          {moto.nuevo && <span className="badge badge--red">Nuevo</span>}
          {!moto.stock && <span className="badge badge--gray">Sin stock</span>}
        </div>
        
        {/* Compare button overlay */}
        <button 
          className={`moto-card__compare-btn ${isSelected ? 'active' : ''}`}
          onClick={handleCompareClick}
          disabled={isDisabled}
          aria-label="Comparar modelo"
          title={isDisabled ? "Límite de 2 modelos alcanzado" : "Agregar a comparativa"}
        >
          {isSelected ? '✓ Seleccionado' : '＋ Comparar'}
        </button>

        <div className={`moto-card__stock-dot${moto.stock ? '' : ' out'}`}
             title={moto.stock ? 'En stock' : 'Sin stock'} />
        <div className="moto-card__img-overlay" />
      </div>
      <div className="moto-card__body">
        <div className="moto-card__cat">{catNombre}</div>
        <div className="moto-card__name">{moto.nombre}</div>
        <div className="moto-card__slogan">{moto.slogan}</div>
        <div className="moto-card__footer">
          <div>
            <div className="moto-card__price-label">Precio desde</div>
            <div className="moto-card__price">
              {precio === 'Consultar' ? precio : <><span>$</span>{precio.replace('$', '').trim()}</>}
            </div>
          </div>
          <div className="moto-card__cta">Ver más <span className="moto-card__cta-arrow">→</span></div>
        </div>
      </div>
    </Link>
  );
}
