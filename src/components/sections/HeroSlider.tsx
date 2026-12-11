import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import type { HeroSlide } from '../../types';

interface Props { slides: HeroSlide[] }

const AUTOPLAY_MS = 5500;

export function HeroSlider({ slides }: Props) {
  const [current, setCurrent] = useState(0);
  const [paused,  setPaused]  = useState(false);

  const go = useCallback((idx: number) => {
    setCurrent(((idx % slides.length) + slides.length) % slides.length);
  }, [slides.length]);

  // Autoplay
  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const id = setInterval(() => go(current + 1), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [current, paused, go, slides.length]);

  // Particles
  useEffect(() => {
    const container = document.getElementById('particles');
    if (!container || container.childElementCount > 0) return;
    for (let i = 0; i < 25; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.cssText = `
        left:${Math.random()*100}%;
        top:${Math.random()*100}%;
        width:${2+Math.random()*3}px;
        height:${2+Math.random()*3}px;
        animation-delay:${Math.random()*8}s;
        animation-duration:${6+Math.random()*8}s;
      `;
      container.appendChild(p);
    }
  }, []);

  if (!slides.length) return null;

  return (
    <section
      className="hero"
      id="hero"
      aria-label="Modelos destacados"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="particles" id="particles" />

      {slides.map((slide, i) => (
        <div key={slide.modeloId} className={`hero__slide${i === current ? ' active' : ''}`} data-slide={i}>
          <div className="hero__bg" style={{ backgroundImage: `url('${slide.imagen}')` }} />
          <div className="hero__overlay" />
          <div className="hero__overlay-2" />
          <div className="hero__content container--wide">
            <div className="hero__eyebrow">
              <span style={{ width:24, height:2, background: slide.eyebrowColor, display:'inline-block', borderRadius:2 }} />
              {slide.eyebrow}
            </div>
            <h1 className="hero__title" dangerouslySetInnerHTML={{ __html: slide.titulo.replace(' ', '<br>') }} />
            <p className="hero__subtitle">{slide.descripcion}</p>
            <div className="hero__actions">
              <Link to={`/modelo/${slide.modeloId}`} className="btn btn--primary btn--xl">{slide.ctaPrimario}</Link>
              <Link to={slide.ctaSecundarioUrl} className="btn btn--outline btn--xl">{slide.ctaSecundario}</Link>
            </div>
          </div>
        </div>
      ))}

      {/* Dots */}
      <div className="hero__controls">
        {slides.map((_, i) => (
          <button key={i} className={`hero__dot${i === current ? ' active' : ''}`}
            onClick={() => go(i)} aria-label={`Slide ${i + 1}`} />
        ))}
      </div>

      {/* Arrows */}
      <div className="hero__arrows">
        <button className="hero__arrow" onClick={() => go(current - 1)} aria-label="Anterior">&#8592;</button>
        <button className="hero__arrow" onClick={() => go(current + 1)} aria-label="Siguiente">&#8594;</button>
      </div>

      <div className="hero__scroll-hint">
        <span className="hero__scroll-line" />Scroll
      </div>
    </section>
  );
}
