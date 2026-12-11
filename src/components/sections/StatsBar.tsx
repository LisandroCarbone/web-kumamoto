import { useEffect, useRef, useState } from 'react';

interface CounterProps { target: number; suffix?: string; prefix?: string }

function AnimatedCounter({ target, suffix = '', prefix = '' }: CounterProps) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      let start = 0;
      const step = target / 60;
      const tick = () => {
        start = Math.min(start + step, target);
        setValue(Math.floor(start));
        if (start < target) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{prefix}{value.toLocaleString('es-AR')}{suffix}</span>;
}

export function StatsBar() {
  return (
    <section className="stats-bar" id="stats">
      <div className="container">
        <div className="stats-bar__grid">
          <div className="stats-bar__item reveal">
            <div className="stats-bar__number"><AnimatedCounter target={15} suffix="+" /></div>
            <div className="stats-bar__label">Modelos disponibles</div>
          </div>
          <div className="stats-bar__divider" />
          <div className="stats-bar__item reveal reveal--delay-1">
            <div className="stats-bar__number"><AnimatedCounter target={3} suffix=" años" /></div>
            <div className="stats-bar__label">Garantía oficial Honda</div>
          </div>
          <div className="stats-bar__divider" />
          <div className="stats-bar__item reveal reveal--delay-2">
            <div className="stats-bar__number"><AnimatedCounter target={16} suffix="+" /></div>
            <div className="stats-bar__label">Años de experiencia</div>
          </div>
          <div className="stats-bar__divider" />
          <div className="stats-bar__item reveal reveal--delay-3">
            <div className="stats-bar__number"><AnimatedCounter target={60} suffix=" cuotas" /></div>
            <div className="stats-bar__label">Financiación disponible</div>
          </div>
        </div>
      </div>
    </section>
  );
}
