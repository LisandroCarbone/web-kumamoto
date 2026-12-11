import { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  delay?: 1 | 2 | 3 | 4 | 5;
  direction?: 'up' | 'left' | 'right' | 'scale';
  className?: string;
  style?: React.CSSProperties;
  as?: keyof JSX.IntrinsicElements;
}

/** Wraps children with a scroll-reveal animation using IntersectionObserver */
export function Reveal({ children, delay, direction = 'up', className = '', style, as: Tag = 'div' }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.unobserve(el); } },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const classes = [
    'reveal',
    visible ? 'visible' : '',
    direction !== 'up' ? `reveal--${direction}` : '',
    delay ? `reveal--delay-${delay}` : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    // @ts-expect-error dynamic tag
    <Tag ref={ref} className={classes} style={style}>
      {children}
    </Tag>
  );
}
