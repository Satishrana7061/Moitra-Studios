// GitHub Pages only knows files. Without this, a direct visit to /privacy-policy is served by
// 404.html: the page shows, but with a 404 status, and Google Play rejects such links. A copy of
// index.html in each route's folder makes those addresses answer 200.
const fs = require('fs');
const path = require('path');

const routes = [
  'privacy-policy', 'terms-of-service', 'contact-us', 'geopolitics', 'rajneeti',
  // The old Rajneeti address, kept so existing links still land on the Rajneeti page.
  'indian-politics-game-home',
];
const META = {
  geopolitics: {
    title: 'GeoPolitics: City Builder | Build a city in any country, win elections, lead your nation',
    desc: 'GeoPolitics is a 3D city building and politics game, out now for Windows PC on itch.io and free on Android. Start in 195 countries and 368 real cities, draw your own roads, flyovers, metro, railways and canals, win elections and trade with the world. Play offline or online.',
    image: 'https://moitrastudios.com/geopolitics/world/og.jpg',
    keys: 'GeoPolitics, city builder, city building game, 3D city builder, offline city builder, build roads game, metro game, train station game, flyover, traffic game, city simulator, India city builder, politics game, election game, strategy game, nation building, world building, trade game, alliances, United Nations game, multiplayer strategy, Windows PC game, itch.io, laptop game, Android, Moitra Studios',
  },
};
const index = path.join('dist', 'index.html');
for (const route of routes) {
  const dir = path.join('dist', route);
  fs.mkdirSync(dir, { recursive: true });
  let html = fs.readFileSync(index, 'utf8');
  const m = META[route];
  if (m) {
    // Search engines read the page before its script runs: give the game's page its own title, words and picture.
    const url = `https://moitrastudios.com/${route}`;
    html = html
      .replace(/<title>[^<]*<\/title>/, `<title>${m.title}</title>`)
      .replace(/(<meta name="description"\s+content=")[^"]*"/, `$1${m.desc}"`)
      .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`)
      .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`)
      .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${m.title}"`)
      .replace(/(<meta property="og:description"\s+content=")[^"]*"/, `$1${m.desc}"`)
      .replace(/(<meta property="og:image" content=")[^"]*"/, `$1${m.image}"`)
      .replace('<meta name="author"', `<meta name="keywords" content="${m.keys}" />\n  <meta name="author"`);
  }
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}
fs.copyFileSync(index, path.join('dist', '404.html'));
console.log(`static routes: ${routes.length} pages + 404.html`);
