(() => {
  'use strict';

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

  const mount = document.querySelector('[data-course]');
  if (mount) {
    let n = 0;
    const frag = document.createDocumentFragment();
    groups.forEach((g, gi) => {
      const box = document.createElement('div');
      box.className = 'toc__group';
      box.innerHTML = `
        <h3 class="toc__name hand" id="g${gi}">${g.name}<svg class="ink-u" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><use href="#u1" class="draw"/></svg></h3>
        <ol class="toc__list" aria-labelledby="g${gi}"></ol>`;
      const list = box.querySelector('ol');
      g.lessons.forEach(([title, len], li) => {
        n += 1;
        const id = String(n).padStart(2, '0');
        const row = document.createElement('li');
        row.className = 'toc__row';
        row.style.setProperty('--tilt', `${(n * 37 % 7) - 3}deg`);
        row.innerHTML = `
          <span class="toc__snap"><img src="assets/img/l${id}.webp" alt="" width="640" height="640" loading="lazy" decoding="async"></span>
          <span class="toc__title">${title}</span>
          <span class="toc__dots" aria-hidden="true"></span>
          <span class="toc__len hand"><span class="sr">אורך השיעור: </span>${len}</span>`;
        list.appendChild(row);
      });
      frag.appendChild(box);
    });
    mount.appendChild(frag);
  }

  /* ---------- Ink: strokes draw as each section arrives ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = document.querySelectorAll('[data-reveal], [data-fixes], .toc__group');
  if ('IntersectionObserver' in window && !reduce) {
    document.documentElement.classList.add('ink');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -18% 0px' });
    targets.forEach((t) => io.observe(t));
  }

  /* ---------- Mobile register sticker: only once the hero buttons are gone ---------- */
  const mcta = document.querySelector('.mobile-cta');
  const heroActs = document.querySelector('.hero__actions');
  if (mcta && heroActs && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      mcta.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(heroActs);
  } else if (mcta) { mcta.classList.add('show'); }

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
