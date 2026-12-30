import React, { useId } from 'react';
import { EMBLEM_M, LETTERS, STUDIOS, STUDIOS_WIDTH } from './moitraShapes';
import './moitraLogo.css';

// The studio's logo (owner, 30 Dec 2026: redesigned to belong to the GeoPolitics logo, and alive). GEOPOLITICS has the
// globe for an O; MOITRA has the sun, for Mitra, the friend, whom the studio is named after. Drawn, not a picture: sharp at every size.
const PAINT = {
  blue: ['#5cc8ff', '#1492f5', '#0a4fa8', '#c9efff'], green: ['#a4e34b', '#55b01e', '#2a6a10', '#e2fbab'], gold: ['#ffd23c', '#ff9d14', '#b35604', '#fff2a8'],
  violet: ['#bf82ff', '#8238ea', '#4a1a9a', '#e9d2ff'], red: ['#ff8250', '#e93a1f', '#971a0a', '#ffc7ad'],
} as const;
const WORD: [string, keyof typeof PAINT][] = [['M', 'blue'], ['I', 'green'], ['T', 'gold'], ['R', 'violet'], ['A', 'red']];
const RAYS = Array.from({ length: 12 }, (_, i) => i * 30);
const DEEP = [12, 10, 8, 6, 4, 2];

