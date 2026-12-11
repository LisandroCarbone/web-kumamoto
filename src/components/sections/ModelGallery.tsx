import { useEffect, useRef, useState } from 'react';
import type { Moto } from '../../types';

interface Props { moto: Moto }

export function ModelGallery({ moto }: Props) {
  const images = moto.imagenes?.length ? moto.imagenes : [moto.imagen];
  const [current, setCurrent] = useState(0);
  const [fading, setFading]   = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const touchX = useRef(0);

  const go = (idx: number) => {
    const next = ((idx % images.length) + images.length) % images.length;
    if (next === current) return;
    setFading(true);
    setTimeout(() => { setCurrent(next); setFading(false); }, 220);
  };

  // Touch swipe
  const handleTouchStart = (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX; };
  const handleTouchEnd   = (e: React.TouchEvent) => {
    const diff = touchX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? go(current + 1) : go(current - 1);
  };

  // Keyboard
  useEffect(() => {
    if (images.length <= 1) return;
    const fn = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft')  go(current - 1);
      if (e.key === 'ArrowRight') go(current + 1);
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [current, images.length]);

  const hasMany = images.length > 1;

  return (
    <div className="model-hero__gallery">
      {/* Main image */}
      <div
        className="model-main-img"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img
          ref={imgRef}
          src={images[current]}
          alt={moto.nombre}
          className={fading ? 'fade-out' : ''}
          onError={(e) => { (e.target as HTMLImageElement).src = '/assets/motos/placeholder.jpg'; }}
        />

        {hasMany && (
          <>
            <button className="gallery-arrow gallery-arrow--prev" onClick={() => go(current - 1)} aria-label="Anterior">&#8592;</button>
            <button className="gallery-arrow gallery-arrow--next" onClick={() => go(current + 1)} aria-label="Siguiente">&#8594;</button>
            <div className="gallery-counter">{current + 1} / {images.length}</div>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {hasMany && (
        <div className="model-thumbs">
          {images.map((img, i) => (
            <div
              key={i}
              className={`model-thumb${i === current ? ' active' : ''}`}
              onClick={() => go(i)}
            >
              <img
                src={img}
                alt={`${moto.nombre} — vista ${i + 1}`}
                onError={(e) => { (e.target as HTMLImageElement).src = '/assets/motos/placeholder.jpg'; }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
