(() => {
  'use strict';

  /* ---------- Course data (copy and lengths from the current site) ---------- */
  const groups = [
    { name: 'מבואות', soup: 'beet', lessons: [
      ['מבוא לבשר', '3:50'],
      ['מבוא לבצק', '2:40'],
      ['מבוא לשומן', '3:50'],
    ]},
    { name: 'קובה לשישי ויום חול', soup: 'pumpkin', lessons: [
      ['איך לגלגל כדורי קובה מושלמים עם חאשויא', '10:15'],
      ['קובה סלק אדום', '3:55'],
      ['קובה כתום', '4:30'],
      ['קובה במיה', '5:10'],
      ['קובה נענע ושום', '4:10'],
      ['קובה דלעת', '3:50'],
      ['קובה חמוסטה - איך לגלגל קובה עם סיסקה של הדאוכים', '21:30'],
      ['קובה שום -איך לגלגל קובה עם סיסקה ושום של הזאכוים', '14:30'],
    ]},
    { name: 'קובה מטוגנים', soup: 'mint', lessons: [
      ['קובה נבולסיה', '5:50'],
      ['קובה אורז מטוגן', '7:15'],
      ['קובה פטטה מטוגן', '8:30'],
      ['קובה תקליט', '8:10'],
    ]},
    { name: 'קובה של חמין', soup: 'broth', lessons: [
      ['קובה חיטה', '19:00'],
      ['קובה אורז אדום', '10:00'],
      ['קובה תנורי', '15:20'],
      ['קובה במיה חמין', '10:40'],
    ]},
    { name: 'קובה מיוחדים', soup: 'beet', lessons: [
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

  const mount = document.querySelector('[data-course]');
  if (mount) {
    let n = 0;
    const frag = document.createDocumentFragment();
    groups.forEach((g, gi) => {
      const secs = g.lessons.reduce((s, [, t]) => {
        const [m, x] = t.split(':').map(Number);
        return s + m * 60 + x;
      }, 0);
      const mins = Math.round(secs / 60);

      const box = document.createElement('article');
      box.className = `bowl bowl--${g.soup}`;
      box.setAttribute('aria-labelledby', `g${gi}`);
      box.innerHTML = `
        <header class="bowl__head">
          <h3 class="bowl__name" id="g${gi}">${g.name}</h3>
          <p class="bowl__meta">${g.lessons.length} שיעורים · ${mins} דקות</p>
        </header>
        <ul class="bowl__list"></ul>`;
      const list = box.querySelector('ul');
      g.lessons.forEach(([title, len]) => {
        n += 1;
        const id = String(n).padStart(2, '0');
        const li = document.createElement('li');
        li.className = 'lesson';
        li.innerHTML = `
          <span class="lesson__disc"><img src="assets/img/l${id}.webp" alt="" width="640" height="640" loading="lazy" decoding="async"></span>
          <span class="lesson__title">${title}</span>
          <span class="lesson__len"><span class="sr">אורך השיעור:</span> ${len} דקות</span>`;
        list.appendChild(li);
      });
      frag.appendChild(box);
    });
    mount.appendChild(frag);
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- The pour: each soup fills as it arrives ---------- */
  const soups = document.querySelectorAll('.soup[style*="--prev"]');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-poured');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });
    soups.forEach((s) => {
      // anything already above the fold on load is poured at once
      if (s.getBoundingClientRect().top < innerHeight * 0.88) s.classList.add('is-poured');
      else { s.classList.add('is-waiting'); io.observe(s); }
    });
  }

  /* ---------- Follower counters ---------- */
  const counts = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const to = +el.dataset.count;
        const t0 = performance.now();
        const dur = 1400;
        const step = (t) => {
          const p = Math.min(1, (t - t0) / dur);
          const eased = 1 - Math.pow(2, -10 * p);
          el.textContent = Math.round(to * (p === 1 ? 1 : eased));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        co.unobserve(el);
      });
    }, { threshold: 0.6 });
    counts.forEach((c) => co.observe(c));
  }

  /* ---------- Bar state ---------- */
  const bar = document.querySelector('.bar');
  const onScroll = () => bar.classList.toggle('is-scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Teaser player ---------- */
  const dlg = document.querySelector('[data-player]');
  const frame = document.querySelector('[data-player-frame]');
  document.querySelectorAll('[data-teaser]').forEach((b) => {
    b.addEventListener('click', () => {
      frame.innerHTML = '<iframe src="https://player.vimeo.com/video/1000718231?autoplay=1&title=0&byline=0&portrait=0" title="טיזר בית הספר לקובה" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';
      dlg.showModal();
    });
  });
  dlg.addEventListener('close', () => { frame.innerHTML = ''; });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
})();
