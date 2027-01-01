import React, { useEffect, useRef, useState } from 'react';
import LivingLogo from './LivingLogo';
import './redesign/world.css';

// GeoPolitics, the city builder. Redesigned 29 Dec 2026 (owner): every picture shows something different, and the page
// moves like the game does. Films and pictures come from the game itself (MakingOfIndia repo, FilmMaker.cs); they live in
// /public/geopolitics/world. The logo is made by Tools/make_web_logo.py there.

const C = '/geopolitics/world';
// Turn to true on the day the game is live on Google Play: every button then leads to the store.
const LIVE = false;
const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.geopolitics';
// The Windows version, out since 1 January 2027.
export const PC_URL = 'https://geopoliticsgame.itch.io/geopolitics-game';

export const PAGE_TITLE = 'GeoPolitics: City Builder | Build a city in any country, win elections, lead your nation';
export const PAGE_DESC = 'GeoPolitics is a 3D city building and politics game, out now for Windows PC on itch.io and free on Android. Start in 195 countries and 368 real cities, draw your own roads, flyovers, metro, railways and canals, win elections and trade with the world. Play offline or online.';

const CITIES = [
  { id: 'paris', flag: 'fr', city: 'Paris', land: 'France', see: 'Eiffel Tower' },
  { id: 'newyork', flag: 'us', city: 'New York', land: 'United States', see: 'Statue of Liberty' },
  { id: 'hyderabad', flag: 'in', city: 'Hyderabad', land: 'India', see: 'Charminar' },
  { id: 'rome', flag: 'it', city: 'Rome', land: 'Italy', see: 'Colosseum' },
  { id: 'beijing', flag: 'cn', city: 'Beijing', land: 'China', see: 'Forbidden City' },
  { id: 'london', flag: 'gb', city: 'London', land: 'United Kingdom', see: 'Houses of Parliament' },
  { id: 'mysuru', flag: 'in', city: 'Mysuru', land: 'India', see: 'Mysore Palace' },
  { id: 'berlin', flag: 'de', city: 'Berlin', land: 'Germany', see: 'Brandenburg Gate' },
  { id: 'sanfrancisco', flag: 'us', city: 'San Francisco', land: 'United States', see: 'Golden Gate Bridge' },
  { id: 'jaipur', flag: 'in', city: 'Jaipur', land: 'India', see: 'Hawa Mahal' },
  { id: 'moscow', flag: 'ru', city: 'Moscow', land: 'Russia', see: 'Spasskaya Tower' },
  { id: 'mumbai', flag: 'in', city: 'Mumbai', land: 'India', see: 'Gateway of India' },
];

const BUILD = [
  { id: 'fly', title: 'Lift it with a flyover', text: 'The crossing is jammed. Send the traffic over it.' },
  { id: 'metro', title: 'Join wards by Metro', text: 'Drag from one ward to the next. Trains start running.' },
  { id: 'rail', title: 'Lay a railway', text: 'Add platforms, a footbridge and a station with your ward’s name.' },
  { id: 'canal', title: 'Bring water by canal', text: 'Dig from the river to the farms that need it.' },
];

const LIFE = [
  { id: 'street', title: 'Everyone is going somewhere', text: 'People walk to work, buses stop, taxis turn, and rush hour is real.', big: true },
  { id: 'night', title: 'Lights on at dusk', text: 'Windows, street lamps and headlights, all at once.' },
  { id: 'snow', title: 'Winter comes', text: 'Snow in Moscow, fog in Delhi, sun in Sydney.' },
  { id: 'flood', title: 'The rain does not stop', text: 'Pumps on, boats out, and mud to clean up after.' },
  { id: 'fest', title: 'Festivals on their real dates', text: 'The city dresses up when the calendar says so.' },
];

const POWER = [
  { id: 'vote', title: 'Win the election', text: 'Your councillors ask for water, power, schools and clean streets. On voting day, people remember who listened.' },
  { id: 'trade', title: 'Trade with the world', text: 'Ship what you make, buy what you lack, join an alliance and vote in the United Nations hall.' },
  { id: 'base', title: 'Keep your country safe', text: 'Build an army, a navy, an air force and a cyber centre, and be ready before the warning comes.' },
];

