(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const progress = document.getElementById('progress');
  const counter = document.getElementById('counter');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const overview = document.getElementById('overview');
  const overviewGrid = document.getElementById('overviewGrid');
  const deck = document.getElementById('deck');
  let current = 0;

  // Scale the fixed 1600x900 canvas to the window.
  function fitDeck() {
    const topbar = document.fullscreenElement ? 0 : 48;
    const scale = Math.min(window.innerWidth / 1600, Math.max(320, window.innerHeight - topbar) / 900);
    document.documentElement.style.setProperty('--fit-scale', scale.toFixed(5));
  }
  fitDeck();
  window.addEventListener('resize', fitDeck);
  document.addEventListener('fullscreenchange', fitDeck);

  // Click-through steps inside a slide (data-steps="N"; elements carry data-hl="1..N").
  function applyStep(slide) {
    const step = Number(slide.dataset.step || 0);
    slide.querySelectorAll('[data-hl]').forEach(el => {
      const n = Number(el.dataset.hl);
      el.classList.toggle('hl-now', n === step);
      el.classList.toggle('hl-past', n < step);
    });
    placeArrows(slide);
  }
  // Stretch each .grow-arrow from one table header (data-from) to another (data-to).
  function placeArrows(slide) {
    slide.querySelectorAll('.grow-arrow[data-from]').forEach(a => {
      const t = a.parentElement.querySelector('table');
      const f = t.querySelector(a.dataset.from), to = t.querySelector(a.dataset.to);
      a.style.left = `${t.offsetLeft + f.offsetLeft}px`;
      a.style.width = `${to.offsetLeft + to.offsetWidth - f.offsetLeft}px`;
    });
  }
  function stepCount(slide) { return Number(slide.dataset.steps || 0); }
  function next() {
    const slide = slides[current];
    const step = Number(slide.dataset.step || 0);
    if (step < stepCount(slide)) { slide.dataset.step = step + 1; applyStep(slide); }
    else goTo(current + 1);
  }
  function prev() {
    const slide = slides[current];
    const step = Number(slide.dataset.step || 0);
    if (step > 0) { slide.dataset.step = step - 1; applyStep(slide); }
    else goTo(current - 1, true);
  }

  function goTo(index, fromBack = false) {
    current = Math.max(0, Math.min(slides.length - 1, index));
    const target = slides[current];
    if (stepCount(target)) { target.dataset.step = fromBack ? stepCount(target) : 0; applyStep(target); }
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === current);
      slide.classList.toggle('before', i < current);
      slide.setAttribute('aria-hidden', i === current ? 'false' : 'true');
    });
    placeArrows(target);
    history.replaceState(null, '', `#${slides[current].id}`);
    deck.scrollLeft = 0;
    deck.scrollTop = 0;
    progress.style.width = `${((current + 1) / slides.length) * 100}%`;
    counter.textContent = `${current + 1} / ${slides.length}`;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === slides.length - 1;
  }

  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => goTo(Number(b.dataset.go))));

  document.addEventListener('keydown', event => {
    if (overview.open && event.key !== 'Escape') return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); next(); }
    if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) { event.preventDefault(); prev(); }
    if (event.key.toLowerCase() === 'o') overview.showModal();
    if (event.key.toLowerCase() === 'f') toggleFullscreen();
  });

  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }
  document.getElementById('fullscreenBtn').addEventListener('click', toggleFullscreen);

  slides.forEach((slide, index) => {
    const button = document.createElement('button');
    const title = slide.querySelector('h1, h2')?.textContent.replace(/\s+/g, ' ').trim() || '';
    button.innerHTML = `<strong>${String(index + 1).padStart(2, '0')} · ${slide.dataset.title}</strong><span>${title}</span>`;
    button.addEventListener('click', () => { overview.close(); goTo(index); });
    overviewGrid.appendChild(button);
  });
  document.getElementById('overviewBtn')?.addEventListener('click', () => overview.showModal());
  document.getElementById('closeOverview').addEventListener('click', () => overview.close());
  overview.addEventListener('click', event => { if (event.target === overview) overview.close(); });

  const start = slides.findIndex(slide => `#${slide.id}` === location.hash);
  goTo(start >= 0 ? start : 0);
})();