const Paints: React.FC<{ id: string; only?: (keyof typeof PAINT)[] }> = ({ id, only }) => (
  <>
    {(only ?? (Object.keys(PAINT) as (keyof typeof PAINT)[])).map(k => (
      <React.Fragment key={k}>
        <linearGradient id={`${id}${k}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={PAINT[k][0]} /><stop offset="1" stopColor={PAINT[k][1]} /></linearGradient>
        <linearGradient id={`${id}${k}l`} x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stopColor={PAINT[k][3]} /><stop offset=".55" stopColor={PAINT[k][3]} stopOpacity=".55" /><stop offset="1" stopColor={PAINT[k][3]} stopOpacity=".1" /></linearGradient>
      </React.Fragment>
    ))}
    <radialGradient id={`${id}sun`} cx=".38" cy=".32" r=".78"><stop offset="0" stopColor="#fffbd0" /><stop offset=".35" stopColor="#ffe04a" /><stop offset=".78" stopColor="#ffae1a" /><stop offset="1" stopColor="#ef7a08" /></radialGradient>
    <radialGradient id={`${id}halo`}><stop offset=".45" stopColor="#ffcf3f" stopOpacity=".85" /><stop offset="1" stopColor="#ff8a1e" stopOpacity="0" /></radialGradient>
  </>
);

// The sun: two crowns of rays turn against each other, the ball breathes.
const Sun: React.FC<{ id: string; x: number; y: number; r: number; far: number }> = ({ id, x, y, r, far }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="ml-sun">
      <circle className="ml-halo" r={far * 1.14} fill={`url(#${id}halo)`} />
      <g className="ml-quick"><g className="ml-rays">{RAYS.map(a => <path key={a} d={`M${-r * 0.2} ${-r * 0.9}L0 ${-far}L${r * 0.2} ${-r * 0.9}Z`} transform={`rotate(${a})`} fill="#ff8a1e" stroke="#ff8a1e" strokeWidth="3" strokeLinejoin="round" />)}</g></g>
      <g className="ml-rays back">{RAYS.map(a => <path key={a} d={`M${-r * 0.13} ${-r * 0.9}L0 ${-far * 0.93}L${r * 0.13} ${-r * 0.9}Z`} transform={`rotate(${a + 15})`} fill="#ffd23c" stroke="#ffd23c" strokeWidth="2" strokeLinejoin="round" />)}</g>
      <g className="ml-ball">
        <circle r={r} fill={`url(#${id}sun)`} stroke="#b85204" strokeWidth={r * 0.05} />
        <ellipse cx={-r * 0.34} cy={-r * 0.46} rx={r * 0.3} ry={r * 0.17} transform={`rotate(-34 ${-r * 0.34} ${-r * 0.46})`} fill="#fff" opacity=".8" />
        <path d={`M${r * 0.72} ${r * 0.2}A${r * 0.76} ${r * 0.76} 0 0 1 ${-r * 0.1} ${r * 0.74}`} fill="none" stroke="#ffe98a" strokeWidth={r * 0.07} strokeLinecap="round" opacity=".75" />
      </g>
    </g>
  </g>
);

const MoitraLogo: React.FC<{ className?: string; label?: string }> = ({ className = '', label = 'Moitra Studios' }) => {
  const id = `ml${useId().replace(/\W/g, '')}`;
  return (
    <svg className={`ml ${className}`} viewBox="0 0 786 246" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <defs>
        <Paints id={id} />
        {WORD.map(([c]) => <clipPath key={c} id={`${id}c${c}`}><path d={LETTERS[c]} /></clipPath>)}
        <clipPath id={`${id}all`}>{WORD.map(([c]) => <path key={c} d={LETTERS[c]} />)}</clipPath>
        <g id={`${id}w`}>{WORD.map(([c]) => <path key={c} d={LETTERS[c]} />)}</g>
        <linearGradient id={`${id}rib`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb74d" /><stop offset=".55" stopColor="#ff962b" /><stop offset="1" stopColor="#f1801a" /></linearGradient>
        <linearGradient id={`${id}sh`}><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".85" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      {/* The dark base with its gold edge, as under GEOPOLITICS */}
      <g strokeLinejoin="round">
        <g transform="translate(0 15)" fill="#26141e" stroke="#26141e" strokeWidth="44"><use href={`#${id}w`} /><circle cx="272" cy="102" r="76" /><path d="M150 60H700V160H150Z" /></g>
        <g fill="#d99526" stroke="#d99526" strokeWidth="44"><use href={`#${id}w`} /><use href={`#${id}w`} y="10" /><circle cx="272" cy="102" r="76" /><path d="M150 60H700V160H150Z" /></g>
        <g fill="#1a1a22" stroke="#1a1a22" strokeWidth="37"><use href={`#${id}w`} /><use href={`#${id}w`} y="10" /><circle cx="272" cy="102" r="76" /><path d="M150 60H700V160H150Z" /></g>
      </g>
      <Sun id={id} x={272} y={102} r={61} far={90} />
      {WORD.map(([c, p], i) => (
        <g key={c} className="ml-letter" style={{ '--i': i ? i + 1 : 0 } as React.CSSProperties}>
          <g className="ml-lift">
            {DEEP.map(d => <path key={d} d={LETTERS[c]} transform={`translate(0 ${d})`} fill={PAINT[p][2]} />)}
            <path d={LETTERS[c]} fill={`url(#${id}${p})`} />
            <g clipPath={`url(#${id}c${c})`}><path d={LETTERS[c]} fill="none" stroke={`url(#${id}${p}l)`} strokeWidth="8" /></g>
          </g>
        </g>
      ))}
      <g clipPath={`url(#${id}all)`} pointerEvents="none"><rect className="ml-shine" x="-150" y="0" width="120" height="200" fill={`url(#${id}sh)`} transform="skewX(-18)" /></g>
      <g className="ml-ribbon">
        <path d="M258 196L292 190V230L250 236L268 216Z M566 196L532 190V230L574 236L556 216Z" fill="#b8560a" stroke="#7a3500" strokeWidth="4" strokeLinejoin="round" />
        <rect x="280" y="186" width="264" height="48" rx="9" fill={`url(#${id}rib)`} stroke="#8a3d00" strokeWidth="4.5" />
        <path d={STUDIOS} transform={`translate(${412 - STUDIOS_WIDTH / 2} 228.5)`} fill="#fff" stroke="#8a3d00" strokeWidth="6" strokeLinejoin="round" paintOrder="stroke" />
      </g>
      <path className="ml-star" d="M0 -26Q3 -3 26 0Q3 3 0 26Q-3 3 -26 0Q-3 -3 0 -26Z" fill="#fffbe0" transform="translate(222 44)" />
    </svg>
  );
};

// The small sign: the M on its sun. For the browser tab, the phone's home screen and wherever the whole name has no room.
export const MoitraSun: React.FC<{ size: number; className?: string; label?: string }> = ({ size, className = '', label = 'Moitra Studios' }) => {
  const id = `ms${useId().replace(/\W/g, '')}`;
  return (
    <svg className={`ml ml-sign ${className}`} viewBox="0 0 200 200" width={size} height={size} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <defs><Paints id={id} only={['blue']} /><clipPath id={`${id}c`}><path d={EMBLEM_M} /></clipPath></defs>
      <Sun id={id} x={100} y={100} r={70} far={97} />
      <g className="ml-letter" style={{ '--i': 0 } as React.CSSProperties}>
        <g strokeLinejoin="round" fill="#17263f" stroke="#17263f" strokeWidth="13"><path d={EMBLEM_M} /><path d={EMBLEM_M} transform="translate(0 7)" /></g>
        {[7, 5, 3, 1].map(d => <path key={d} d={EMBLEM_M} transform={`translate(0 ${d})`} fill={PAINT.blue[2]} />)}
        <path d={EMBLEM_M} fill={`url(#${id}blue)`} />
        <g clipPath={`url(#${id}c)`}><path d={EMBLEM_M} fill="none" stroke={`url(#${id}bluel)`} strokeWidth="5" /></g>
      </g>
    </svg>
  );
};

export default MoitraLogo;
