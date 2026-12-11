import { Link } from 'react-router-dom';
import type { Categoria } from '../../types';

interface Props {
  cat: Categoria;
  delay?: 1 | 2 | 3 | 4;
}

export function CategoryCard({ cat, delay }: Props) {
  return (
    <Link
      to={`/catalogo?cat=${cat.id}`}
      className={`cat-card reveal${delay ? ` reveal--delay-${delay}` : ''}`}
      style={{ '--cat-color': cat.color, '--cat-glow': cat.color + '33' } as React.CSSProperties}
    >
      <div className="cat-card__icon">{cat.icono}</div>
      <div className="cat-card__name">{cat.nombre}</div>
      <div className="cat-card__desc">{cat.descripcion}</div>
      <div className="cat-card__arrow">→</div>
    </Link>
  );
}
