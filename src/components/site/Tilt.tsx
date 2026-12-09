'use client';
import { useRef } from 'react';

/** Subtle 3D tilt that follows the pointer (off for reduced motion and touch). */
export function Tilt({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const on = (e: React.PointerEvent) => {
    const el = ref.current; if (!el || e.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
  };
  const off = () => { if (ref.current) ref.current.style.transform = ''; };
  return <div ref={ref} onPointerMove={on} onPointerLeave={off} className="transition-transform duration-200 ease-out will-change-transform">{children}</div>;
}
