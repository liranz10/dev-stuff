(() => {
  /* ---------- Course data (copy and lengths from the current site) ---------- */
  const groups = [
    { name: 'מבואות', lessons: [
      ['מבוא לבשר', '3:50'],
      ['מבוא לבצק', '2:40'],
      ['מבוא לשומן', '3:50'],
    ]},
    { name: 'קובה לשישי ויום חול', lessons: [
      ['איך לגלגל כדורי קובה מושלמים עם חאשויא', '10:15'],
      ['קובה סלק אדום', '3:55'],
      ['קובה כתום', '4:30'],
      ['קובה במיה', '5:10'],
      ['קובה נענע ושום', '4:10'],
      ['קובה דלעת', '3:50'],
      ['קובה חמוסטה - איך לגלגל קובה עם סיסקה של הדאוכים', '21:30'],
      ['קובה שום -איך לגלגל קובה עם סיסקה ושום של הזאכוים', '14:30'],
    ]},
    { name: 'קובה מטוגנים', lessons: [
      ['קובה נבולסיה', '5:50'],
      ['קובה אורז מטוגן', '7:15'],
      ['קובה פטטה מטוגן', '8:30'],
      ['קובה תקליט', '8:10'],
    ]},
    { name: 'קובה של חמין', lessons: [
      ['קובה חיטה', '19:00'],
      ['קובה אורז אדום', '10:00'],
      ['קובה תנורי', '15:20'],
      ['קובה במיה חמין', '10:40'],
    ]},
    { name: 'קובה מיוחדים', lessons: [
      ['קובה חמו', '13:50'],
      ['קובה של יום כיפור', '9:40'],
      ['קובה לפסח', '5:10'],
      ['קובה עיראקי (בשר חי)', '18:20'],
      ['קובה שיפטה', '5:00'],
      ['קובה גילול (חלבי)', '9:45'],
      ['קובה פיטריות צמחוני', '15:25'],
      ['קובה טבעוני', '10:30'],
    ]},
  ];

  // lessons that the 3D kubbeh can show
  const spin = { 'קובה סלק אדום': 'selek', 'קובה נבולסיה': 'nablusia' };
  const spinPrefix = [['קובה חמוסטה', 'hamusta']];
  const kindOf = (t) => spin[t] || (spinPrefix.find(([p]) => t.startsWith(p)) || [])[1];
  const mins = (ls) => Math.round(ls.reduce((a, [, l]) => { const [m, s] = l.split(':').map(Number); return a + m + s / 60; }, 0));

  const mount = document.querySelector('[data-course]');
  if (mount) {
    let n = 0;
    const frag = document.createDocumentFragment();
    groups.forEach((g) => {
      const box = document.createElement('article');
      box.className = 'group weave';
      box.innerHTML = `<header class="group__head"><h3>${g.name}</h3><span>${g.lessons.length} שיעורים · ${mins(g.lessons)} דקות</span></header><ol></ol>`;
      const ol = box.querySelector('ol');
      g.lessons.forEach(([title, len]) => {
        n += 1;
        const id = String(n).padStart(2, '0');
        const kind = kindOf(title);
        const li = document.createElement('li');
        li.className = 'lesson';
        li.innerHTML = `
          <span class="lesson__n">${n}</span>
          <span class="lesson__img"><img src="assets/img/l${id}.webp" alt="" width="640" height="640" loading="lazy" decoding="async"></span>
          <span class="lesson__t">${title}${kind ? `<button type="button" class="lesson__spin" data-show-kind="${kind}">לסובב בתלת־ממד</button>` : ''}</span>
          <span class="lesson__len"><span class="sr">אורך השיעור: </span>${len}</span>`;
        ol.appendChild(li);
      });
      frag.appendChild(box);
    });
    mount.appendChild(frag);
  }

  // "rotate in 3D" from a lesson: jump to the hero and switch the kubbeh
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-show-kind]');
    if (!b) return;
    const k = document.querySelector(`button.kind[data-kind="${b.dataset.showKind}"]`);
    document.getElementById('top').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (k) setTimeout(() => k.click(), 350);
  });

  /* ---------- Weaving reveal ---------- */
  const woven = document.querySelectorAll('.weave');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    woven.forEach((el) => io.observe(el));
  } else woven.forEach((el) => el.classList.add('in'));

  /* ---------- Thread (scroll progress) + dock ---------- */
  const thread = document.querySelector('.thread span');
  const dock = document.querySelector('[data-dock]');
  const heroCta = document.querySelector('.hero .btn');
  const foot = document.querySelector('.foot');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const h = document.documentElement.scrollHeight - innerHeight;
    if (thread) thread.style.setProperty('--p', h > 0 ? (scrollY / h).toFixed(4) : 0);
    if (dock && heroCta) {
      const past = heroCta.getBoundingClientRect().bottom < 0;
      const atFoot = foot && foot.getBoundingClientRect().top < innerHeight - 40;
      dock.classList.toggle('is-on', past && !atFoot);
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Teaser player ---------- */
  const dlg = document.querySelector('[data-player]');
  const frame = document.querySelector('[data-player-frame]');
  const teaser = document.querySelector('[data-teaser]');
  if (dlg && frame && teaser) {
    teaser.addEventListener('click', () => {
      frame.innerHTML = '<iframe src="https://player.vimeo.com/video/1000718231?autoplay=1&title=0&byline=0&portrait=0" title="טיזר בית הספר לקובה" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';
      dlg.showModal();
    });
    dlg.addEventListener('close', () => { frame.innerHTML = ''; });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }
})();
