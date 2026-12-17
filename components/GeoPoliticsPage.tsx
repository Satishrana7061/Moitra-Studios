import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { STUDIO_INFO } from '../constants';
import './redesign/city.css';

// GeoPolitics, the city builder (owner's pick, 17 Dec 2026: option C's bright sky on top, option A's festival gold
// below). The card game's page is retired while that game waits. Pictures and videos come from the game itself
// (MakingOfIndia repo, picture maker); everything lives in /public/geopolitics/city.

const C = '/geopolitics/city';
const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.geopolitics';

const CLIPS = [
  { id: 'village', title: 'Day 1: a village', line: 'Small houses, a farm and a brick kiln by the Yamuna.' },
  { id: 'build', title: 'Builders at work', line: 'Scaffolds go up, workers hammer, the building pops in.' },
  { id: 'traffic', title: 'Rush hour', line: 'Roads jam as Delhi grows; the lights turn red and green.' },
  { id: 'night', title: 'Diwali night', line: 'Lamps on every roof and fireworks over the city.' },
];

const CARDS = [
  { img: 'card_city', title: 'A city that lives', text: 'People walk to work, autos, buses and trains fill the roads, and every street has its own life.' },
  { img: 'card_traffic', title: 'Fix the traffic', text: 'Jams grow at rush hour. Lay roads, open bus depots and Metro stations, and watch the traffic flow again.' },
  { img: 'card_police', title: 'Keep Delhi safe', text: 'Police catch the thief, fire engines and ambulances race to the call. A ward without a station suffers.' },
  { img: 'card_vote', title: 'Win elections', text: 'Your ward MLAs ask for what their people need. Pass laws, hold rallies and win the vote.' },
  { img: 'card_map', title: 'See every ward', text: 'Fifteen map views: traffic, water, health, crime, air and more, green where it is good, red where it needs you.' },
  { img: 'card_india', title: 'One India, real players', text: 'Every state is run by a real player. Trade goods, join an alliance and climb the rankings together.' },
];

const SHOTS = ['shot1', 'shot2', 'shot3', 'shot4', 'shot5', 'shot6', 'shot7', 'shot8'];

const PlayButton: React.FC<{ big?: boolean }> = ({ big }) => (
  <a className={`cb-btn gold${big ? ' big' : ''}`} href={PLAY_URL} target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5v19l10-9.5z" /><path d="M14 12l3.5 3.4L21 13.6c.8-.5.8-1.6 0-2.1l-3.5-1.9z" opacity=".75" /></svg>
    GET IT ON GOOGLE PLAY
  </a>
);

// A video that plays only while on screen (saves phone data and battery), muted and looping.
const Clip: React.FC<{ src: string; poster: string; label?: string; className?: string }> = ({ src, poster, label, className }) => {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} className={className} src={src} poster={poster} muted loop playsInline preload="none" aria-label={label} />;
};

