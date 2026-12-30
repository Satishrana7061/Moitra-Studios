import React, { useEffect, useRef, useState } from 'react';
import './redesign/livingLogo.css';

const ROOM = { x: 75 / 1500, y: 62 / 621 };        // the free room round the drawing, as in lib/livingLogo.ts

// The game's logo wherever it stands on the site. First a still picture, then the living one takes its place without a jump.
// People who asked their device for less motion keep the still one. It rests while it is off the screen or the tab is hidden.
const LivingLogo: React.FC<{ night?: boolean; className?: string; tap?: boolean; eager?: boolean }> = ({ night, className = '', tap = true, eager }) => {
  const box = useRef<HTMLSpanElement>(null), canvas = useRef<HTMLCanvasElement>(null), [alive, setAlive] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let gone = false, seen = false, logo: Awaited<ReturnType<typeof import('../lib/livingLogo')['startLivingLogo']>> | null = null, started = false;
    const el = box.current!, check = () => logo?.run(seen && !document.hidden);
    const begin = async () => {
      if (started) return; started = true;
      try {
        const m = await import('../lib/livingLogo'); if (gone) return;
        const l = await m.startLivingLogo(canvas.current!, { night }); if (gone) { l.stop(); return; }
        logo = l; check(); requestAnimationFrame(() => requestAnimationFrame(() => { if (!gone) setAlive(true); }));
      } catch { /* the still picture stays */ }
    };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) begin(); check(); }, { rootMargin: '80px' }); eye.observe(el);
    const size = new ResizeObserver(() => logo?.resize()); size.observe(el);
    const over = (e: PointerEvent) => { if (e.pointerType === 'mouse') logo?.over(e); }, press = (e: PointerEvent) => { if (tap) logo?.tap(e); };
    el.addEventListener('pointermove', over); el.addEventListener('pointerdown', press); document.addEventListener('visibilitychange', check);
    return () => { gone = true; logo?.stop(); eye.disconnect(); size.disconnect(); el.removeEventListener('pointermove', over); el.removeEventListener('pointerdown', press); document.removeEventListener('visibilitychange', check); };
  }, [night, tap]);
  return (
    <span ref={box} className={`living-logo ${alive ? 'on' : ''} ${className}`} role="img" aria-label="GeoPolitics">
      <img src="/geopolitics/world/logo.webp" alt="" width={1720} height={712} loading={eager ? 'eager' : 'lazy'} />
      <canvas ref={canvas} aria-hidden="true" style={{ left: `${-ROOM.x * 100}%`, top: `${-ROOM.y * 100}%`, width: `${100 + ROOM.x * 200}%`, height: `${100 + ROOM.y * 200}%` }} />
    </span>
  );
};

export default LivingLogo;
