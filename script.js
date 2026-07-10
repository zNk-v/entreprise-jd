/* ============================================================
   ENTREPRISE JD — script.js
   Vanilla JS, zéro dépendance.
   ============================================================ */

/* ============================================================
   CONFIGURATION
   ============================================================ */
const CONFIG = {
  /* Adresse qui reçoit les demandes de devis du formulaire.
     ⚠️ À confirmer avec JD — placeholder à remplacer. */
  EMAIL_DEVIS: 'contact@entreprise-jd.fr',
};

/* ============================================================
   1. Header : ombre au scroll + menu mobile
   ============================================================ */
(function initHeader() {
  const header = document.getElementById('header');
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');

  window.addEventListener('scroll', () => {
    header.classList.toggle('is-scrolled', window.scrollY > 10);
  }, { passive: true });

  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  });

  // Fermer le menu quand on clique un lien
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }));
})();

/* ============================================================
   2. Scroll-reveal (IntersectionObserver)
   ============================================================ */
(function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
  els.forEach(el => io.observe(el));
})();

/* ============================================================
   3. Compteurs count-up (bandeau de confiance)
   ============================================================ */
(function initCountUp() {
  const counters = document.querySelectorAll('.countup');
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
      el.textContent = (target * eased).toFixed(decimals).replace('.', ',');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); }
    });
  }, { threshold: 0.6 });
  counters.forEach(el => io.observe(el));
})();

/* ============================================================
   4. Carrousel d'avis : auto + flèches + points + swipe
   ============================================================ */
(function initCarousel() {
  const track = document.getElementById('carousel-track');
  if (!track) return;
  const slides = Array.from(track.children);
  const dotsWrap = document.getElementById('carousel-dots');
  const prev = document.getElementById('carousel-prev');
  const next = document.getElementById('carousel-next');
  const AUTO_MS = 6000;
  let index = 0;
  let timer = null;

  // Génération des points de navigation
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'carousel__dot' + (i === 0 ? ' is-active' : '');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', 'Avis ' + (i + 1) + ' sur ' + slides.length);
    dot.addEventListener('click', () => { goTo(i); restart(); });
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, j) => {
      s.classList.toggle('is-active', j === index);
      s.setAttribute('aria-hidden', String(j !== index));
    });
    dots.forEach((d, j) => d.classList.toggle('is-active', j === index));
  }

  function restart() {
    clearInterval(timer);
    timer = setInterval(() => goTo(index + 1), AUTO_MS);
  }

  prev.addEventListener('click', () => { goTo(index - 1); restart(); });
  next.addEventListener('click', () => { goTo(index + 1); restart(); });

  // Swipe tactile
  let startX = null;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) { goTo(index + (dx < 0 ? 1 : -1)); restart(); }
    startX = null;
  }, { passive: true });

  // Pause quand l'onglet n'est pas visible
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInterval(timer);
    else restart();
  });

  goTo(0);
  restart();
})();

/* ============================================================
   5. Slider avant / après (draggable + clavier)
   ============================================================ */
(function initBeforeAfter() {
  const frame = document.getElementById('ba-slider');
  if (!frame) return;
  const before = document.getElementById('ba-before');
  const handle = document.getElementById('ba-handle');
  const box = frame.querySelector('.ba__frame');
  let dragging = false;

  function setPos(pct) {
    const p = Math.max(4, Math.min(96, pct));
    before.style.width = p + '%';
    handle.style.left = p + '%';
    handle.setAttribute('aria-valuenow', Math.round(p));
  }

  function posFromEvent(e) {
    const rect = box.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    return (x / rect.width) * 100;
  }

  const start = (e) => { dragging = true; setPos(posFromEvent(e)); };
  const move = (e) => { if (dragging) { setPos(posFromEvent(e)); e.preventDefault(); } };
  const end = () => { dragging = false; };

  box.addEventListener('mousedown', start);
  window.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
  box.addEventListener('touchstart', start, { passive: true });
  window.addEventListener('touchmove', move, { passive: false });
  window.addEventListener('touchend', end);

  // Accessibilité clavier
  handle.addEventListener('keydown', (e) => {
    const cur = parseFloat(handle.getAttribute('aria-valuenow'));
    if (e.key === 'ArrowLeft') { setPos(cur - 4); e.preventDefault(); }
    if (e.key === 'ArrowRight') { setPos(cur + 4); e.preventDefault(); }
  });

  setPos(50);
})();

/* ============================================================
   6. Formulaire de devis → mailto: pré-rempli
   ============================================================ */
(function initForm() {
  const form = document.getElementById('devis-form');
  if (!form) return;
  const error = document.getElementById('form-error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      error.hidden = false;
      form.reportValidity();
      return;
    }
    error.hidden = true;

    const get = (name) => form.elements[name].value.trim();
    const sujet = 'Demande de devis — ' + get('type') + ' — ' + get('nom');
    const corps = [
      'Bonjour,',
      '',
      'Je souhaite un devis pour : ' + get('type'),
      '',
      get('message'),
      '',
      '---',
      'Nom : ' + get('nom'),
      'Téléphone : ' + get('telephone'),
      get('email') ? 'Email : ' + get('email') : '',
      '',
      '(Demande envoyée depuis le site Entreprise JD)',
    ].filter(l => l !== null).join('\n');

    window.location.href = 'mailto:' + CONFIG.EMAIL_DEVIS
      + '?subject=' + encodeURIComponent(sujet)
      + '&body=' + encodeURIComponent(corps);
  });
})();

/* ============================================================
   7. Bandeau cookies — Consent Mode v2 minimal
   Par défaut tout est "denied". Le choix est mémorisé.
   ============================================================ */
(function initCookies() {
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  const banner = document.getElementById('cookies');
  const stored = localStorage.getItem('jd-consent');

  if (stored === 'granted') {
    gtag('consent', 'update', { analytics_storage: 'granted' });
    return;
  }
  if (stored === 'denied') return;

  banner.hidden = false;

  document.getElementById('cookies-accept').addEventListener('click', () => {
    localStorage.setItem('jd-consent', 'granted');
    gtag('consent', 'update', { analytics_storage: 'granted' });
    banner.hidden = true;
  });
  document.getElementById('cookies-refuse').addEventListener('click', () => {
    localStorage.setItem('jd-consent', 'denied');
    banner.hidden = true;
  });
})();
