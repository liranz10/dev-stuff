/* מפרץ ההרפתקאות – מסכים: פתיחה, מפה, ארבע משימות, ניצחון ותעודה */
(function () {
  const M = window.M;
  const KEY = 'mifratz-v1';
  const app = document.getElementById('app');

  // ---------- שמירה ----------
  let mem = null;
  function load() {
    if (mem) return mem;
    try { mem = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { mem = null; }
    if (!mem || typeof mem !== 'object') mem = {};
    mem.badges = mem.badges || {};
    mem.settings = mem.settings || { voice: true };
    mem.hero = mem.hero || 'yuval';
    return mem;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* בלי אחסון – המשחק עדיין עובד */ } }
  M.store = { load, save };

  M.heroes = () => (load().hero === 'both' ? ['yuval', 'alma'] : [load().hero]);
  const solo = () => load().hero !== 'both';
  M.t = (one, two) => (solo() ? one : two);
  const heroName = () => (solo() ? M.LOOK[load().hero].name : 'יובל ועלמה');
  const MISSIONS = ['boat', 'heli', 'treasure', 'pups'];

  let current = null; // עצירת משחק פעיל
  function show(html, cls = '') {
    if (current) { current.stop(); current = null; }
    M.stopSpeech();
    app.innerHTML = `<section class="screen ${cls}">${html}</section>`;
    return app.firstElementChild;
  }
  const speakerIcon = (on) => `<svg viewBox="0 0 32 32"><path d="M4 12 L10 12 L17 6 L17 26 L10 20 L4 20 Z" fill="#12385e"/>${on ? '<path d="M21 11 Q25 16 21 21 M24 7 Q31 16 24 25" fill="none" stroke="#12385e" stroke-width="2.6" stroke-linecap="round"/>' : '<path d="M21 11 L29 21 M29 11 L21 21" stroke="#ff5a4e" stroke-width="3" stroke-linecap="round"/>'}</svg>`;
  const homeIcon = `<svg viewBox="0 0 32 32"><path d="M5 15 L16 5 L27 15 L24 15 L24 27 L19 27 L19 20 L13 20 L13 27 L8 27 L8 15 Z" fill="#12385e" stroke-linejoin="round"/></svg>`;
  const mapIcon = `<svg viewBox="0 0 32 32"><path d="M3 7 L11 4 L21 8 L29 5 L29 25 L21 28 L11 24 L3 27 Z" fill="#ffe2a8" stroke="#12385e" stroke-width="2.4" stroke-linejoin="round"/><path d="M11 4 L11 24 M21 8 L21 28" stroke="#12385e" stroke-width="2.4"/><path d="M14 13 l4 4 M18 13 l-4 4" stroke="#ff5a4e" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  function avatar() {
    const hs = M.heroes();
    return `<div class="avatar${hs.length > 1 ? ' two' : ''}" aria-label="${heroName()}">${hs.map((h) => M.girl(h, { crop: 'bust' })).join('')}</div>`;
  }
  function voiceBtn(root) {
    const b = root.querySelector('[data-voice]');
    if (!b) return;
    b.addEventListener('click', () => {
      const st = load().settings; st.voice = !st.voice; save();
      b.innerHTML = speakerIcon(st.voice); b.setAttribute('aria-label', st.voice ? 'השתקה' : 'הפעלת קול');
      if (!st.voice) M.stopSpeech();
    });
  }

  // ---------- מסך פתיחה ----------
  function title() {
    const el = show(`
      <div class="title-scene" aria-hidden="true">${M.bayArt(false)}</div>
      <div class="hud"><span class="grow"></span><button class="icon-btn" data-voice aria-label="השתקה">${speakerIcon(load().settings.voice)}</button></div>
      <div class="title-wrap">
        <h1 class="logo"><small>יובל ועלמה ב</small><span>מפרץ ההרפתקאות</span></h1>
        <p class="who">מי יוצאת להרפתקה?</p>
        <div class="heroes">
          <button class="hero-card yuval" data-hero="yuval"><div class="pics">${M.girl('yuval', { pose: 'wave' })}</div><b>יובל</b></button>
          <button class="hero-card both" data-hero="both"><div class="pics">${M.girl('yuval')}${M.girl('alma')}</div><b>ביחד!</b></button>
          <button class="hero-card alma" data-hero="alma"><div class="pics">${M.girl('alma', { pose: 'wave', flip: true })}</div><b>עלמה</b></button>
        </div>
      </div>`);
    voiceBtn(el);
    el.querySelectorAll('[data-hero]').forEach((b) => b.addEventListener('click', () => {
      M.unlockAudio(); M.sfx.whoosh();
      load().hero = b.dataset.hero; save();
      map(true);
    }));
  }

  // ---------- מפת המפרץ ----------
  function map(first) {
    const b = load().badges;
    const done = MISSIONS.filter((m) => b[m]).length;
    const el = show(`
      ${M.bayArt(true)}
      <div class="hud">
        <button class="icon-btn" data-home aria-label="למסך הפתיחה">${homeIcon}</button>
        ${avatar()}
        <span class="pill"><span class="ico">${M.medal('treasure', { cls: '' })}</span>${done}/4</span>
        <span class="grow"></span>
        <button class="icon-btn" data-voice aria-label="השתקה">${speakerIcon(load().settings.voice)}</button>
      </div>
      <div class="chip-bubble" aria-live="polite"><div class="bubble" id="bubble"></div><div class="pupbox">${M.pup()}</div></div>
      ${done === 4 ? '<button class="btn sun cert-btn" data-cert>התעודה שלך!</button>' : ''}`);
    // במסך צר וגבוה מתקרבים לחלק של המפה שיש בו משימות
    if (innerWidth < innerHeight) el.querySelector('.map-svg').setAttribute('viewBox', '190 40 720 680');
    voiceBtn(el);
    el.querySelector('[data-home]').addEventListener('click', title);
    const cert = el.querySelector('[data-cert]');
    if (cert) cert.addEventListener('click', certificate);
    const msg = done === 4
      ? M.t(`${heroName()}, השלמת את כל המשימות! אלופה!`, 'השלמתן את כל המשימות! אלופות!')
      : first ? M.t(`שלום ${heroName()}! אני צ'יפס. בחרי משימה במפה`, `שלום יובל ועלמה! אני צ'יפס. בחרו משימה במפה`)
        : M.t('לאן עכשיו? בחרי משימה', 'לאן עכשיו? בחרו משימה');
    el.querySelector('#bubble').textContent = msg;
    M.say(msg);
    el.querySelectorAll('.spot').forEach((s) => {
      const go = () => { M.sfx.whoosh(); ({ boat: () => canvasMission('boat'), heli: () => canvasMission('heli'), treasure, pups })[s.dataset.go](); };
      s.addEventListener('click', go);
      s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }

  // סרגל עליון של משימה
  function missionHud(extra = '') {
    return `<div class="hud">
      <button class="icon-btn" data-back aria-label="חזרה למפה">${mapIcon}</button>
      ${avatar()}
      <div class="meter" aria-hidden="true"><i></i></div>
      ${extra}
      <span class="pill" aria-label="כוכבים"><span class="ico">${M.icon('star', 38)}</span><b data-stars>0</b></span>
    </div>`;
  }
  function hudApi(el, id) {
    let hintEl = null;
    el.querySelector('[data-back]').addEventListener('click', () => map());
    return {
      progress(p) { el.querySelector('.meter i').style.width = Math.round(p * 100) + '%'; },
      stars(n) { el.querySelector('[data-stars]').textContent = n; },
      target(color) { const t = el.querySelector('[data-target]'); if (t) t.innerHTML = M.icon('balloon', 38, color); },
      hint(text) {
        if (hintEl) { hintEl.remove(); hintEl = null; }
        if (text) { hintEl = document.createElement('div'); hintEl.className = 'hint'; hintEl.textContent = text; el.appendChild(hintEl); }
      },
      win(res) { win(id, res); },
    };
  }

  // ---------- סירה / מסוק ----------
  function canvasMission(id) {
    const intro = {
      boat: M.t('יוצאים לים! הזיזי את הסירה למעלה ולמטה, אספי כוכבים ותיזהרי מהסלעים', 'יוצאים לים! הזיזו את הסירה למעלה ולמטה, אספו כוכבים ותיזהרו מהסלעים'),
      heli: '',
    }[id];
    const el = show(missionHud(id === 'heli' ? '<span class="pill target-pill" aria-label="הבלון שמחפשים"><span class="ico" data-target></span></span>' : ''), 'play');
    const hud = hudApi(el, id);
    const scene = id === 'boat' ? M.boatGame(hud) : M.heliGame(hud);
    current = M.canvasGame(el, scene);
    M.scene = scene; // לבדיקות
    if (intro) {
      hud.hint(M.t('גררי את האצבע למעלה ולמטה', 'גררו את האצבע למעלה ולמטה'));
      setTimeout(() => hud.hint(null), 4200);
      M.say(intro);
    }
    if (scene.start) scene.start();
  }

  // ---------- חוף המטמון ----------
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const FOUND = {
    map0: 'חתיכה של מפה!', map1: 'עוד חתיכה של מפה!', map2: 'חתיכה של מפה!',
    crab: 'סרטן! הוא אומר שלום', shell: 'צדף ורוד!', starfish: 'כוכב ים!', bucket: 'דלי!', bottle: 'בקבוק עם מכתב!',
  };
  function treasure() {
    const items = shuffle(['map0', 'map1', 'map2', 'crab', 'shell', 'starfish', 'bucket', 'bottle', 'shell']);
    const el = show(`<div class="bg-beach" aria-hidden="true">${M.beachArt()}</div>
      ${missionHud('<div class="slots">' + [0, 1, 2].map((i) => `<span class="slot" data-slot="${i}">${M.icon('map' + i, 40)}</span>`).join('') + '</div>')}
      <div class="board">${items.map((it, i) => `<button class="cell" data-i="${i}" aria-label="ערימת חול"><div class="found">${M.icon(it, 100)}</div><div class="cover dig">${M.cover('mound', i)}</div></button>`).join('')}</div>`, 'play');
    const hud = hudApi(el, 'treasure');
    el.querySelector('.meter').remove();
    let pieces = 0, stars = 0, digs = 0;
    M.say(M.t('צ\'יפס איבד את מפת האוצר! חפרי בחול ומצאי שלוש חתיכות של המפה', 'צ\'יפס איבד את מפת האוצר! חפרו בחול ומצאו שלוש חתיכות של המפה'));
    el.querySelectorAll('.cell').forEach((cell) => cell.addEventListener('click', () => {
      if (cell.classList.contains('open') || pieces >= 3) return;
      const it = items[+cell.dataset.i];
      cell.classList.add('open'); digs++;
      M.sfx.splash();
      setTimeout(() => {
        if (it.startsWith('map')) {
          pieces++; stars += 2; M.sfx.good();
          el.querySelector(`[data-slot="${it.slice(3)}"]`).classList.add('on');
        } else { stars += 1; it === 'crab' ? M.sfx.soft() : M.sfx.pop(); }
        hud.stars(stars);
        M.say(FOUND[it]);
        if (pieces === 3) setTimeout(chest, 900);
      }, 300);
    }));
    function chest() {
      M.say(M.t('יש לך את כל המפה! הנה תיבת האוצר! לחצי עליה', 'יש לכן את כל המפה! הנה תיבת האוצר! לחצו עליה'));
      const board = el.querySelector('.board');
      board.style.gridTemplateColumns = '1fr';
      board.innerHTML = `<button class="cell" style="width:min(60vmin,360px)" aria-label="תיבת אוצר"><div class="found" style="inset:0">${M.icon('chest', 300)}</div></button>`;
      const btn = board.querySelector('button');
      let taps = 0;
      btn.addEventListener('click', () => {
        taps++;
        btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
        btn.querySelector('.found').style.transform = `scale(${1 + taps * 0.08}) rotate(${taps % 2 ? -5 : 5}deg)`;
        M.sfx.tap();
        if (taps >= 3) { M.sfx.magic(); stars += 5; hud.stars(stars); setTimeout(() => win('treasure', { stars }), 500); }
        else M.say(taps === 1 ? 'עוד!' : 'עוד פעם אחת!');
      });
    }
  }

  // ---------- איפה הכלבלבים? ----------
  const HIDE = ['bush', 'crate', 'kennel', 'pot', 'barrel', 'stump', 'box', 'hay', 'umbrella'];
  const DECOY = { ball: 'כדור!', butterfly: 'פרפר!', bird: 'ציפור!', bone: 'עצם!', flower: 'פרח!' };
  function pups() {
    const spots = shuffle(HIDE.slice());
    const content = shuffle([0, 1, 2, 3, 'ball', 'butterfly', 'bird', 'bone', 'flower']);
    const el = show(`<div class="bg-beach" aria-hidden="true">${M.parkArt()}</div>
      ${missionHud('<div class="slots">' + M.PUPS.map((p, i) => `<span class="slot" data-slot="${i}">${M.pup({ fur: p.fur, vest: p.vest })}</span>`).join('') + '</div>')}
      <div class="board">${spots.map((sp, i) => {
        const c = content[i];
        const inner = typeof c === 'number' ? M.pup({ fur: M.PUPS[c].fur, vest: M.PUPS[c].vest }) : M.icon(c, 100);
        return `<button class="cell" data-i="${i}" aria-label="מחבוא"><div class="found">${inner}</div><div class="cover slide">${M.cover(sp)}</div></button>`;
      }).join('')}</div>`, 'play');
    const hud = hudApi(el, 'pups');
    el.querySelector('.meter').remove();
    let found = 0, stars = 0;
    M.say(M.t('ארבעה כלבלבים התחבאו בפארק! מצאי את כולם', 'ארבעה כלבלבים התחבאו בפארק! מצאו את כולם'));
    el.querySelectorAll('.cell').forEach((cell) => cell.addEventListener('click', () => {
      if (cell.classList.contains('open') || found >= 4) return;
      const c = content[+cell.dataset.i];
      cell.classList.add('open');
      if (typeof c === 'number') {
        found++; stars += 2; M.sfx.bark();
        el.querySelector(`[data-slot="${c}"]`).classList.add('on');
        M.say(found === 4 ? M.t('מצאת את כולם!', 'מצאתן את כולם!') : `מצאת את ${M.PUPS[c].name}! הב הב!`.replace('מצאת', M.t('מצאת', 'מצאתן')));
        if (found === 4) setTimeout(() => win('pups', { stars }), 1400);
      } else { stars += 1; M.sfx.pop(); M.say(DECOY[c]); }
      hud.stars(stars);
    }));
  }

  // ---------- ניצחון ----------
  const WIN_TEXT = {
    boat: ['הצב ניצל!', 'מדליית הים'], heli: ['החתלתול ניצל!', 'מדליית הטייסת'],
    treasure: ['מצאתן את האוצר!', 'מדליית המטמון'], pups: ['כל הכלבלבים נמצאו!', 'מדליית הכלבלבים'],
  };
  function win(id, res) {
    const st = load();
    const firstTime = !st.badges[id];
    st.badges[id] = Math.max(st.badges[id] || 0, res.stars || 1); save();
    const all = MISSIONS.every((m) => st.badges[m]);
    const hs = M.heroes();
    const [head, medalName] = WIN_TEXT[id];
    const h2 = id === 'treasure' ? M.t('מצאת את האוצר!', 'מצאתן את האוצר!') : head;
    const host = app.firstElementChild;
    if (current) { current.stop(); current = null; }
    const w = document.createElement('div');
    w.className = 'win';
    w.innerHTML = `<h2>${h2}</h2>
      <div class="stage">
        <div class="jump">${M.girl(hs[0], { pose: 'wave' })}</div>
        ${M.medal(id)}
        ${hs[1] ? `<div class="jump">${M.girl(hs[1], { pose: 'wave', flip: true })}</div>` : `<div class="pupbox jump">${M.pup()}</div>`}
      </div>
      <p>${M.t(`כל הכבוד ${heroName()}! קיבלת ${medalName}`, `כל הכבוד יובל ועלמה! קיבלתן ${medalName}`)} · ${res.stars} כוכבים</p>
      <div class="heroes">
        <button class="btn white" data-again>שוב!</button>
        <button class="btn${all && firstTime ? ' sun' : ''}" data-map>${all && firstTime ? 'לתעודה!' : 'למפה'}</button>
      </div>`;
    host.appendChild(w);
    M.confetti(w);
    M.sfx.fanfare();
    setTimeout(() => M.say(`${h2} ${M.t('כל הכבוד ' + heroName(), 'כל הכבוד יובל ועלמה')}!`), 600);
    w.querySelector('[data-again]').addEventListener('click', () => ({ boat: () => canvasMission('boat'), heli: () => canvasMission('heli'), treasure, pups })[id]());
    w.querySelector('[data-map]').addEventListener('click', () => (all && firstTime ? certificate() : map()));
  }

  // ---------- תעודת צוות ההצלה ----------
  function certificate() {
    const hs = M.heroes();
    const el = show(`<div class="title-scene" aria-hidden="true">${M.bayArt(false)}</div>
      <div class="win" style="background:radial-gradient(circle at 50% 40%, rgba(255,248,210,.95), rgba(143,214,255,.85) 75%)">
        <div class="cert">
          <h2>צוות ההצלה של המפרץ</h2>
          <div class="stage" style="height:clamp(150px,30vmin,280px)">${hs.map((h, i) => `<div class="jump">${M.girl(h, { pose: 'wave', flip: i === 1 })}</div>`).join('')}<div class="pupbox jump">${M.pup()}</div></div>
          <p>${M.t(`${heroName()} השלימה את כל ארבע המשימות במפרץ ההרפתקאות!`, 'יובל ועלמה השלימו את כל ארבע המשימות במפרץ ההרפתקאות!')}</p>
          <div class="medals">${MISSIONS.map((m) => M.medal(m, { cls: '' })).join('')}</div>
        </div>
        <div class="heroes"><button class="btn" data-map>למפה</button><button class="btn white" data-reset>הרפתקה חדשה</button></div>
      </div>`);
    const w = el.querySelector('.win');
    M.confetti(w, 6); M.sfx.fanfare();
    M.say(M.t(`${heroName()}, את חלק מצוות ההצלה של המפרץ!`, 'יובל ועלמה, אתן צוות ההצלה של המפרץ!'));
    el.querySelector('[data-map]').addEventListener('click', () => map());
    el.querySelector('[data-reset]').addEventListener('click', () => { load().badges = {}; save(); map(); });
  }

  title();
})();