const GeoPoliticsPage: React.FC = () => {
  const [trailerOn, setTrailerOn] = useState(false);
  const [big, setBig] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      const title = 'GeoPolitics | Build your state, lead India | City builder for Android | Moitra Studios';
      const desc = 'GeoPolitics is a city builder for your phone: run Delhi as its chief minister, build homes, fix the traffic, win elections and lead your state while real players run the rest of India.';
      document.title = title;
      document.querySelector('meta[name="description"]')?.setAttribute('content', desc);
      document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
      document.querySelector('meta[property="og:description"]')?.setAttribute('content', desc);
      document.querySelector('meta[property="og:image"]')?.setAttribute('content', `https://moitrastudios.com${C}/og.jpg`);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!big) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setBig(null); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [big]);

  return (
    <div className="cb w-full flex-1">
      {/* Bright sky: the logo, the buttons and the game in three phones (option C). */}
      <section className="cb-sky">
        <i className="cb-cloud c1" /><i className="cb-cloud c2" /><i className="cb-cloud c3" /><i className="cb-cloud c4" />
        <div className="cb-logo-wrap">
          <img className="cb-logo" src={`${C}/logo.png`} alt="GeoPolitics" width={1171} height={479} />
          <i className="cb-shine" aria-hidden="true" />
        </div>
        <h1 className="cb-tag">BUILD YOUR STATE. LEAD INDIA.</h1>
        <p className="cb-sub">A city builder for your phone. Start with a village by the Yamuna and grow it into a glowing capital.</p>
        <div className="cb-row">
          <PlayButton />
          <button className="cb-btn white" onClick={() => { setTrailerOn(true); document.getElementById('trailer')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}>▶ WATCH THE TRAILER</button>
        </div>
        <div className="cb-phones">
          <div className="cb-phone side"><img src={`${C}/phone_left.jpg`} alt="A small Delhi ward on day one" /></div>
          <div className="cb-phone mid"><Clip src={`${C}/hero.mp4`} poster={`${C}/hero.jpg`} label="Delhi growing in GeoPolitics" /></div>
          <div className="cb-phone side"><img src={`${C}/phone_right.jpg`} alt="The Metro and towers in a grown ward" /></div>
        </div>
      </section>

      {/* Festival gold: the trailer, the short videos and the cards (option A). */}
      <div className="cb-gold">
        <section className="cb-sec" id="trailer">
          <h2>WATCH DELHI GROW</h2>
          <p className="cb-lead">From one small house to Metro lines, towers and Diwali lights. Every building goes up with workers, scaffolds and a pop.</p>
          <div className="cb-trailer">
            {trailerOn
              ? <video src={`${C}/trailer.mp4`} poster={`${C}/trailer.jpg`} controls autoPlay playsInline />
              : <button className="cb-trailer-poster" onClick={() => setTrailerOn(true)} aria-label="Play the GeoPolitics trailer">
                  <img src={`${C}/trailer.jpg`} alt="" /><span className="cb-play" /><em>TRAILER</em>
                </button>}
          </div>
          <div className="cb-clips">
            {CLIPS.map(c => (
              <figure key={c.id} className="cb-clip">
                <Clip src={`${C}/clip_${c.id}.mp4`} poster={`${C}/clip_${c.id}.jpg`} label={c.title} />
                <figcaption><b>{c.title}</b><span>{c.line}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="cb-sec">
          <h2>RUN IT YOUR WAY</h2>
          <p className="cb-lead">Feed your people, keep the water running, ease the traffic and win their votes.</p>
          <div className="cb-cards">
            {CARDS.map(c => (
              <article key={c.img} className="cb-card">
                <img src={`${C}/${c.img}.jpg`} alt={c.title} loading="lazy" />
                <div><h3>{c.title}</h3><p>{c.text}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section className="cb-sec">
          <h2>FROM THE GAME</h2>
          <p className="cb-lead">Tap a picture to see it full size.</p>
          <div className="cb-shots">
            {SHOTS.map((s, i) => (
              <button key={s} onClick={() => setBig(s)} aria-label={`Open picture ${i + 1}`}>
                <img src={`${C}/${s}_s.jpg`} alt={`GeoPolitics picture ${i + 1}`} loading="lazy" />
              </button>
            ))}
          </div>
        </section>

        <section className="cb-cta">
          <img className="cb-logo small" src={`${C}/logo.png`} alt="GeoPolitics" loading="lazy" />
          <p>Free to play on Android. Plays offline; your city is saved online when you are connected.</p>
          <PlayButton big />
        </section>

        <section className="cb-sec cb-info" id="player-information">
          <h2>Player information</h2>
          <ul>
            <li><a href="/privacy.html">Privacy Policy</a>: what GeoPolitics collects and why (see "GeoPolitics city builder").</li>
            <li><Link to="/terms-of-service">Terms of Service</Link>: the rules for playing and buying in GeoPolitics.</li>
            <li><strong>Delete your account and data:</strong> in the game open Settings › Account › Delete account, or email <span className="select-all">{STUDIO_INFO.email}</span> with your state and room.</li>
            <li><strong>Support:</strong> <span className="select-all">{STUDIO_INFO.email}</span></li>
            <li className="cb-credit">Map data: DataMeet India community, CC BY 2.5 IN. 3D art: Kenney (CC0).</li>
          </ul>
        </section>
      </div>

      {big && (
        <div className="cb-big" role="dialog" aria-label="Picture" onClick={() => setBig(null)}>
          <img src={`${C}/${big}.jpg`} alt="" />
          <button aria-label="Close">✕</button>
        </div>
      )}
    </div>
  );
};

export default GeoPoliticsPage;