const ASK = [
  { q: 'Is GeoPolitics free?', a: 'On Android, yes. You watch an ad only when you choose to, for a reward. Packs of bricks can be bought, but you never need them. The Windows version costs $4.99 once: no ads, and nothing more to buy inside.' },
  { q: 'Can I play offline?', a: 'Yes. Your city works without internet, and is saved online the next time you are connected.' },
  { q: 'Can I play as my own country?', a: 'Almost certainly: 195 countries are in the game, with 368 real cities. In India you lead one of 36 states and union territories.' },
  { q: 'Can I build roads anywhere?', a: 'Yes. Start with your finger wherever you like and drag. Streets, roads and wide roads follow your finger, and new plots open beside them.' },
  { q: 'Can I play on a PC or laptop?', a: 'Yes, now. Get the Windows version on itch.io, unpack the zip and open GeoPolitics.exe. It needs Windows 10 or 11 (64 bit), 8 GB of memory and about 1 GB of space. Play with the mouse, W A S D and F11 for full screen.' },
  { q: 'Which phones does it run on?', a: 'Android phones and tablets with Android 7.1 or newer.' },
];

const Play: React.FC<{ light?: boolean }> = ({ light }) => LIVE
  ? <a className={`gw-btn${light ? ' light' : ''}`} href={PLAY_URL} target="_blank" rel="noopener noreferrer"><Tri />Get it on Google Play</a>
  : <span className={`gw-btn soon${light ? ' light' : ''}`}><Tri />Out 10 January on Google Play</span>;
const Pc: React.FC = () => <a className="gw-btn pc" href={PC_URL} target="_blank" rel="noopener noreferrer"><Win />Get it for Windows</a>;
const Win = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a1.6 1.6 0 0 1 1.6 1.6v10.3a1.6 1.6 0 0 1-1.6 1.6h-5.6l.6 2.2h1.8V21H7.2v-1.3H9l.6-2.2H4a1.6 1.6 0 0 1-1.6-1.6V5.6A1.6 1.6 0 0 1 4 4zm.5 2.1v9.3h15V6.1z" /></svg>;
const Tri = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.2v15.6c0 1.2 1.3 1.9 2.3 1.3l12.3-7.8c1-.6 1-2 0-2.6L8.3 2.9C7.3 2.3 6 3 6 4.2z" /></svg>;

// A film that plays only while it is on screen (saves data and battery): muted, looping, with a still first.
const Film: React.FC<{ id: string; label: string; tall?: boolean; eager?: boolean }> = ({ id, label, tall, eager }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const [name] = useState(() => tall && typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches ? `${id}_tall` : id);
  const [near, setNear] = useState(!!eager);
  const inView = useRef(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || !('IntersectionObserver' in window)) { setNear(true); return; }
    // The picture is fetched a screen ahead, the film only when it is looked at.
    const soon = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); soon.disconnect(); } }, { rootMargin: '700px 0px' });
    soon.observe(v);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = still ? null : new IntersectionObserver(([e]) => { inView.current = e.isIntersecting; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    io?.observe(v);
    return () => { soon.disconnect(); io?.disconnect(); };
  }, []);
  useEffect(() => { if (near && inView.current) ref.current?.play().catch(() => {}); }, [near]);   // jumped straight here
  return <video ref={ref} src={near ? `${C}/${name}.mp4` : undefined} poster={near ? `${C}/${name}.jpg` : undefined} muted loop playsInline preload={eager ? 'auto' : 'none'} aria-label={label} />;
};

const Head: React.FC<{ children: React.ReactNode; sub?: string }> = ({ children, sub }) => (
  <header className="gw-head"><h2><span>{children}</span></h2>{sub && <p>{sub}</p>}</header>
);

