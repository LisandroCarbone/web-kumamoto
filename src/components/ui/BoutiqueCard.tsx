import { useEffect, useRef, useState } from 'react';
import { ItemBoutique, Categoria } from '../../types';
import { formatPrice } from '../../services/dataService';

interface Props {
  item: ItemBoutique;
  categorias: Categoria[];
}

export function BoutiqueCard({ item, categorias }: Props) {
  const catColor = categorias.find(c => c.id === item.categoria)?.color || '#CC0000';
  const waMsg = encodeURIComponent(`Hola! Me interesa: ${item.nombre}. ¿Me pasan info de talles y disponibilidad?`);
  
  const ref = useRef<HTMLDivElement>(null);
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

  return (
    <div ref={ref} className={`boutique-card reveal ${visible ? 'visible' : ''}`}>
      <div className="boutique-card__image-wrap">
        <img src={item.imagen} alt={item.nombre} loading="lazy" />
        <div className="boutique-card__badges">
          {item.nuevo && <span className="badge badge--red">Nuevo</span>}
          {!item.stock && <span className="badge badge--gray">Sin stock</span>}
        </div>
      </div>
      <div className="boutique-card__body">
        <div className="boutique-card__cat" style={{ color: catColor }}>
          {categorias.find(c => c.id === item.categoria)?.nombre || item.categoria}
        </div>
        <h3 className="boutique-card__title">{item.nombre}</h3>
        <p className="boutique-card__desc">{item.descripcion}</p>
        
        <div className="boutique-card__meta">
          {item.tallas && item.tallas.length > 0 && (
            <div className="boutique-card__tallas">
              <span className="meta-label">Talles:</span> {item.tallas.join(' / ')}
            </div>
          )}
        </div>

        <div className="boutique-card__footer">
          <div className="boutique-card__price">{formatPrice(item.precio)}</div>
          <a 
            href={`https://wa.me/?text=${waMsg}`} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="btn btn--outline btn--sm"
          >
            Consultar
          </a>
        </div>
      </div>
    </div>
  );
}
