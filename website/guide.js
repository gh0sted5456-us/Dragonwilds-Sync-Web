// Each topic, image and reference remains reachable without JavaScript.
(() => {
  const lightbox = document.querySelector('.lightbox');
  if (lightbox?.showModal) {
    const large = lightbox.querySelector('img');
    for (const link of document.querySelectorAll('.enlarge')) {
      link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        large.src = link.href;
        large.alt = link.querySelector('img').alt;
        lightbox.classList.remove('native');
        lightbox.showModal();
        lightbox.scrollTo(0, 0);
      });
    }
    large.addEventListener('click', () => lightbox.classList.toggle('native'));
    lightbox.addEventListener('click', e => {
      if (e.target === lightbox) lightbox.close();
    });
  }

  const gallery = document.querySelector('.showcase');
  if (gallery) {
    const figures = [...gallery.querySelectorAll('figure')];
    let position = 0;
    function step(delta) {
      position = (position + delta + figures.length) % figures.length;
      figures.forEach((figure, i) => { figure.hidden = i !== position; });
      gallery.querySelector('#position').textContent = (position + 1) + ' / ' + figures.length;
    }
    gallery.querySelector('.gallery-tools').hidden = false;
    gallery.querySelectorAll('[data-step]').forEach(button => {
      button.addEventListener('click', () => step(Number(button.dataset.step)));
    });
    gallery.addEventListener('keydown', e => {
      if (['ArrowRight','ArrowLeft'].includes(e.key)) {
        const active = document.activeElement;
        step(e.key === 'ArrowLeft' ? -1 : 1);
        if (active.closest('figure')) figures[position].querySelector('a').focus();
      }
    });
  }

  const search = document.querySelector('.finder input');
  if (!search) return;
  const topics = [...document.querySelectorAll('.topics a')];
  const sections = [...document.querySelectorAll('.topics section')];
  const articles = [...document.querySelectorAll('.steps article')];
  const words = articles.map(el => el.textContent.toLowerCase());
  const counter = document.querySelector('#matches');
  const baseTitle = document.title;
  let current = 0;

  function show(focus) {
    const selected = topics.findIndex(link => link.hash === location.hash);
    if (selected >= 0 || !location.hash) current = Math.max(0, selected);
    articles.forEach((article, i) => {
      article.hidden = i !== current;
      if (i === current) topics[i].setAttribute('aria-current','location');
      else topics[i].removeAttribute('aria-current');
    });
    const sidebar = document.querySelector(window.matchMedia('(max-width: 820px)').matches ? '.topics' : '.manual aside');
    const box = sidebar.getBoundingClientRect();
    const active = topics[current].getBoundingClientRect();
    if (!topics[current].hidden && (active.bottom > box.bottom || active.top < box.top)) {
      sidebar.scrollTop += active.top - box.top - box.height / 2;
    }
    document.title = topics[current].textContent + ' · ' + baseTitle;
    if (location.hash === '#reference') {
      document.querySelector('#reference').scrollIntoView();
    } else if (focus && selected >= 0) {
      articles[current].focus({preventScroll:true});
      articles[current].scrollIntoView({block:'start'});
    } else if (focus && !location.hash) {
      window.scrollTo(0,0);
    }
  }
  function filter() {
    const query = search.value.toLowerCase().trim();
    const tokens = query.split(/\s+/);
    let matches = 0;
    topics.forEach((link,i) => {
      link.hidden = !tokens.every(token => words[i].includes(token));
      if (!link.hidden) matches++;
    });
    sections.forEach(s => { s.hidden = !s.querySelector('a:not([hidden])'); });
    counter.textContent = !query ? '' : matches ? matches + (matches === 1 ? ' guide' : ' guides') : 'No guide found. Try “WGS” or “loader”.';
  }
  search.addEventListener('input', filter);
  search.addEventListener('keydown', e => {
    if (e.key === 'Enter') topics.find(a => !a.hidden)?.click();
    if (e.key === 'Escape') { search.value = ''; filter(); }
  });
  topics.forEach(link => link.addEventListener('click', () => {
    if (link.hash === location.hash) show(true);
  }));
  window.addEventListener('hashchange', () => show(true));
  show(!!location.hash);
  filter();
})();