const GeoPoliticsPage: React.FC = () => {
  const [at, setAt] = useState(0);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      document.title = PAGE_TITLE;
      document.querySelector('meta[name="description"]')?.setAttribute('content', PAGE_DESC);
      document.querySelector('meta[property="og:title"]')?.setAttribute('content', PAGE_TITLE);
      document.querySelector('meta[property="og:description"]')?.setAttribute('content', PAGE_DESC);
      document.querySelector('meta[property="og:image"]')?.setAttribute('content', `https://moitrastudios.com${C}/og.jpg`);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // The cities change by themselves until the visitor picks one.
  useEffect(() => {
    if (touched || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setAt(i => (i + 1) % CITIES.length), 3800);
    return () => clearInterval(t);
  }, [touched]);

  // A picture is fetched one step ahead, stays once it is here, and only takes over when it has loaded: never a gap.
  const [shown, setShown] = useState(0);
  const here = useRef<Set<number>>(new Set());
  const wanted = useRef<Set<number>>(new Set());
  wanted.current.add(at);
  wanted.current.add((at + 1) % CITIES.length);
  useEffect(() => { if (here.current.has(at)) setShown(at); }, [at]);

  const now = CITIES[shown];   // the name goes with the picture on the stage, not with the one still on its way
  return (
    <div className="gw w-full flex-1">
      <section className="gw-hero">
        <div className="gw-hero-film"><Film id="hero" label="A city with a flyover, buses and people in GeoPolitics" tall eager /></div>
        <i className="gw-cloud a" /><i className="gw-cloud b" /><i className="gw-cloud c" />
        <div className="gw-hero-in">
          <div className="gw-logo">
            <LivingLogo eager />
          </div>
          <h1>Build a city in any country on Earth</h1>
          <p>Draw the roads. Run the trains. Win the vote.</p>
          <div className="gw-get"><Pc /><Play /></div>
          <small>Windows: $4.99 on itch.io, out now. Android: free. Plays offline.</small>
        </div>
      </section>

      <section className="gw-band sea">
        <Head sub="195 countries. 368 real cities. In India, all 36 states and union territories.">Where will you build?</Head>
        <div className="gw-pick">
          <div className="gw-stage" role="img" aria-label={`${now.see}, ${now.city}, in GeoPolitics`}>
            {CITIES.map((c, i) => <img key={c.id} className={i === shown ? 'on' : ''} src={wanted.current.has(i) ? `${C}/city_${c.id}.jpg` : undefined} alt="" onLoad={() => { here.current.add(i); if (i === at) setShown(i); }} />)}
            <div className="gw-name"><img src={`${C}/flags/${now.flag}.png`} alt="" /><div><b>{now.city}</b><span>{now.see}</span></div></div>
          </div>
          <div className="gw-chips" role="group" aria-label="Choose a city">
            {CITIES.map((c, i) => (
              <button key={c.id} className={i === at ? 'on' : ''} aria-pressed={i === at} onClick={() => { setAt(i); setTouched(true); }}>
                <img src={`${C}/flags/${c.flag}.png`} alt="" loading="lazy" /><span>{c.city}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="gw-band grass">
        <Head sub="No ready-made roads and no marked lines. Put your finger down where the road should start.">You draw the city</Head>
        <figure className="gw-wide"><Film id="road" label="A finger draws a road and new plots open beside it" /></figure>
        <div className="gw-four">
          {BUILD.map(b => <figure key={b.id} className="gw-card"><Film id={b.id} label={b.title} /><figcaption><h3>{b.title}</h3><p>{b.text}</p></figcaption></figure>)}
        </div>
      </section>

      <section className="gw-band night">
        <Head sub="Houses fill, shops open, roads wear out. Leave it for a day and there is something new to look at.">Then it comes alive</Head>
        <div className="gw-life">
          {LIFE.map(b => <figure key={b.id} className={`gw-card${b.big ? ' big' : ''}`}><Film id={b.id} label={b.title} /><figcaption><h3>{b.title}</h3><p>{b.text}</p></figcaption></figure>)}
        </div>
      </section>

      <section className="gw-match">
        <Film id="match" label="A full stadium on match day" />
        <div><h2>It’s match day</h2><p>Fill the stadium, then get every fan home again by bus, car and Metro.</p></div>
      </section>

      <section className="gw-band blue">
        <Head sub="You start as the head of one city. How far you go is up to your voters.">Run it, or lose it</Head>
        <div className="gw-power">
          {POWER.map(b => <article key={b.id}><img src={`${C}/${b.id}.jpg`} alt={b.title} loading="lazy" width={1280} height={720} /><div><h3>{b.title}</h3><p>{b.text}</p></div></article>)}
        </div>
      </section>

      <section className="gw-band sand">
        <Head>Good to know</Head>
        <dl className="gw-ask">{ASK.map(x => <div key={x.q}><dt>{x.q}</dt><dd>{x.a}</dd></div>)}</dl>
      </section>

      <section className="gw-end">
        <Film id="dusk" label="Paris at night" />
        <div><LivingLogo night /><p>Your first road is waiting.</p><div className="gw-get"><Pc /><Play light /></div></div>
      </section>
    </div>
  );
};

export default GeoPoliticsPage;
