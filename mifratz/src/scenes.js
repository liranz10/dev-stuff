/* ציורי רקע ואייקונים: המפה של המפרץ, החוף, הפארק, חפצים ומדליות */
(function () {
  const M = window.M;
  const svg = (vb, inner, extra = '') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" ${extra}>${inner}</svg>`;

  // ---------- אייקונים קטנים (מרכז 0,0, בערך 80 על 80) ----------
  const I = {};
  I.star = (c = '#ffd23d', e = '#e0a91a') => `<path d="M0 -36 L10.6 -12 L36 -10 L16.5 7 L22.5 33 L0 19 L-22.5 33 L-16.5 7 L-36 -10 L-10.6 -12 Z" fill="${c}" stroke="${e}" stroke-width="4" stroke-linejoin="round"/><path d="M-6 -16 L0 -28 L4 -18 Z" fill="#fff" opacity=".7"/>`;
  I.boat = () => `<path d="M-38 4 L38 4 L28 26 L-30 26 Z" fill="#ff5a4e" stroke="#c9372d" stroke-width="3" stroke-linejoin="round"/>
    <rect x="-34" y="10" width="64" height="5" fill="#fff"/><path d="M-14 4 L-8 -20 L18 -20 L24 4 Z" fill="#fff" stroke="#c6e3f5" stroke-width="3"/>
    <path d="M-4 -14 L14 -14 L17 -2 L-6 -2 Z" fill="#8fd6ff"/><circle cx="-24" cy="-2" r="7" fill="none" stroke="#ff9f43" stroke-width="4"/>
    <path d="M-44 30 q8 -6 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#8fd6ff" stroke-width="4" stroke-linecap="round"/>`;
  I.heli = () => `<rect x="-36" y="-30" width="64" height="5" rx="2.5" fill="#12385e"/><rect x="-6" y="-26" width="4" height="8" fill="#12385e"/>
    <path d="M10 -4 L40 -10 L42 -2 L14 6 Z" fill="#ff5a4e" stroke="#c9372d" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="-4" cy="2" rx="24" ry="18" fill="#ff5a4e" stroke="#c9372d" stroke-width="3"/><path d="M-26 0 A22 16 0 0 1 -6 -14 L-6 4 Z" fill="#8fd6ff"/>
    <path d="M-22 24 L18 24 M-14 18 L-16 24 M8 18 L10 24" stroke="#12385e" stroke-width="4" stroke-linecap="round"/>`;
  I.chest = () => `<rect x="-32" y="-6" width="64" height="34" rx="5" fill="#b66a2c" stroke="#7a4219" stroke-width="3"/>
    <path d="M-32 -6 Q-32 -32 0 -32 Q32 -32 32 -6 Z" fill="#d1873e" stroke="#7a4219" stroke-width="3"/>
    <rect x="-32" y="-8" width="64" height="7" fill="#ffd23d" stroke="#e0a91a" stroke-width="2"/><rect x="-7" y="-4" width="14" height="16" rx="3" fill="#ffd23d" stroke="#e0a91a" stroke-width="2"/>
    <circle cx="0" cy="3" r="2.5" fill="#7a4219"/><path d="M-20 -24 l3 -7 3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 Z" fill="#fff"/>`;
  I.paw = (c = '#c9874b') => `<ellipse cx="0" cy="12" rx="17" ry="14" fill="${c}"/><circle cx="-18" cy="-6" r="7.5" fill="${c}"/><circle cx="-6" cy="-18" r="7.5" fill="${c}"/><circle cx="8" cy="-18" r="7.5" fill="${c}"/><circle cx="20" cy="-6" r="7.5" fill="${c}"/>`;
  I.balloon = (c) => `<path d="M0 30 q-4 10 2 18 q4 8 -2 16" fill="none" stroke="#5a6f86" stroke-width="2"/><ellipse cx="0" cy="0" rx="22" ry="27" fill="${c}"/><path d="M-4 26 L4 26 L0 32 Z" fill="${c}"/><ellipse cx="-8" cy="-10" rx="5" ry="9" fill="#fff" opacity=".45" transform="rotate(20 -8 -10)"/>`;
  I.shell = () => `<path d="M0 26 L-30 -4 Q-24 -30 0 -30 Q24 -30 30 -4 Z" fill="#ffb8c6" stroke="#e48a9e" stroke-width="3" stroke-linejoin="round"/><path d="M0 26 L-16 -26 M0 26 L0 -30 M0 26 L16 -26 M0 26 L-26 -14 M0 26 L26 -14" stroke="#e48a9e" stroke-width="2.4"/><rect x="-8" y="22" width="16" height="8" rx="3" fill="#e48a9e"/>`;
  I.starfish = () => `<path d="M0 -34 Q6 -12 10 -10 Q30 -12 34 -8 Q16 4 16 8 Q24 28 20 32 Q4 20 0 20 Q-4 20 -20 32 Q-24 28 -16 8 Q-16 4 -34 -8 Q-30 -12 -10 -10 Q-6 -12 0 -34 Z" fill="#ff9f43" stroke="#e07a1f" stroke-width="3" stroke-linejoin="round"/><g fill="#ffd9a8"><circle cx="0" cy="-14" r="2.5"/><circle cx="12" cy="-4" r="2.5"/><circle cx="-12" cy="-4" r="2.5"/><circle cx="8" cy="10" r="2.5"/><circle cx="-8" cy="10" r="2.5"/></g>`;
  I.crab = () => `<g stroke="#c9372d" stroke-width="4" stroke-linecap="round"><path d="M-20 12 l-12 10 M-14 16 l-8 12 M20 12 l12 10 M14 16 l8 12 M-18 -4 l-10 -14 M18 -4 l10 -14"/></g>
    <path d="M-40 -26 q6 -14 16 -6 l-6 6 l10 2 q-4 12 -18 8 Z M40 -26 q-6 -14 -16 -6 l6 6 l-10 2 q4 12 18 8 Z" fill="#ff5a4e" stroke="#c9372d" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="0" cy="4" rx="26" ry="18" fill="#ff5a4e" stroke="#c9372d" stroke-width="3"/>
    <path d="M-8 -12 L-8 -22 M8 -12 L8 -22" stroke="#c9372d" stroke-width="3"/><circle cx="-8" cy="-24" r="6" fill="#fff" stroke="#c9372d" stroke-width="2"/><circle cx="8" cy="-24" r="6" fill="#fff" stroke="#c9372d" stroke-width="2"/>
    <circle cx="-7" cy="-23" r="3" fill="#12385e"/><circle cx="9" cy="-23" r="3" fill="#12385e"/><path d="M-8 8 Q0 15 8 8" fill="none" stroke="#7a1a12" stroke-width="3" stroke-linecap="round"/>`;
  I.bucket = () => `<path d="M-24 -14 L24 -14 L18 30 L-18 30 Z" fill="#3dc1d3" stroke="#1d8ea0" stroke-width="3" stroke-linejoin="round"/><path d="M-24 -14 Q0 -46 24 -14" fill="none" stroke="#1d8ea0" stroke-width="3"/><rect x="-24" y="-18" width="48" height="8" rx="4" fill="#ffd23d" stroke="#e0a91a" stroke-width="2"/><path d="M-6 4 l3 -7 3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 Z" fill="#fff"/>`;
  I.bottle = () => `<g transform="rotate(-25)"><rect x="-14" y="-18" width="28" height="48" rx="10" fill="#9fe3c9" stroke="#3fa585" stroke-width="3" opacity=".95"/><rect x="-6" y="-32" width="12" height="16" rx="3" fill="#9fe3c9" stroke="#3fa585" stroke-width="3"/><rect x="-7" y="-38" width="14" height="8" rx="2" fill="#b66a2c"/><rect x="-8" y="-6" width="16" height="22" rx="2" fill="#fff4d6" stroke="#d9b56a" stroke-width="2"/></g>`;
  // שלוש חתיכות מפה שמתחברות לאחת
  const mapPiece = (n) => {
    const clip = [`M-30 -30 L8 -30 L2 -6 L10 8 L-30 30 Z`, `M8 -30 L30 -30 L30 4 L10 8 L2 -6 Z`, `M10 8 L30 4 L30 30 L-30 30 Z`][n];
    return `<g><clipPath id="mp${n}"><path d="${clip}"/></clipPath><g clip-path="url(#mp${n})">
      <rect x="-30" y="-30" width="60" height="60" fill="#f6e2b0"/><path d="M-22 -18 Q-6 -26 4 -12 Q14 0 24 -16" fill="none" stroke="#1e9bd7" stroke-width="5"/>
      <path d="M-24 20 q6 -12 14 -6 q8 6 14 -2" fill="none" stroke="#8a5a2b" stroke-width="3" stroke-dasharray="5 4"/>
      <circle cx="-16" cy="6" r="6" fill="#7cc56b"/><path d="M14 14 l10 10 M24 14 l-10 10" stroke="#ff5a4e" stroke-width="5" stroke-linecap="round"/></g>
      <path d="${clip}" fill="none" stroke="#b9925a" stroke-width="2.5" stroke-linejoin="round"/></g>`;
  };
  I.map0 = () => mapPiece(0); I.map1 = () => mapPiece(1); I.map2 = () => mapPiece(2);
  I.mapFull = () => `${mapPiece(0)}${mapPiece(1)}${mapPiece(2)}`;
  I.ball = () => `<circle r="26" fill="#fff" stroke="#3b5875" stroke-width="3"/><path d="M-26 0 Q0 -10 26 0 M-12 -23 Q-4 0 -12 23 M12 -23 Q4 0 12 23" fill="none" stroke="#ff5a4e" stroke-width="5"/>`;
  I.butterfly = () => `<path d="M0 0 C-10 -30 -40 -30 -34 -6 C-30 6 -10 6 0 0 Z M0 0 C10 -30 40 -30 34 -6 C30 6 10 6 0 0 Z" fill="#c77dff" stroke="#8d4ad1" stroke-width="3"/><path d="M0 0 C-8 18 -30 24 -26 10 C-24 4 -8 2 0 0 Z M0 0 C8 18 30 24 26 10 C24 4 8 2 0 0 Z" fill="#ffd23d" stroke="#e0a91a" stroke-width="3"/><rect x="-3" y="-14" width="6" height="30" rx="3" fill="#3b2a50"/><path d="M-2 -14 q-6 -10 -10 -10 M2 -14 q6 -10 10 -10" fill="none" stroke="#3b2a50" stroke-width="2"/>`;
  I.bird = () => `<ellipse cx="0" cy="4" rx="24" ry="20" fill="#ffd23d" stroke="#e0a91a" stroke-width="3"/><path d="M-6 6 Q4 -2 14 12 Q2 18 -6 6 Z" fill="#ffb83d"/><circle cx="-10" cy="-4" r="4" fill="#12385e"/><path d="M-24 0 L-34 4 L-24 8 Z" fill="#ff9f43"/><path d="M-6 24 l-2 8 M6 24 l2 8" stroke="#ff9f43" stroke-width="3" stroke-linecap="round"/>`;
  I.bone = () => `<path d="M-24 -6 L24 -6 A8 8 0 1 1 30 4 A8 8 0 1 1 24 14 L-24 14 A8 8 0 1 1 -30 4 A8 8 0 1 1 -24 -6 Z" transform="rotate(-20)" fill="#fff8ea" stroke="#d6c39a" stroke-width="3"/>`;
  I.flower = () => `<path d="M0 10 L0 34" stroke="#5aa84a" stroke-width="5"/><g fill="#ff8fb1">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-14" rx="9" ry="14" transform="rotate(${a})"/>`).join('')}</g><circle r="9" fill="#ffd23d"/>`;
  M.icon = (name, size = 80, ...args) => svg('-44 -44 88 88', I[name](...args), `width="${size}" height="${size}"`);
  M.iconRaw = (name, ...args) => I[name](...args);

  // כלבלבים קטנים במחבוא (צבעי פרווה שונים)
  M.PUPS = [
    { fur: '#c9874b', vest: '#ff5a4e', name: "צ'יפס" },
    { fur: '#f2f2f2', vest: '#3dc1d3', name: 'שלגי' },
    { fur: '#3b3b46', vest: '#ffd23d', name: 'פחם' },
    { fur: '#e8b668', vest: '#c77dff', name: 'דבש' },
  ];

  // מדליה לכל משימה
  const MEDAL = { boat: ['#3dc1d3', 'boat'], heli: ['#ff5a4e', 'heli'], treasure: ['#ff9f43', 'chest'], pups: ['#c77dff', 'paw'] };
  M.medal = function (id, opts = {}) {
    const [rib, ico] = MEDAL[id];
    const off = opts.off;
    return svg('0 0 120 150', `<g opacity="${off ? 0.35 : 1}" ${off ? 'filter="url(#gray)"' : ''}>
      <filter id="gray"><feColorMatrix type="saturate" values="0"/></filter>
      <path d="M34 0 L60 46 L86 0 L104 0 L72 60 L48 60 L16 0 Z" fill="${rib}"/><path d="M34 0 L46 0 L66 40 L60 46 Z" fill="#fff" opacity=".35"/>
      <circle cx="60" cy="96" r="48" fill="#ffd23d" stroke="#e0a91a" stroke-width="6"/><circle cx="60" cy="96" r="38" fill="#fff4c2"/>
      <g transform="translate(60 96) scale(.78)">${I[ico]()}</g></g>`, `class="${opts.cls || 'medal'}"`);
  };

  // ---------- המפה של המפרץ (1000×700) ----------
  M.bayArt = function (withSpots) {
    const house = (x, y, w, c, r) => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="${w}" height="${w * 0.8}" fill="${c}" stroke="#12385e" stroke-opacity=".15" stroke-width="2"/><path d="M-6 2 L${w / 2} ${-w * 0.55} L${w + 6} 2 Z" fill="${r}"/><rect x="${w * 0.38}" y="${w * 0.4}" width="${w * 0.24}" height="${w * 0.4}" fill="#fff" opacity=".85"/><rect x="${w * 0.12}" y="${w * 0.16}" width="${w * 0.2}" height="${w * 0.18}" fill="#8fd6ff"/><rect x="${w * 0.68}" y="${w * 0.16}" width="${w * 0.2}" height="${w * 0.18}" fill="#8fd6ff"/></g>`;
    const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q6 -40 -4 -80" fill="none" stroke="#a8743f" stroke-width="10" stroke-linecap="round"/><g fill="#4fb35a"><path d="M-4 -80 Q-40 -96 -58 -70 Q-30 -82 -4 -80 Z"/><path d="M-4 -80 Q30 -100 56 -74 Q24 -84 -4 -80 Z"/><path d="M-4 -80 Q-24 -116 -50 -110 Q-20 -100 -4 -80 Z"/><path d="M-4 -80 Q16 -118 44 -112 Q14 -100 -4 -80 Z"/></g><circle cx="-2" cy="-78" r="6" fill="#8a5a2b"/></g>`;
    const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".95"><ellipse cx="0" cy="0" rx="50" ry="18"/><circle cx="-18" cy="-12" r="20"/><circle cx="12" cy="-18" r="24"/></g>`;
    const spot = (id, x, y, label, icon, done) => withSpots ? `<g class="spot" data-go="${id}" tabindex="0" role="button" aria-label="${label}" transform="translate(${x} ${y})">
      <g class="bob"><circle r="64" fill="#12385e" opacity=".18" cy="8"/><circle class="ring" r="60" fill="#fff" stroke="#ff5a4e" stroke-width="7"/>
      <g transform="scale(1.15)">${I[icon]()}</g>
      ${done ? `<g transform="translate(44 -44) scale(.55)">${I.star()}</g>` : ''}</g>
      <g transform="translate(0 92)"><rect x="-${label.length * 9 + 22}" y="-22" width="${label.length * 18 + 44}" height="44" rx="22" fill="#12385e"/>
      <text y="9" text-anchor="middle" font-family="Fredoka, Rubik, sans-serif" font-weight="700" font-size="26" fill="#fff">${label}</text></g></g>` : '';
    const st = M.store ? M.store.load() : { badges: {} };
    const b = st.badges || {};
    return svg('0 0 1000 700', `
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc6ff"/><stop offset="1" stop-color="#e2f6ff"/></linearGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3cc0ee"/><stop offset="1" stop-color="#0d6fb3"/></linearGradient>
      <linearGradient id="sandg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b8"/><stop offset="1" stop-color="#f2c46d"/></linearGradient></defs>
      <rect x="-1500" y="-1500" width="4000" height="1600" fill="#6cc6ff"/><rect x="-1500" y="0" width="4000" height="700" fill="url(#sky)"/>
      <circle cx="110" cy="96" r="54" fill="#ffd23d"/><circle cx="110" cy="96" r="74" fill="#ffd23d" opacity=".25"/>
      ${cloud(300, 90, 1)}${cloud(760, 70, 0.8)}${cloud(930, 150, 0.6)}
      <path d="M380 330 Q520 170 700 200 Q860 150 1000 210 L1000 420 L380 420 Z" fill="#7cc56b"/>
      <path d="M520 330 Q640 240 760 260 Q880 230 1000 270 L1000 420 L520 420 Z" fill="#5fae54"/>
      ${house(620, 250, 46, '#ffcf6b', '#ff5a4e')}${house(690, 236, 52, '#ffffff', '#3dc1d3')}${house(770, 248, 44, '#ff9fb4', '#c77dff')}${house(840, 232, 50, '#bde5ff', '#ff9f43')}${house(912, 250, 42, '#ffe2a8', '#ff5a4e')}
      <g transform="translate(500 120)"><rect x="-24" y="40" width="48" height="190" fill="#fff" stroke="#c6e3f5" stroke-width="4"/><rect x="-24" y="90" width="48" height="16" fill="#ff5a4e"/><rect x="-24" y="150" width="48" height="16" fill="#ff5a4e"/>
        <rect x="-64" y="10" width="128" height="40" rx="12" fill="#12385e"/><rect x="-54" y="16" width="108" height="26" rx="8" fill="#8fd6ff"/><path d="M-72 12 Q0 -50 72 12 Z" fill="#ff5a4e"/><path d="M0 -26 L0 -70" stroke="#12385e" stroke-width="4"/><path d="M0 -70 L34 -60 L0 -50 Z" fill="#ffd23d"/></g>
      <path d="M1000 210 Q1200 190 2500 230 L2500 420 L1000 420 Z" fill="#7cc56b"/>
      <rect x="-1500" y="380" width="4000" height="320" fill="url(#sea)"/><rect x="-1500" y="699" width="4000" height="1600" fill="#0d6fb3"/>
      <g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"><path d="M40 440 q15 -8 30 0 t30 0"/><path d="M420 470 q15 -8 30 0 t30 0"/><path d="M140 650 q15 -8 30 0 t30 0"/><path d="M560 620 q15 -8 30 0 t30 0"/><path d="M300 520 q15 -8 30 0 t30 0"/></g>
      <path d="M380 380 Q560 360 1000 390 L1000 380 Z" fill="#fff" opacity=".5"/>
      <path d="M600 700 Q680 520 1000 470 L2500 440 L2500 2300 L600 2300 Z" fill="url(#sandg)"/><path d="M600 700 Q680 520 1000 470" fill="none" stroke="#fff" stroke-width="8" opacity=".7"/>
      ${palm(940, 540, 1.1)}${palm(700, 640, 0.9)}
      <g transform="translate(150 410)"><ellipse cx="0" cy="20" rx="110" ry="30" fill="#f2c46d"/><ellipse cx="0" cy="10" rx="80" ry="22" fill="#7cc56b"/>
        <rect x="-14" y="-100" width="28" height="110" fill="#fff" stroke="#c6e3f5" stroke-width="3"/><rect x="-14" y="-70" width="28" height="12" fill="#ff5a4e"/><rect x="-14" y="-34" width="28" height="12" fill="#ff5a4e"/>
        <rect x="-20" y="-124" width="40" height="26" rx="4" fill="#ffd23d"/><path d="M-24 -124 L0 -146 L24 -124 Z" fill="#ff5a4e"/><path d="M20 -112 L110 -140 L110 -84 Z" fill="#fff59d" opacity=".5"/></g>
      ${spot('heli', 500, 300, 'טיסת הצלה', 'heli', b.heli)}
      ${spot('boat', 290, 560, 'הצלה בים', 'boat', b.boat)}
      ${spot('pups', 790, 140, 'איפה הכלבלבים?', 'paw', b.pups)}
      ${spot('treasure', 830, 560, 'חוף המטמון', 'chest', b.treasure)}
    `, 'class="map-svg" preserveAspectRatio="xMidYMid meet" overflow="visible"');
  };

  // רקע חוף למשחק המטמון
  M.beachArt = () => svg('0 0 1000 700', `
    <rect width="1000" height="700" fill="#ffe2a8"/><rect width="1000" height="150" fill="#8fd6ff"/><rect y="110" width="1000" height="90" fill="#2cb2e6"/>
    <path d="M0 196 q25 -14 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 L1000 220 L0 220 Z" fill="#fff" opacity=".9"/>
    <g fill="#f2c46d" opacity=".6">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 137) % 1000}" cy="${260 + ((i * 89) % 420)}" r="${3 + (i % 3)}"/>`).join('')}</g>
    <g transform="translate(90 560)"><path d="M0 0 L60 -200" stroke="#fff" stroke-width="8"/><path d="M-60 -170 Q60 -290 180 -190 Z" fill="#ff5a4e"/><path d="M-60 -170 Q0 -240 60 -200 Z" fill="#fff"/></g>
    <circle cx="880" cy="60" r="40" fill="#ffd23d"/>`, 'preserveAspectRatio="xMidYMid slice"');

  // רקע פארק למשחק המחבואים
  M.parkArt = () => svg('0 0 1000 700', `
    <rect width="1000" height="700" fill="#8fd6ff"/><circle cx="120" cy="80" r="44" fill="#ffd23d"/>
    <g fill="#fff">${[[280, 90], [700, 60], [900, 130]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="50" ry="18"/><circle cx="-18" cy="-12" r="20"/><circle cx="12" cy="-18" r="24"/></g>`).join('')}</g>
    <path d="M0 250 Q250 200 500 240 Q750 280 1000 230 L1000 700 L0 700 Z" fill="#7cc56b"/><path d="M0 320 Q300 280 600 330 Q820 360 1000 320 L1000 700 L0 700 Z" fill="#5fae54"/>
    <path d="M420 700 Q470 500 520 330 L560 330 Q560 500 640 700 Z" fill="#ffe2a8" opacity=".8"/>`, 'preserveAspectRatio="xMidYMid slice"');

  // ---------- מכסים (מה שמסתיר) – 100×100 ----------
  const C = {};
  C.mound = (n) => `<ellipse cx="50" cy="80" rx="46" ry="14" fill="#c99a4a" opacity=".35"/><path d="M6 80 Q14 36 50 32 Q86 36 94 80 Z" fill="#f2c46d"/><path d="M22 60 Q34 44 50 42" fill="none" stroke="#ffe9b8" stroke-width="6" stroke-linecap="round"/>
    ${n % 3 === 0 ? '<path d="M66 54 l3 6 6 1 -5 4 2 6 -6 -3 -6 3 2 -6 -5 -4 6 -1 Z" fill="#fff" opacity=".7"/>' : ''}<circle cx="70" cy="70" r="3" fill="#d9a85a"/><circle cx="34" cy="72" r="2.5" fill="#d9a85a"/>`;
  C.bush = () => `<g fill="#4fb35a"><circle cx="30" cy="62" r="24"/><circle cx="70" cy="62" r="24"/><circle cx="50" cy="44" r="28"/></g><g fill="#3e9a4a"><circle cx="50" cy="74" r="22"/></g><g fill="#ff8fb1"><circle cx="36" cy="44" r="4"/><circle cx="64" cy="54" r="4"/><circle cx="52" cy="30" r="4"/></g>`;
  C.crate = () => `<rect x="12" y="28" width="76" height="62" rx="4" fill="#d1873e" stroke="#7a4219" stroke-width="3"/><path d="M12 28 L88 90 M88 28 L12 90" stroke="#7a4219" stroke-width="4"/><rect x="12" y="28" width="76" height="62" rx="4" fill="none" stroke="#b66a2c" stroke-width="8" stroke-opacity=".6"/>`;
  C.kennel = () => `<path d="M14 44 L50 14 L86 44 Z" fill="#ff5a4e" stroke="#c9372d" stroke-width="3" stroke-linejoin="round"/><rect x="20" y="42" width="60" height="48" fill="#ffd23d" stroke="#e0a91a" stroke-width="3"/><path d="M38 90 L38 66 Q50 52 62 66 L62 90 Z" fill="#7a4219"/><g transform="translate(50 32) scale(.18)">${I.paw('#fff')}</g>`;
  C.pot = () => `<path d="M24 56 L76 56 L68 92 L32 92 Z" fill="#e07a4f" stroke="#a84a24" stroke-width="3" stroke-linejoin="round"/><rect x="20" y="50" width="60" height="10" rx="3" fill="#f0905f" stroke="#a84a24" stroke-width="3"/><g fill="#4fb35a"><ellipse cx="38" cy="36" rx="9" ry="18" transform="rotate(-20 38 36)"/><ellipse cx="62" cy="36" rx="9" ry="18" transform="rotate(20 62 36)"/><ellipse cx="50" cy="30" rx="9" ry="22"/></g><circle cx="50" cy="12" r="9" fill="#ff8fb1"/><circle cx="50" cy="12" r="4" fill="#ffd23d"/>`;
  C.barrel = () => `<path d="M24 14 Q16 52 24 90 L76 90 Q84 52 76 14 Z" fill="#b66a2c" stroke="#7a4219" stroke-width="3"/><path d="M20 32 L80 32 M18 72 L82 72" stroke="#5a6f86" stroke-width="6"/><ellipse cx="50" cy="14" rx="26" ry="6" fill="#d1873e" stroke="#7a4219" stroke-width="3"/>`;
  C.stump = () => `<path d="M22 40 L22 86 Q50 96 78 86 L78 40 Z" fill="#a8743f" stroke="#7a4219" stroke-width="3"/><ellipse cx="50" cy="40" rx="28" ry="10" fill="#e8c189" stroke="#7a4219" stroke-width="3"/><ellipse cx="50" cy="40" rx="14" ry="5" fill="none" stroke="#c9995a" stroke-width="2"/><path d="M78 60 q14 -6 14 -20" fill="none" stroke="#4fb35a" stroke-width="5" stroke-linecap="round"/>`;
  C.box = () => `<rect x="14" y="34" width="72" height="56" fill="#3dc1d3" stroke="#1d8ea0" stroke-width="3"/><rect x="10" y="26" width="80" height="14" fill="#5fd3e3" stroke="#1d8ea0" stroke-width="3"/><rect x="44" y="26" width="12" height="64" fill="#ffd23d"/><path d="M50 26 Q34 6 30 22 Q38 28 50 26 Q66 6 70 22 Q62 28 50 26" fill="#ffd23d" stroke="#e0a91a" stroke-width="2"/>`;
  C.hay = () => `<path d="M10 90 Q14 30 50 24 Q86 30 90 90 Z" fill="#f5cf5e" stroke="#d9a52e" stroke-width="3"/><g stroke="#d9a52e" stroke-width="2.5" stroke-linecap="round"><path d="M30 50 l-6 -10 M50 40 l2 -12 M70 52 l8 -10 M40 70 l-4 -8 M62 72 l6 -8"/></g>`;
  C.umbrella = () => `<path d="M50 30 L50 92" stroke="#fff" stroke-width="5"/><path d="M6 46 Q50 -10 94 46 Q83 38 72 46 Q61 38 50 46 Q39 38 28 46 Q17 38 6 46 Z" fill="#3dc1d3" stroke="#1d8ea0" stroke-width="3" stroke-linejoin="round"/><path d="M28 46 Q34 14 50 8 Q40 24 39 44 Z M61 44 Q60 24 50 8 Q66 14 72 46 Z" fill="#fff" opacity=".8"/><rect x="18" y="78" width="64" height="14" rx="7" fill="#ffd23d"/>`;
  M.cover = (name, n) => svg('0 0 100 100', C[name](n));
})();
