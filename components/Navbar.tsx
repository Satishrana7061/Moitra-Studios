import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { NAV_LINKS } from '../constants';
import './redesign/world-frame.css';
import MoitraLogo from './redesign/MoitraLogo';

// The site's header (owner, 30 Dec 2026: it belongs to the GeoPolitics page). It is the sky of the game: clouds drift through it,
// a metro runs along its lower edge, and the pages are the game's own buttons with its icons. On phones they open as a full panel.
const ICON: Record<string, string> = { home: 'house', geopolitics: 'map', rajneeti: 'vote' };
const ABOUT: Record<string, string> = { home: 'Our studio', geopolitics: 'Build a city in any country', rajneeti: 'Win the Indian election' };

const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const isActive = (href: string) => href === '/' ? location.pathname === '/' : location.pathname.startsWith(href);

  useEffect(() => {
    const main = document.querySelector('main');
    const onScroll = () => setScrolled((main?.scrollTop ?? 0) > 20 || window.scrollY > 20);
    main?.addEventListener('scroll', onScroll);
    window.addEventListener('scroll', onScroll);
    return () => { main?.removeEventListener('scroll', onScroll); window.removeEventListener('scroll', onScroll); };
  }, []);

  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [open]);

  return (
    <nav className={`wf-nav${scrolled || open ? ' down' : ''}`} aria-label="Main">
      <div className="wf-sky" aria-hidden="true"><i className="a" /><i className="b" /><i className="c" /></div>
      <div className="wf-rail" aria-hidden="true"><span className="wf-train" /></div>
      <div className="wf-nav-in">
        <Link to="/" className="wf-brand" aria-label="Moitra Studios home"><MoitraLogo label="" /></Link>
        <div className="wf-tabs">
          {NAV_LINKS.map(l => (
            <Link key={l.href} to={l.href} className={`wf-tab${isActive(l.href) ? ' on' : ''}`} aria-current={isActive(l.href) ? 'page' : undefined}>
              <img src={`/brand/icons/${ICON[l.page]}.webp`} alt="" width={34} height={34} /><span>{l.label}</span>
            </Link>
          ))}
        </div>
        <button type="button" className={`wf-burger${open ? ' on' : ''}`} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /><i /></button>
      </div>
      {open && (
        <div className="wf-menu">
          {NAV_LINKS.map((l, i) => (
            <Link key={l.href} to={l.href} className={`wf-menu-link${isActive(l.href) ? ' on' : ''}`} style={{ animationDelay: `${i * 0.07}s` }}>
              <img src={`/brand/icons/${ICON[l.page]}.webp`} alt="" width={56} height={56} /><span><b>{l.label}</b>{ABOUT[l.page]}</span>
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
