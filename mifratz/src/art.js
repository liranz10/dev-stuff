/* ציור: יובל, עלמה, הכלבלב צ'יפס, וכלי ההצלה. הכול SVG, כדי שיהיה חד בכל גודל. */
(function () {
  const M = window.M;

  // מראה כל ילדה, לפי התמונה
  const LOOK = {
    yuval: {
      name: 'יובל',
      skin: '#eab48c', skinShade: '#d89a72', cheek: '#f08a8a',
      hair: '#231511', hairHi: '#3e2a22',
      brow: '#1e120e', browW: 5.2, browArch: 3,
      iris: '#4a2c1a',
      accent: '#ffffff', accentEdge: '#cfd6dc', // גומייה לבנה
      dress: '#f7efdc', dressEdge: '#e3d5b4', print: '#d892a6', leaf: '#8fae8f',
    },
    alma: {
      name: 'עלמה',
      skin: '#f4c9a3', skinShade: '#e2aa82', cheek: '#f49090',
      hair: '#4a2618', hairHi: '#7a4630',
      brow: '#4a2a1c', browW: 3.6, browArch: 6,
      iris: '#4f2f1c',
      accent: '#f6b49c', accentEdge: '#e0896c', // פפיון אפרסק
      dress: '#faf3dc', dressEdge: '#e8dcb5', print: '#ffffff', leaf: '#e9dfbf',
    },
  };
  M.LOOK = LOOK;

  // שיער מאחור: יובל – גלי עד הכתפיים, עלמה – תלתלים ארוכים ונפוחים
  function hairBack(who, L) {
    if (who === 'yuval') {
      return `<path fill="${L.hair}" d="M54 92 C40 104 34 128 40 150 C44 166 36 178 44 190 C52 200 64 192 68 182 C72 192 82 194 86 186 L86 140 L114 140 L114 186 C118 194 128 192 132 182 C136 192 148 200 156 190 C164 178 156 166 160 150 C166 128 160 104 146 92 C146 60 128 38 100 38 C72 38 54 60 54 92 Z"/>
      <path fill="none" stroke="${L.hairHi}" stroke-width="2.5" stroke-linecap="round" d="M48 128 C44 144 52 158 46 176 M152 128 C156 144 148 158 154 176 M58 150 C56 166 64 176 60 186 M142 150 C144 166 136 176 140 186"/>`;
    }
    // עלמה: הרבה עיגולים קטנים = תלתלים
    const pts = [];
    const ring = [[58, 70, 16], [50, 92, 17], [44, 116, 17], [42, 140, 17], [44, 164, 17], [50, 188, 16], [58, 208, 14], [66, 190, 14], [62, 146, 15], [64, 168, 14],
      [142, 70, 16], [150, 92, 17], [156, 116, 17], [158, 140, 17], [156, 164, 17], [150, 188, 16], [142, 208, 14], [134, 190, 14], [138, 146, 15], [136, 168, 14],
      [72, 50, 17], [100, 42, 18], [128, 50, 17]];
    ring.forEach(([x, y, r]) => pts.push(`<circle cx="${x}" cy="${y}" r="${r}"/>`));
    const curls = ring.filter((_, i) => i % 2 === 0).map(([x, y, r]) =>
      `<path d="M${x - r * 0.5} ${y} a${r * 0.45} ${r * 0.45} 0 1 1 ${r * 0.5} ${r * 0.4}"/>`).join('');
    return `<g fill="${L.hair}">${pts.join('')}<path d="M56 80 L144 80 L150 200 L50 200 Z"/></g>
      <g fill="none" stroke="${L.hairHi}" stroke-width="2.6" stroke-linecap="round">${curls}</g>`;
  }

  // שיער מקדימה: אסוף לחצי קוקו, מצח גלוי
  function hairFront(who, L) {
    if (who === 'yuval') {
      return `<path fill="${L.hair}" d="M54 100 C50 62 70 40 100 40 C130 40 150 62 146 100 C142 84 136 72 126 66 C116 60 106 60 100 64 C94 60 84 60 74 66 C64 72 58 84 54 100 Z"/>
      <path fill="none" stroke="${L.hairHi}" stroke-width="2" stroke-linecap="round" d="M100 46 L100 62 M72 52 C66 60 60 72 58 86 M128 52 C134 60 140 72 142 86"/>
      <path fill="${L.hair}" d="M56 96 C52 110 54 122 58 128 C60 118 60 108 62 100 Z M144 96 C148 110 146 122 142 128 C140 118 140 108 138 100 Z"/>`;
    }
    return `<path fill="${L.hair}" d="M54 102 C48 62 70 40 100 40 C130 40 152 62 146 102 C142 86 134 72 122 66 C112 62 88 62 78 66 C66 72 58 86 54 102 Z"/>
      <path fill="none" stroke="${L.hairHi}" stroke-width="2.2" stroke-linecap="round" d="M84 50 C96 46 108 46 118 50 M70 58 C64 66 60 76 58 88 M130 58 C136 66 140 76 142 88"/>
      <g fill="none" stroke="${L.hair}" stroke-width="3.4" stroke-linecap="round"><path d="M57 100 c-6 6 2 10 -3 16 c-4 5 3 9 -1 14"/><path d="M143 100 c6 6 -2 10 3 16 c4 5 -3 9 1 14"/></g>`;
  }

  function hairAccessory(who, L) {
    if (who === 'yuval') { // גומייה לבנה ונפוחה מאחור למעלה
      return `<g transform="translate(90 44)"><ellipse cx="0" cy="0" rx="16" ry="9" fill="${L.accent}" stroke="${L.accentEdge}" stroke-width="2"/>
        <path d="M-12 -2 q4 -5 8 0 q4 -5 8 0 q4 -5 8 0" fill="none" stroke="${L.accentEdge}" stroke-width="1.6"/></g>`;
    }
    return `<g transform="translate(122 44) rotate(18)"><path d="M0 0 L-20 -11 Q-24 0 -20 11 Z M0 0 L20 -11 Q24 0 20 11 Z" fill="${L.accent}" stroke="${L.accentEdge}" stroke-width="2" stroke-linejoin="round"/>
      <circle r="5" fill="${L.accentEdge}"/></g>`;
  }

  function face(who, L, expr) {
    const eyeY = 101;
    const eye = (x, flip) => {
      const almond = who === 'yuval';
      return `<g transform="translate(${x} ${eyeY})${flip ? ' scale(-1 1)' : ''}">
        <ellipse rx="${almond ? 10 : 9.5}" ry="${almond ? 8.4 : 9}" fill="#fff"/>
        <circle cx="0.5" cy="0.8" r="7.2" fill="${L.iris}"/><circle cx="0.5" cy="0.8" r="3.8" fill="#140a05"/>
        <circle cx="3" cy="-2.2" r="2.4" fill="#fff"/><circle cx="-2" cy="3" r="1.1" fill="#fff" opacity=".8"/>
        <path d="M-11 -2 C-7 -10 7 -10 11 -3" fill="none" stroke="#1a0f0a" stroke-width="3" stroke-linecap="round"/>
        <path d="M9.5 -4.5 l4.5 -3.5 M7 -7 l3 -4" stroke="#1a0f0a" stroke-width="1.8" stroke-linecap="round"/>
      </g>`;
    };
    const brow = (x, flip) => `<path transform="translate(${x} 83)${flip ? ' scale(-1 1)' : ''}" d="M-10 2 Q-2 ${-L.browArch} 10 0" fill="none" stroke="${L.brow}" stroke-width="${L.browW}" stroke-linecap="round"/>`;
    const mouth = expr === 'wow'
      ? `<ellipse cx="100" cy="128" rx="6" ry="7" fill="#9c3a3a"/><ellipse cx="100" cy="131" rx="3.5" ry="2.5" fill="#e77b7b"/>`
      : `<path d="M86 122 Q100 138 114 122 Q100 127 86 122 Z" fill="#9c3a3a"/><path d="M89 123.5 Q100 128 111 123.5 L110 126 Q100 129.5 90 126 Z" fill="#fff"/>
         <path d="M84 121 Q86 119 88 121" fill="none" stroke="${L.skinShade}" stroke-width="1.6" stroke-linecap="round"/><path d="M112 121 Q114 119 116 121" fill="none" stroke="${L.skinShade}" stroke-width="1.6" stroke-linecap="round"/>`;
    return `${brow(82)}${brow(118, true)}${eye(82, true)}${eye(118)}
      <path d="M98 108 Q96 115 100 116 Q103 116 104 114" fill="none" stroke="${L.skinShade}" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="72" cy="118" rx="9" ry="5.5" fill="${L.cheek}" opacity=".32"/><ellipse cx="128" cy="118" rx="9" ry="5.5" fill="${L.cheek}" opacity=".32"/>
      ${mouth}`;
  }

  function head(who, L, expr) {
    return `<rect x="90" y="132" width="20" height="22" rx="8" fill="${L.skinShade}"/>
      <ellipse cx="55" cy="104" rx="7" ry="10" fill="${L.skin}"/><ellipse cx="145" cy="104" rx="7" ry="10" fill="${L.skin}"/>
      <circle cx="55" cy="113" r="2.4" fill="#f5c542" stroke="#c8942a" stroke-width=".8"/><circle cx="145" cy="113" r="2.4" fill="#f5c542" stroke="#c8942a" stroke-width=".8"/>
      <path d="M56 92 C56 58 76 46 100 46 C124 46 144 58 144 92 C144 124 126 142 100 142 C74 142 56 124 56 92 Z" fill="${L.skin}"/>
      ${face(who, L, expr)}
      ${hairAccessory(who, L)}${hairFront(who, L)}`;
  }

  // שמלות: יובל – כותנה עם ורדים ושרוולי פרפר; עלמה – גוף כוורת וחצאית טול
  function body(who, L, pose) {
    const armUp = pose === 'wave';
    const skin = L.skin;
    const armL = `<path d="M64 162 C52 178 46 196 44 214" fill="none" stroke="${skin}" stroke-width="13" stroke-linecap="round"/>`;
    const armR = armUp
      ? `<path d="M136 160 C150 148 158 128 160 108" fill="none" stroke="${skin}" stroke-width="13" stroke-linecap="round"/><circle cx="160" cy="104" r="9" fill="${skin}"/>`
      : `<path d="M136 162 C148 178 154 196 156 214" fill="none" stroke="${skin}" stroke-width="13" stroke-linecap="round"/>`;
    const legs = `<path d="M88 262 L86 300 M112 262 L114 300" stroke="${skin}" stroke-width="13" stroke-linecap="round"/>
      <path d="M76 304 Q86 296 94 304 Z M106 304 Q114 296 124 304 Z" fill="#fff" stroke="#d6d6d6" stroke-width="2" stroke-linejoin="round"/>
      <rect x="74" y="302" width="22" height="8" rx="4" fill="#fff" stroke="#d6d6d6" stroke-width="2"/><rect x="104" y="302" width="22" height="8" rx="4" fill="#fff" stroke="#d6d6d6" stroke-width="2"/>`;
    if (who === 'yuval') {
      const roses = [[86, 186], [114, 176], [100, 210], [76, 228], [124, 222], [92, 248], [118, 250], [140, 244], [62, 250]]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="${L.print}"/><circle cx="${x}" cy="${y}" r="2" fill="#c06f86"/><path d="M${x + 4} ${y + 3} l5 2" stroke="${L.leaf}" stroke-width="2.6" stroke-linecap="round"/>`).join('');
      return `${legs}${armL}${armR}
        <path d="M72 150 L128 150 L136 196 L156 258 Q100 274 44 258 L64 196 Z" fill="${L.dress}" stroke="${L.dressEdge}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M74 166 L126 166" stroke="${L.dressEdge}" stroke-width="1.6" stroke-dasharray="3 3"/>
        <path d="M50 240 Q100 254 150 240" fill="none" stroke="${L.dressEdge}" stroke-width="2"/>
        <path d="M44 258 q8 8 16 2 q8 8 16 2 q8 8 16 2 q8 8 16 2 q8 8 16 2 q8 8 16 2 q8 8 16 -4" fill="${L.dress}" stroke="${L.dressEdge}" stroke-width="2"/>
        ${roses}
        <path d="M70 150 C52 150 44 168 50 178 C60 180 70 172 76 162 Z M130 150 C148 150 156 168 150 178 C140 180 130 172 124 162 Z" fill="${L.dress}" stroke="${L.dressEdge}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M86 150 Q100 162 114 150" fill="none" stroke="${L.dressEdge}" stroke-width="2"/>`;
    }
    const dots = [];
    for (let y = 214; y < 262; y += 11) for (let x = 56 + (y % 2) * 5; x < 148; x += 12) dots.push(`<circle cx="${x}" cy="${y}" r="1.5"/>`);
    return `${legs}${armL}${armR}
      <path d="M70 196 L130 196 L158 262 Q100 280 42 262 Z" fill="${L.dress}" opacity=".95"/>
      <path d="M70 196 L130 196 L158 262 Q100 280 42 262 Z" fill="none" stroke="${L.dressEdge}" stroke-width="2"/>
      <g fill="#e3d3a4" opacity=".9">${dots.join('')}</g>
      <path d="M42 262 q8 9 16 2 q8 9 16 2 q8 9 16 2 q8 9 16 2 q8 9 16 2 q8 9 16 2 q8 9 16 -6" fill="${L.dress}" stroke="${L.dressEdge}" stroke-width="2"/>
      <path d="M72 156 L128 156 L130 198 L70 198 Z" fill="${L.dress}" stroke="${L.dressEdge}" stroke-width="2" stroke-linejoin="round"/>
      <g stroke="${L.dressEdge}" stroke-width="1.6" fill="none">${[164, 172, 180, 188].map((y) => `<path d="M72 ${y} q7 3 14 0 q7 3 14 0 q7 3 14 0 q7 3 14 0"/>`).join('')}</g>
      <path d="M70 156 q6 -6 12 0 q6 -6 12 0 q6 -6 12 0 q6 -6 12 0 q6 -6 12 0" fill="${L.dress}" stroke="${L.dressEdge}" stroke-width="2"/>
      <path d="M76 154 L80 140 M124 154 L120 140" stroke="${L.dress}" stroke-width="5" stroke-linecap="round"/>
      <path d="M120 142 l-10 -6 l1 12 Z M120 142 l10 -6 l-1 12 Z M120 142 l-4 16 M120 142 l5 15" fill="${L.dress}" stroke="${L.dressEdge}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M68 198 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0" fill="none" stroke="${L.dressEdge}" stroke-width="2"/>`;
  }

  // ילדה שלמה. crop: 'full' | 'bust' (ראש וכתפיים, לכלי רכב)
  M.girl = function (who, opts = {}) {
    const L = LOOK[who];
    const vb = opts.crop === 'bust' ? '20 18 160 170' : '20 16 160 300';
    const flip = opts.flip ? ' transform="translate(200 0) scale(-1 1)"' : '';
    return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"${opts.cls ? ` class="${opts.cls}"` : ''} role="img" aria-label="${L.name}"><g${flip}>
      ${hairBack(who, L)}${body(who, L, opts.pose || 'stand')}${head(who, L, opts.expr || 'smile')}</g></svg>`;
  };

  // צ'יפס – כלבלב ההצלה של המפרץ
  M.pup = function (opts = {}) {
    const fur = opts.fur || '#c9874b', light = '#f6e3c8', vest = opts.vest || '#ff5a4e';
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"${opts.cls ? ` class="${opts.cls}"` : ''} role="img" aria-label="כלבלב">
      <ellipse cx="60" cy="112" rx="34" ry="6" fill="#000" opacity=".12"/>
      <path d="M36 112 L36 92 Q60 70 84 92 L84 112 Z" fill="${fur}"/>
      <path d="M40 84 Q60 74 80 84 L84 102 Q60 110 36 102 Z" fill="${vest}"/>
      <circle cx="60" cy="94" r="7" fill="#ffd23d" stroke="#e0a91a" stroke-width="2"/><path d="M60 89 l1.6 3.4 3.6 .4 -2.7 2.4 .8 3.6 -3.3 -1.9 -3.3 1.9 .8 -3.6 -2.7 -2.4 3.6 -.4 Z" fill="#fff"/>
      <path d="M22 34 C10 40 12 70 26 74 C34 66 34 46 30 36 Z" fill="#7a4a26"/><path d="M98 34 C110 40 108 70 94 74 C86 66 86 46 90 36 Z" fill="#7a4a26"/>
      <ellipse cx="60" cy="50" rx="34" ry="30" fill="${fur}"/>
      <path d="M60 30 C50 34 46 50 48 60 C40 66 42 80 60 80 C78 80 80 66 72 60 C74 50 70 34 60 30 Z" fill="${light}"/>
      <circle cx="46" cy="48" r="6.5" fill="#1d120b"/><circle cx="74" cy="48" r="6.5" fill="#1d120b"/><circle cx="48" cy="45.5" r="2.2" fill="#fff"/><circle cx="76" cy="45.5" r="2.2" fill="#fff"/>
      <ellipse cx="60" cy="62" rx="7" ry="5" fill="#1d120b"/><ellipse cx="58" cy="60.5" rx="2" ry="1.2" fill="#fff" opacity=".6"/>
      <path d="M52 69 Q60 76 68 69" fill="none" stroke="#1d120b" stroke-width="2.6" stroke-linecap="round"/><path d="M57 72 Q60 80 64 72 Z" fill="#ff7b8a"/>
      <path d="M44 22 L60 8 L76 22 Q60 28 44 22 Z" fill="${vest}" stroke="#c9372d" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="18" r="3" fill="#ffd23d"/>
    </svg>`;
  };

  // הופך SVG לתמונה (לציור על canvas)
  const cache = {};
  M.svgImage = function (key, svg) {
    if (cache[key]) return cache[key];
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    cache[key] = img;
    return img;
  };
})();
