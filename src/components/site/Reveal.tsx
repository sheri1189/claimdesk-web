'use client';
import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';

/** Fades and lifts its children into view once, when they scroll on screen. */
export function Reveal({ children, delay = 0, className, as: Tag = 'div' }: { children: React.ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'section' }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { setSeen(true); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Comp = Tag as 'div';
  return <Comp ref={ref} className={clsx('reveal', seen && 'in', className)} style={{ transitionDelay: `${delay}ms` }}>{children}</Comp>;
}

/** Card with a soft light that follows the pointer. */
export function SpotCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx('spot', className)}
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`); }}>
      {children}
    </div>
  );
}
