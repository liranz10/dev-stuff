/* משחקי canvas: הצלה בים (סירה) וטיסת הצלה (מסוק). גובה העולם תמיד 600, הרוחב לפי המסך. */
(function () {
  const M = window.M;
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- מנוע ----------
  M.canvasGame = function (root, scene) {
    const cv = document.createElement('canvas');
    cv.className = 'game';
    root.prepend(cv);
    const ctx = cv.getContext('2d');
    let scale = 1, dpr = 1, raf = 0, last = 0, alive = true;
    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = root.getBoundingClientRect();
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      scale = r.height / 600;
      scene.W = r.width / scale; scene.H = 600;
      scene.resize && scene.resize();
    }
    const pt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]; };
    let down = false;
    cv.addEventListener('pointerdown', (e) => { down = true; cv.setPointerCapture(e.pointerId); scene.down && scene.down(...pt(e)); });
    cv.addEventListener('pointermove', (e) => { if (down || e.pointerType === 'mouse') scene.move && scene.move(...pt(e)); });
    cv.addEventListener('pointerup', () => { down = false; });
    cv.addEventListener('pointercancel', () => { down = false; });
    const onKey = (e) => scene.key && scene.key(e);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', resize);
    function frame(t) {
      if (!alive) return;
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      scene.update(dt);
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      scene.draw(ctx);
      raf = requestAnimationFrame(frame);
    }
    resize();
    raf = requestAnimationFrame(frame);
    return { stop() { alive = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); window.removeEventListener('resize', resize); } };
  };

  // ---------- ציור משותף ----------
  function starPath(c, r) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    c.closePath();
  }
  function drawStar(c, x, y, r, rot = 0) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.shadowColor = 'rgba(255, 210, 61, .8)'; c.shadowBlur = 14;
    starPath(c, r); c.fillStyle = '#ffd23d'; c.fill();
    c.shadowBlur = 0; c.lineWidth = 3; c.strokeStyle = '#e0a91a'; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-r * 0.2, -r * 0.35, r * 0.14, r * 0.24, -0.5, 0, TAU); c.fill();
    c.restore();
  }
  function cloud(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(255,255,255,.95)';
    c.beginPath(); c.ellipse(0, 0, 60, 20, 0, 0, TAU); c.arc(-22, -12, 24, 0, TAU); c.arc(14, -20, 28, 0, TAU); c.fill(); c.restore();
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }

  // חלקיקים: ניצוצות, טיפות, קונפטי
  function Particles() {
    const list = [];
    return {
      burst(x, y, n, colors, speed = 220, size = 6, grav = 300) {
        for (let i = 0; i < n; i++) {
          const a = rand(0, TAU), v = rand(speed * 0.3, speed);
          list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.3, life: rand(0.5, 1), max: 1, s: rand(size * 0.5, size), c: colors[i % colors.length], g: grav, star: Math.random() < 0.4 });
        }
      },
      add(p) { list.push(p); },
      update(dt) {
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          p.life -= dt; if (p.life <= 0) { list.splice(i, 1); continue; }
          p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        }
      },
      draw(c) {
        for (const p of list) {
          c.globalAlpha = clamp(p.life * 2, 0, 1); c.fillStyle = p.c;
          if (p.star) { c.save(); c.translate(p.x, p.y); starPath(c, p.s * 1.4); c.fill(); c.restore(); }
          else { c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fill(); }
        }
        c.globalAlpha = 1;
      },
    };
  }

  // הדמויות כתמונות (ראש וכתפיים)
  function crew() {
    return M.heroes().map((w) => M.svgImage('bust-' + w, M.girl(w, { crop: 'bust' })));
  }
  const pupImg = () => M.svgImage('pup', M.pup());
  function drawImg(c, img, x, y, w) {
    if (!img.complete || !img.naturalWidth) return;
    c.drawImage(img, x, y, w, w * (img.naturalHeight / img.naturalWidth));
  }

  // ===================================================================
  // הצלה בים: מזיזים את הסירה למעלה ולמטה, אוספים כוכבים, נזהרים מסלעים, ובסוף מצילים צב
  // ===================================================================
  M.boatGame = function (hud) {
    const LEN = 5200, SPEED = 150;
    const P = Particles();
    const imgs = crew(), pup = pupImg();
    const s = {
      W: 800, H: 600, t: 0, dist: 0, phase: 'run', stars: 0, bumps: 0,
      boat: { x: 160, y: 430, ty: 430, shake: 0 },
      items: [], spawnT: 1, island: null, turtle: null, dolphin: null, said: {},
    };
    const TOP = 300, BOT = 548;
    s.resize = () => { s.boat.x = clamp(s.W * 0.24, 110, 260); };
    s.down = (x, y) => {
      if (s.phase === 'wait' && s.turtle && Math.hypot(x - s.turtle.x, y - s.turtle.y) < 110) return rescue();
      s.boat.ty = clamp(y, TOP, BOT);
    };
    s.move = (x, y) => { if (s.phase !== 'saved') s.boat.ty = clamp(y, TOP, BOT); };
    s.key = (e) => {
      if (e.key === 'ArrowUp') s.boat.ty = clamp(s.boat.ty - 60, TOP, BOT);
      if (e.key === 'ArrowDown') s.boat.ty = clamp(s.boat.ty + 60, TOP, BOT);
      if ((e.key === ' ' || e.key === 'Enter') && s.phase === 'wait') rescue();
    };
    function rescue() {
      s.phase = 'saved'; s.savedT = 0;
      M.sfx.magic(); hud.hint(null);
      M.say(M.t('הצלת את הצב! כל הכבוד!', 'הצלתן את הצב! כל הכבוד!'));
    }
    function spawn() {
      const r = Math.random();
      if (r < 0.28) s.items.push({ type: 'rock', x: s.W + 60, y: rand(TOP + 10, BOT), r: rand(26, 34), seed: Math.random() });
      else if (r < 0.45) { // שרשרת כוכבים בגל
        const y0 = rand(TOP + 40, BOT - 40);
        for (let i = 0; i < 4; i++) s.items.push({ type: 'star', x: s.W + 60 + i * 56, y: y0 + Math.sin(i * 1.2) * 40, r: 20, rot: 0 });
      } else s.items.push({ type: 'star', x: s.W + 60, y: rand(TOP, BOT), r: 22, rot: 0 });
    }
    s.update = (dt) => {
      s.t += dt;
      const b = s.boat;
      const moving = s.phase === 'run' || s.phase === 'arrive';
      const v = moving ? SPEED : 0;
      if (moving) s.dist += v * dt;
      hud.progress(Math.min(1, s.dist / LEN));
      b.y += (b.ty - b.y) * Math.min(1, dt * 6);
      b.shake = Math.max(0, b.shake - dt);
      if (moving && Math.random() < 0.6) P.add({ x: b.x - 80, y: b.y + 22 + rand(-6, 6), vx: -v - rand(20, 60), vy: rand(-30, 0), life: 0.7, s: rand(4, 8), c: '#fff', g: 60 });

      if (s.phase === 'run') {
        s.spawnT -= dt;
        if (s.spawnT <= 0) { spawn(); s.spawnT = rand(0.75, 1.25); }
        if (s.dist > LEN) {
          s.phase = 'arrive';
          s.island = { x: s.W + 160, y: 404 };
          s.turtle = { x: s.island.x, y: 372, happy: false };
          M.say(M.t('הנה הצב! הוא תקוע על הסלע', 'הנה הצב! הוא תקוע על הסלע'));
        }
      }
      if (s.phase === 'arrive') {
        s.island.x -= SPEED * dt; s.turtle.x = s.island.x;
        if (s.island.x <= Math.min(s.W - 130, b.x + 300)) {
          s.phase = 'wait';
          hud.hint(M.t('לחצי על הצב כדי להציל אותו!', 'לחצו על הצב כדי להציל אותו!'));
          M.say(M.t('לחצי על הצב כדי להציל אותו', 'לחצו על הצב כדי להציל אותו'));
        }
      }
      if (s.phase === 'saved') {
        s.savedT += dt;
        const k = Math.min(1, s.savedT / 1.1);
        const sx = s.island.x, sy = 372, ex = b.x + 52, ey = b.y - 26;
        s.turtle.x = sx + (ex - sx) * k; s.turtle.y = sy + (ey - sy) * k - Math.sin(k * Math.PI) * 120;
        s.turtle.happy = true;
        if (k === 1 && !s.burst) { s.burst = true; P.burst(ex, ey, 40, ['#ffd23d', '#ff5a4e', '#3dc1d3', '#fff', '#c77dff'], 320, 7); M.sfx.fanfare(); }
        if (s.savedT > 2.6 && !s.done) { s.done = true; hud.win({ stars: s.stars, bumps: s.bumps }); }
      }

      // דולפין קופץ ברקע מדי פעם
      if (!s.dolphin && Math.random() < dt * 0.12) s.dolphin = { x: rand(s.W * 0.45, s.W * 0.9), t: 0 };
      if (s.dolphin) { s.dolphin.t += dt; s.dolphin.x -= v * 0.35 * dt; if (s.dolphin.t > 1.6) s.dolphin = null; }

      for (let i = s.items.length - 1; i >= 0; i--) {
        const it = s.items[i];
        it.x -= v * dt;
        if (it.type === 'star') it.rot += dt * 2;
        if (it.x < -80) { s.items.splice(i, 1); continue; }
        const dx = it.x - (b.x + 10), dy = it.y - (b.y - 10);
        if (!it.hit && Math.abs(dx) < 70 + it.r * 0.5 && Math.abs(dy) < 40 + it.r) {
          it.hit = true;
          if (it.type === 'star') {
            s.stars++; hud.stars(s.stars); M.sfx.star();
            P.burst(it.x, it.y, 12, ['#ffd23d', '#fff', '#ff9f43'], 200, 5, 200);
            s.items.splice(i, 1);
          } else {
            b.shake = 0.6; s.bumps++; M.sfx.splash();
            P.burst(it.x, it.y, 16, ['#fff', '#bfe9ff'], 220, 6, 500);
            if (!s.said.rock) { s.said.rock = true; M.say('אופס! סלע! זהירות'); }
          }
        }
      }
      P.update(dt);
    };

    function waves(c, y, amp, len, speed, color, alpha) {
      c.globalAlpha = alpha; c.fillStyle = color; c.beginPath(); c.moveTo(0, s.H);
      const off = (s.dist * speed) % len;
      for (let x = -len; x <= s.W + len; x += 10) c.lineTo(x, y + Math.sin(((x + off) / len) * TAU) * amp + Math.sin(s.t * 2 + x / 90) * 2);
      c.lineTo(s.W + len, s.H); c.closePath(); c.fill(); c.globalAlpha = 1;
    }
    function rock(c, it) {
      c.save(); c.translate(it.x, it.y);
      c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(0, it.r * 0.5, it.r * 1.4, it.r * 0.35, 0, 0, TAU); c.fill();
      c.fillStyle = '#7d8ea3'; c.beginPath(); c.moveTo(-it.r * 1.1, it.r * 0.5);
      c.quadraticCurveTo(-it.r, -it.r * 0.9, 0, -it.r); c.quadraticCurveTo(it.r * 1.2, -it.r * 0.7, it.r * 1.1, it.r * 0.5); c.closePath(); c.fill();
      c.fillStyle = '#a9b8c9'; c.beginPath(); c.ellipse(-it.r * 0.3, -it.r * 0.5, it.r * 0.35, it.r * 0.18, -0.4, 0, TAU); c.fill();
      c.restore();
    }
    function turtle(c, x, y, happy) {
      c.save(); c.translate(x, y);
      c.fillStyle = '#6ccf6b';
      for (const [lx, ly] of [[-26, 12], [24, 12]]) { c.beginPath(); c.ellipse(lx, ly, 12, 7, lx < 0 ? -0.5 : 0.5, 0, TAU); c.fill(); }
      c.beginPath(); c.arc(38, -6, 15, 0, TAU); c.fill();
      c.fillStyle = '#2f8f55'; c.beginPath(); c.ellipse(0, 0, 36, 24, 0, Math.PI, TAU); c.lineTo(36, 4); c.lineTo(-36, 4); c.closePath(); c.fill();
      c.strokeStyle = '#a7e58a'; c.lineWidth = 3;
      for (const hx of [-16, 0, 16]) { c.beginPath(); c.arc(hx, -10, 8, 0, TAU); c.stroke(); }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(42, -10, 5.5, 0, TAU); c.fill();
      c.fillStyle = '#12385e'; c.beginPath(); c.arc(43.5, -10, 3, 0, TAU); c.fill();
      c.strokeStyle = '#12385e'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath();
      if (happy) c.arc(40, -3, 6, 0.2, Math.PI - 0.2); else c.arc(40, 3, 5, Math.PI + 0.4, TAU - 0.4);
      c.stroke();
      c.restore();
    }
    function boat(c) {
      const b = s.boat;
      const bob = Math.sin(s.t * 3) * 4, tilt = Math.sin(s.t * 2.2) * 0.04 + (b.ty - b.y) * 0.002 + (b.shake ? Math.sin(b.shake * 40) * 0.08 : 0);
      c.save(); c.translate(b.x, b.y + bob); c.rotate(tilt);
      // מנוע
      rr(c, -98, -18, 20, 34, 6); c.fillStyle = '#12385e'; c.fill();
      // הצוות
      if (imgs.length === 1) drawImg(c, imgs[0], -46, -112, 84);
      else { drawImg(c, imgs[0], -80, -100, 72); drawImg(c, imgs[1], -22, -104, 72); }
      drawImg(c, pup, 40, -64, 50);
      // שמשה
      c.fillStyle = 'rgba(191, 233, 255, .55)'; c.strokeStyle = '#fff'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(44, -10); c.lineTo(58, -40); c.lineTo(72, -40); c.lineTo(66, -10); c.closePath(); c.fill(); c.stroke();
      // גוף הסירה
      c.fillStyle = '#ff5a4e'; c.strokeStyle = '#c9372d'; c.lineWidth = 4; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-88, -14); c.lineTo(104, -14); c.quadraticCurveTo(92, 26, 62, 34); c.lineTo(-76, 34); c.quadraticCurveTo(-88, 14, -88, -14); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#fff'; c.fillRect(-84, 2, 180, 8);
      c.fillStyle = '#ffd23d'; c.beginPath(); c.arc(10, 18, 13, 0, TAU); c.fill();
      c.save(); c.translate(10, 18); starPath(c, 9); c.fillStyle = '#fff'; c.fill(); c.restore();
      c.strokeStyle = '#ff9f43'; c.lineWidth = 6; c.beginPath(); c.arc(-50, 12, 11, 0, TAU); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 6; c.setLineDash([6, 8]); c.beginPath(); c.arc(-50, 12, 11, 0, TAU); c.stroke(); c.setLineDash([]);
      c.restore();
    }
    s.draw = (c) => {
      const { W, H } = s;
      let g = c.createLinearGradient(0, 0, 0, 300);
      g.addColorStop(0, '#6cc6ff'); g.addColorStop(1, '#dff4ff'); c.fillStyle = g; c.fillRect(0, 0, W, 300);
      c.fillStyle = '#ffd23d'; c.beginPath(); c.arc(W - 90, 80, 44, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,210,61,.25)'; c.beginPath(); c.arc(W - 90, 80, 66, 0, TAU); c.fill();
      for (let i = 0; i < 4; i++) cloud(c, ((i * 330 - s.dist * 0.08) % (W + 300) + W + 300) % (W + 300) - 150, 60 + (i % 2) * 60, 0.7 + (i % 3) * 0.2);
      // איים רחוקים ומגדלור
      const far = ((-s.dist * 0.2) % 1400 + 1400) % 1400;
      for (const base of [far - 1400, far]) {
        c.fillStyle = '#7cc56b';
        c.beginPath(); c.ellipse(base + 300, 300, 180, 46, 0, Math.PI, TAU); c.fill();
        c.beginPath(); c.ellipse(base + 1000, 300, 240, 60, 0, Math.PI, TAU); c.fill();
        c.fillStyle = '#fff'; c.fillRect(base + 990, 196, 22, 70); c.fillStyle = '#ff5a4e'; c.fillRect(base + 990, 214, 22, 10); c.fillRect(base + 990, 240, 22, 10);
        c.fillStyle = '#ffd23d'; c.fillRect(base + 986, 182, 30, 16);
      }
      g = c.createLinearGradient(0, 280, 0, H);
      g.addColorStop(0, '#3cc0ee'); g.addColorStop(1, '#0d6fb3'); c.fillStyle = g; c.fillRect(0, 290, W, H - 290);
      waves(c, 300, 5, 160, 0.3, '#5fd0f5', 0.8);
      if (s.dolphin) {
        const d = s.dolphin, k = d.t / 1.6;
        c.save(); c.translate(d.x, 330 - Math.sin(k * Math.PI) * 70); c.rotate((k - 0.5) * 2.2);
        c.fillStyle = '#5a8fc4'; c.beginPath(); c.ellipse(0, 0, 34, 13, 0, 0, TAU); c.fill();
        c.beginPath(); c.moveTo(-4, -10); c.lineTo(4, -26); c.lineTo(10, -10); c.fill();
        c.beginPath(); c.moveTo(-30, 0); c.lineTo(-46, -10); c.lineTo(-44, 10); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(22, -3, 3, 0, TAU); c.fill();
        c.restore();
      }
      waves(c, 340, 7, 220, 0.6, '#2aaee3', 0.7);
      if (s.island) {
        c.fillStyle = '#7d8ea3'; c.beginPath(); c.ellipse(s.island.x, s.island.y, 90, 34, 0, Math.PI, TAU); c.fill();
        c.fillStyle = '#a9b8c9'; c.beginPath(); c.ellipse(s.island.x - 30, s.island.y - 18, 22, 8, -0.3, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(s.island.x, s.island.y + 4, 100, 10, 0, 0, TAU); c.fill();
      }
      const all = s.items.slice().sort((a, b) => a.y - b.y);
      const drawn = new Set();
      const front = (maxY) => { for (const it of all) if (!drawn.has(it) && it.y <= maxY) { drawn.add(it); it.type === 'star' ? drawStar(c, it.x, it.y + Math.sin(s.t * 4 + it.x / 50) * 4, it.r, Math.sin(it.rot) * 0.3) : rock(c, it); } };
      front(s.boat.y);
      if (s.turtle && s.phase !== 'saved') turtle(c, s.turtle.x, s.turtle.y, false);
      boat(c);
      if (s.turtle && s.phase === 'saved') turtle(c, s.turtle.x, s.turtle.y, true);
      front(9999);
      waves(c, 560, 8, 260, 1, '#0d6fb3', 0.45);
      P.draw(c);
      if (s.phase === 'wait' && s.turtle) {
        const pulse = 1 + Math.sin(s.t * 6) * 0.12;
        c.strokeStyle = '#ffd23d'; c.lineWidth = 6; c.beginPath(); c.arc(s.turtle.x, s.turtle.y, 62 * pulse, 0, TAU); c.stroke();
      }
    };
    return s;
  };

  // ===================================================================
  // טיסת הצלה: טסים עם המסוק, תופסים בלונים בצבע הנכון, ובסוף מצילים חתלתול מהעץ
  // ===================================================================
  const COLORS = [
    { c: '#ff5a4e', n: 'אדומים' }, { c: '#ffd23d', n: 'צהובים' }, { c: '#3d8bff', n: 'כחולים' }, { c: '#ff8fb1', n: 'ורודים' }, { c: '#5fd35a', n: 'ירוקים' },
  ];
  M.heliGame = function (hud) {
    const GOAL = 8;
    const P = Particles();
    const imgs = crew(), pup = pupImg();
    const s = {
      W: 800, H: 600, t: 0, phase: 'fly', caught: 0, stars: 0,
      heli: { x: 220, y: 240, tx: 220, ty: 240, vx: 0 },
      balloons: [], spawnT: 0.4, target: 0, scroll: 0, tree: null, cat: null,
    };
    function pickTarget(first) {
      let n; do { n = Math.floor(Math.random() * COLORS.length); } while (!first && n === s.target);
      s.target = n; hud.target(COLORS[n].c);
      M.say(first ? M.t(`תפסי בלונים ${COLORS[n].n}!`, `תפסו בלונים ${COLORS[n].n}!`) : `עכשיו בלונים ${COLORS[n].n}!`);
    }
    s.start = () => pickTarget(true);
    s.resize = () => {};
    const aim = (x, y) => { if (s.phase === 'saved') return; s.heli.tx = clamp(x, 70, s.W - 70); s.heli.ty = clamp(y, 80, s.H - 170); };
    s.down = aim; s.move = aim;
    s.key = (e) => {
      const d = { ArrowUp: [0, -60], ArrowDown: [0, 60], ArrowLeft: [-60, 0], ArrowRight: [60, 0] }[e.key];
      if (d) aim(s.heli.tx + d[0], s.heli.ty + d[1]);
    };
    s.update = (dt) => {
      s.t += dt; s.scroll += dt * 50;
      const h = s.heli;
      const px = h.x;
      h.x += (h.tx - h.x) * Math.min(1, dt * 3.2); h.y += (h.ty - h.y) * Math.min(1, dt * 3.2);
      h.vx = (h.x - px) / Math.max(dt, 0.001);
      if (s.phase === 'fly') {
        s.spawnT -= dt;
        if (s.spawnT <= 0) {
          s.spawnT = rand(0.55, 0.9);
          const isT = Math.random() < 0.45;
          let ci = s.target;
          if (!isT) do { ci = Math.floor(Math.random() * COLORS.length); } while (ci === s.target);
          s.balloons.push({ x: rand(60, s.W - 60), y: s.H + 50, v: rand(70, 115), ph: rand(0, TAU), ci });
        }
      }
      for (let i = s.balloons.length - 1; i >= 0; i--) {
        const b = s.balloons[i];
        b.y -= b.v * dt; b.x += Math.sin(s.t * 1.6 + b.ph) * 18 * dt;
        if (b.y < -80) { s.balloons.splice(i, 1); continue; }
        if (s.phase === 'fly' && Math.hypot(b.x - h.x, b.y - h.y) < 62) {
          s.balloons.splice(i, 1);
          if (b.ci === s.target) {
            s.caught++; s.stars++; hud.stars(s.stars); hud.progress(s.caught / GOAL); M.sfx.pop(); M.sfx.star();
            P.burst(b.x, b.y, 18, [COLORS[b.ci].c, '#fff', '#ffd23d'], 260, 6, 250);
            if (s.caught >= GOAL) {
              s.phase = 'cat';
              s.tree = { x: s.W + 140 }; s.cat = { x: 0, y: 0 };
              M.say(M.t('חתלתול תקוע על העץ! טוסי אליו', 'חתלתול תקוע על העץ! טוסו אליו'));
              hud.hint(M.t('טוסי אל החתלתול!', 'טוסו אל החתלתול!'));
            } else if (s.caught % 3 === 0) pickTarget(false);
          } else {
            M.sfx.soft();
            P.burst(b.x, b.y, 8, [COLORS[b.ci].c], 140, 5, 250);
          }
        }
      }
      if (s.tree) {
        const stop = s.W - 120;
        if (s.tree.x > stop) s.tree.x = Math.max(stop, s.tree.x - 220 * dt);
        if (s.phase === 'cat') { s.cat.x = s.tree.x - 40; s.cat.y = 238 + Math.sin(s.t * 3) * 2; }
        if (s.phase === 'cat' && s.tree.x === stop && Math.hypot(s.cat.x - h.x, s.cat.y - (h.y + 90)) < 110) {
          s.phase = 'saved'; s.savedT = 0; hud.hint(null); M.sfx.magic();
          s.catFrom = { x: s.cat.x, y: s.cat.y };
          M.say(M.t('הצלת את החתלתול! איזו טייסת!', 'הצלתן את החתלתול! איזה צוות!'));
        }
      }
      if (s.phase === 'saved') {
        s.savedT += dt;
        const k = Math.min(1, s.savedT / 1.2);
        s.cat.x = s.catFrom.x + (h.x + 10 - s.catFrom.x) * k; s.cat.y = s.catFrom.y + (h.y + 70 - s.catFrom.y) * k;
        if (k === 1 && !s.burst) { s.burst = true; P.burst(h.x, h.y + 40, 40, ['#ffd23d', '#ff5a4e', '#3dc1d3', '#fff', '#c77dff'], 320, 7); M.sfx.fanfare(); }
        if (s.savedT > 2.8 && !s.done) { s.done = true; hud.win({ stars: s.stars }); }
      }
      P.update(dt);
    };
    function balloon(c, b) {
      const col = COLORS[b.ci].c;
      c.save(); c.translate(b.x, b.y);
      c.strokeStyle = '#5a6f86'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 30); c.quadraticCurveTo(-8, 46, 2, 60); c.quadraticCurveTo(8, 72, 0, 84); c.stroke();
      c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 25, 30, 0, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(-5, 28); c.lineTo(5, 28); c.lineTo(0, 35); c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-9, -11, 6, 11, 0.4, 0, TAU); c.fill();
      c.restore();
    }
    function heli(c) {
      const h = s.heli;
      const tilt = clamp(h.vx / 900, -0.25, 0.25), bob = Math.sin(s.t * 3) * 4;
      c.save(); c.translate(h.x, h.y + bob); c.rotate(tilt);
      if (s.phase === 'saved' || (s.phase === 'cat' && s.tree && s.tree.x === s.W - 120)) { // סולם
        c.strokeStyle = '#ffd23d'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(0, 50); c.lineTo(0, 110); c.moveTo(20, 50); c.lineTo(20, 110); c.stroke();
        for (let y = 60; y <= 110; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(20, y); c.stroke(); }
      }
      // זנב
      c.fillStyle = '#ff5a4e'; c.strokeStyle = '#c9372d'; c.lineWidth = 4; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-50, -14); c.lineTo(-140, -26); c.lineTo(-142, -12); c.lineTo(-50, 10); c.closePath(); c.fill(); c.stroke();
      c.save(); c.translate(-142, -20); c.rotate(s.t * 30); c.fillStyle = 'rgba(18,56,94,.55)'; c.fillRect(-3, -22, 6, 44); c.restore();
      // מגלשיים
      c.strokeStyle = '#12385e'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-50, 58); c.lineTo(56, 58); c.moveTo(-30, 44); c.lineTo(-34, 58); c.moveTo(30, 44); c.lineTo(34, 58); c.stroke();
      // גוף
      c.fillStyle = '#ff5a4e'; c.strokeStyle = '#c9372d'; c.lineWidth = 4;
      c.beginPath(); c.ellipse(0, 0, 70, 48, 0, 0, TAU); c.fill(); c.stroke();
      // חלון גדול עם הצוות
      c.save(); c.beginPath(); c.ellipse(16, -6, 50, 38, 0, 0, TAU); c.clip();
      c.fillStyle = '#bfe9ff'; c.fillRect(-40, -50, 110, 90);
      if (imgs.length === 1) drawImg(c, imgs[0], -20, -46, 74);
      else { drawImg(c, imgs[0], -36, -40, 62); drawImg(c, imgs[1], 14, -42, 62); }
      drawImg(c, pup, 40, 0, 34);
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(40, -26, 14, 8, -0.4, 0, TAU); c.fill();
      c.restore();
      c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.ellipse(16, -6, 50, 38, 0, 0, TAU); c.stroke();
      c.fillStyle = '#fff'; c.fillRect(-64, 22, 60, 8);
      c.save(); c.translate(-40, 0); starPath(c, 11); c.fillStyle = '#ffd23d'; c.fill(); c.restore();
      // רוטור
      c.fillStyle = '#12385e'; c.fillRect(-6, -60, 12, 14);
      const sp = Math.cos(s.t * 40);
      c.fillStyle = 'rgba(18,56,94,.75)'; rr(c, -96 * Math.abs(sp) - 6, -66, 192 * Math.abs(sp) + 12, 8, 4); c.fill();
      c.fillStyle = 'rgba(18,56,94,.15)'; c.beginPath(); c.ellipse(0, -62, 100, 8, 0, 0, TAU); c.fill();
      c.restore();
    }
    function tree(c, x) {
      c.fillStyle = '#a8743f'; rr(c, x - 22, 240, 44, s.H - 240, 10); c.fill();
      c.strokeStyle = '#a8743f'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 290); c.lineTo(x - 70, 250); c.stroke();
      c.fillStyle = '#4fb35a';
      for (const [dx, dy, r] of [[0, 160, 80], [-60, 200, 60], [60, 200, 64], [0, 230, 60], [40, 120, 50]]) { c.beginPath(); c.arc(x + dx, dy, r, 0, TAU); c.fill(); }
      c.fillStyle = '#ff5a4e'; for (const [dx, dy] of [[-30, 150], [30, 190], [10, 120], [-60, 210]]) { c.beginPath(); c.arc(x + dx, dy, 7, 0, TAU); c.fill(); }
    }
    function cat(c, x, y) {
      c.save(); c.translate(x, y);
      c.fillStyle = '#ff9f43';
      c.strokeStyle = '#ff9f43'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, 10); c.quadraticCurveTo(-34, 0, -28, -18); c.stroke();
      c.beginPath(); c.ellipse(0, 12, 18, 14, 0, 0, TAU); c.fill();
      c.beginPath(); c.arc(4, -10, 16, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(-9, -18); c.lineTo(-6, -34); c.lineTo(3, -24); c.moveTo(7, -24); c.lineTo(16, -34); c.lineTo(18, -16); c.fill();
      c.fillStyle = '#12385e'; c.beginPath(); c.arc(-2, -12, 2.6, 0, TAU); c.arc(10, -12, 2.6, 0, TAU); c.fill();
      c.fillStyle = '#ff7b8a'; c.beginPath(); c.arc(4, -6, 2.4, 0, TAU); c.fill();
      c.strokeStyle = '#12385e'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-6, -6); c.lineTo(-16, -8); c.moveTo(14, -6); c.lineTo(24, -8); c.stroke();
      c.restore();
    }
    s.draw = (c) => {
      const { W, H } = s;
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#5ab9ff'); g.addColorStop(0.7, '#cdeeff'); g.addColorStop(1, '#fff3d6'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#ffd23d'; c.beginPath(); c.arc(90, 80, 42, 0, TAU); c.fill();
      for (let i = 0; i < 5; i++) cloud(c, ((i * 280 - s.scroll * 0.6) % (W + 300) + W + 300) % (W + 300) - 150, 70 + (i % 3) * 70, 0.6 + (i % 2) * 0.3);
      // עיר מתחת
      const off = ((-s.scroll) % 600 + 600) % 600;
      c.fillStyle = '#7cc56b'; c.fillRect(0, H - 70, W, 70);
      const hc = ['#ffcf6b', '#fff', '#ff9fb4', '#bde5ff', '#ffe2a8'], rc = ['#ff5a4e', '#3dc1d3', '#c77dff', '#ff9f43', '#ff5a4e'];
      for (let base = off - 600; base < W + 600; base += 600) for (let i = 0; i < 5; i++) {
        const x = base + i * 120, w = 70 + (i % 2) * 14, hgt = 60 + (i % 3) * 22;
        c.fillStyle = hc[i]; c.fillRect(x, H - 70 - hgt, w, hgt);
        c.fillStyle = rc[i]; c.beginPath(); c.moveTo(x - 8, H - 70 - hgt); c.lineTo(x + w / 2, H - 110 - hgt); c.lineTo(x + w + 8, H - 70 - hgt); c.fill();
        c.fillStyle = '#8fd6ff'; c.fillRect(x + 12, H - 60 - hgt, 16, 14); c.fillRect(x + w - 28, H - 60 - hgt, 16, 14);
      }
      for (const b of s.balloons) balloon(c, b);
      if (s.tree) tree(c, s.tree.x);
      if (s.cat && s.phase !== 'saved') cat(c, s.cat.x, s.cat.y);
      heli(c);
      if (s.cat && s.phase === 'saved') cat(c, s.cat.x, s.cat.y);
      if (s.phase === 'cat' && s.tree) {
        const pulse = 1 + Math.sin(s.t * 6) * 0.12;
        c.strokeStyle = '#ffd23d'; c.lineWidth = 6; c.beginPath(); c.arc(s.cat.x, s.cat.y, 50 * pulse, 0, TAU); c.stroke();
      }
      P.draw(c);
    };
    return s;
  };

  // קונפטי למסך הניצחון
  M.confetti = function (host, secs = 4) {
    const cv = document.createElement('canvas'); cv.className = 'confetti'; host.appendChild(cv);
    const c = cv.getContext('2d'); const dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = host.getBoundingClientRect(); cv.width = r.width * dpr; cv.height = r.height * dpr; c.scale(dpr, dpr);
    const cols = ['#ffd23d', '#ff5a4e', '#3dc1d3', '#c77dff', '#5fd35a', '#ff8fb1'];
    const ps = Array.from({ length: 140 }, () => ({ x: rand(0, r.width), y: rand(-r.height, 0), vy: rand(120, 260), vx: rand(-40, 40), a: rand(0, TAU), va: rand(-6, 6), w: rand(8, 14), c: cols[Math.floor(rand(0, cols.length))] }));
    let last = performance.now(), t = 0;
    (function f(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      c.clearRect(0, 0, r.width, r.height);
      for (const p of ps) {
        p.y += p.vy * dt; p.x += p.vx * dt + Math.sin(t * 3 + p.a) * 0.6; p.a += p.va * dt;
        if (p.y > r.height + 20 && t < secs - 1) { p.y = -20; p.x = rand(0, r.width); }
        c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); c.restore();
      }
      if (t < secs + 2 && cv.isConnected) requestAnimationFrame(f); else cv.remove();
    })(last);
  };
})();
