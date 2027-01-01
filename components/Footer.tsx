import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { STUDIO_INFO } from '../constants';
import './redesign/world-frame.css';
import MoitraLogo from './redesign/MoitraLogo';

// The site's footer (owner, 30 Dec 2026): a street of the game in the evening, whose windows light up as you arrive, and under it
// everything a player may need, in this one place for the whole site: games, policies, support, deleting an account, credits.
const Icon: React.FC<{ of: string }> = ({ of }) => <img src={`/brand/icons/${of}.webp`} alt="" width={34} height={34} loading="lazy" />;

const Footer: React.FC = () => {
  const street = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false), [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = street.current;
    if (!el || !('IntersectionObserver' in window)) { setLit(true); setSeen(true); return; }
    const eye = new IntersectionObserver(([e]) => { setSeen(e.isIntersecting); if (e.isIntersecting) setLit(true); }, { threshold: 0.35 });
    eye.observe(el);
    return () => eye.disconnect();
  }, []);

  return (
    <footer className="wf-foot">
      <div ref={street} className={`wf-street${lit ? ' lit' : ''}${seen ? ' go' : ''}`} aria-hidden="true">
        <i className="wf-stars" /><i className="wf-moon" />
        <i className="wf-row" /><i className="wf-row on" />
        <div className="wf-road">
          <span className="far"><i className="car truck" /></span><span className="far two"><i className="car taxi" /></span>
          <span className="near"><i className="car bus" /></span><span className="near two"><i className="car red" /></span>
        </div>
      </div>
      <div className="wf-foot-in">
        <div className="wf-foot-brand">
          <Link to="/" aria-label="Moitra Studios home"><MoitraLogo label="" /></Link>
          <p>Independent strategy games about how power works.</p>
        </div>
        <div className="wf-foot-col">
          <h2>Games</h2>
          <Link to="/geopolitics"><Icon of="map" />GeoPolitics</Link>
          <a href="https://geopoliticsgame.itch.io/geopolitics-game" target="_blank" rel="noopener noreferrer"><Icon of="map" />GeoPolitics for Windows</a>
          <Link to="/rajneeti"><Icon of="vote" />Rajneeti</Link>
        </div>
        <div className="wf-foot-col">
          <h2>Studio</h2>
          <Link to="/contact-us"><Icon of="mail" />Contact</Link>
          <a href="/privacy.html"><Icon of="shield" />Privacy Policy</a>
          <Link to="/terms-of-service"><Icon of="scroll" />Terms of Service</Link>
        </div>
        <div className="wf-foot-help" id="player-information">
          <h2>Player help</h2>
          <p>Write to us at <span className="select-all">{STUDIO_INFO.email}</span></p>
          <h3><Icon of="bin" />Delete your account and data</h3>
          <p>In GeoPolitics, open Settings › Account › Delete account. Or write to us with your state or country and room.</p>
        </div>
      </div>
      <div className="wf-foot-end">
        <p>GeoPolitics maps: Natural Earth. India: DataMeet India community, CC BY 2.5 IN. 3D art: Kenney (CC0). People seen close up: Microsoft Rocketbox (MIT). Flags: Wikimedia Commons. The GeoPolitics pictures and films come from the game itself.</p>
        <p>© {new Date().getFullYear()} {STUDIO_INFO.name}. All rights reserved. Owned and operated by {STUDIO_INFO.legalName}</p>
      </div>
    </footer>
  );
};

export default Footer;
