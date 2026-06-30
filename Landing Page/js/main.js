/**
 * Premier Schools Exhibition — main.js
 * Handles: Navbar, Hero Slider, Choose School Mobile Slider,
 *          Exhibition Slider, Forms, Scroll Animations
 */

/* ─── DOMContentLoaded ───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initHeroSlider();
  initChooseMobileSlider();
  initExhibitionSlider();
  initForms();
  initScrollAnimations();
});

/* ─── 1. Navbar ─────────────────────────────────────────────── */
function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger-btn');
  const nav       = document.getElementById('main-nav');
  const links     = nav ? nav.querySelectorAll('.navbar__link') : [];

  // Sticky scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('is-scrolled', window.scrollY > 40);
  }, { passive: true });

  // Mobile hamburger toggle
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
      const open = hamburger.getAttribute('aria-expanded') === 'true';
      hamburger.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });

    // Close on link click
    links.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target)) {
        hamburger.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
      }
    });
  }
}

/* ─── 2. Hero Slider ────────────────────────────────────────── */
function initHeroSlider() {
  const slidesContainer = document.getElementById('hero-slides');
  if (!slidesContainer) return;

  const slides   = Array.from(slidesContainer.querySelectorAll('.hero__slide'));
  const dots     = Array.from(document.querySelectorAll('.hero__dot'));
  const prevBtn  = document.getElementById('hero-prev');
  const nextBtn  = document.getElementById('hero-next');
  const liveEl   = document.getElementById('hero-live');
  const heroEl   = document.getElementById('hero');

  let current   = 0;
  let timer     = null;
  const DELAY   = 5500;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const goTo = (index) => {
    // Clamp/wrap
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;

    slides[current].classList.remove('hero__slide--active');
    slides[current].setAttribute('aria-hidden', 'true');
    dots[current].classList.remove('hero__dot--active');
    dots[current].setAttribute('aria-selected', 'false');

    current = index;

    slides[current].classList.add('hero__slide--active');
    slides[current].removeAttribute('aria-hidden');
    dots[current].classList.add('hero__dot--active');
    dots[current].setAttribute('aria-selected', 'true');

    if (liveEl) {
      liveEl.textContent = `Slide ${current + 1} of ${slides.length}`;
    }
  };

  const next = () => goTo(current + 1);
  const prev = () => goTo(current - 1);

  const startTimer  = () => { if (!reduced) timer = setInterval(next, DELAY); };
  const stopTimer   = () => clearInterval(timer);
  const resetTimer  = () => { stopTimer(); startTimer(); };

  // Controls
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); resetTimer(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { next(); resetTimer(); });
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goTo(i); resetTimer(); });
  });

  // Pause on hover / focus
  if (heroEl) {
    heroEl.addEventListener('mouseenter', stopTimer);
    heroEl.addEventListener('mouseleave', startTimer);
    heroEl.addEventListener('focusin',    stopTimer);
    heroEl.addEventListener('focusout',   startTimer);
  }

  // Touch / swipe
  let touchStartX = 0;
  slidesContainer.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
    stopTimer();
  }, { passive: true });
  slidesContainer.addEventListener('touchend', e => {
    const dx = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 45) { dx > 0 ? next() : prev(); }
    startTimer();
  });

  // Keyboard
  slidesContainer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { prev(); resetTimer(); }
    if (e.key === 'ArrowRight') { next(); resetTimer(); }
  });

  // Init
  goTo(0);
  startTimer();
}

/* ─── 3. Choose School Mobile Slider ───────────────────────── */
function initChooseMobileSlider() {
  const track = document.getElementById('choose-track');
  const dots  = document.querySelectorAll('.choose__dot');
  if (!track) return;

  const updateDots = () => {
    if (window.innerWidth > 768) return;
    const cards    = track.querySelectorAll('.choose__card');
    const cardW    = cards[0]?.offsetWidth + 12; // gap
    if (!cardW) return;
    const idx = Math.round(track.scrollLeft / cardW);
    dots.forEach((d, i) => {
      d.classList.toggle('choose__dot--active', i === idx);
      d.setAttribute('aria-selected', String(i === idx));
    });
  };

  track.addEventListener('scroll', () => requestAnimationFrame(updateDots), { passive: true });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      const cards = track.querySelectorAll('.choose__card');
      const cardW = cards[0]?.offsetWidth + 12;
      if (cardW) track.scrollTo({ left: i * cardW, behavior: 'smooth' });
    });
  });

  window.addEventListener('resize', updateDots, { passive: true });
}

/* ─── 4. Exhibition Slider ──────────────────────────────────── */
function initExhibitionSlider() {
  const track   = document.getElementById('exhibition-track');
  const prevBtn = document.getElementById('exhibition-prev');
  const nextBtn = document.getElementById('exhibition-next');
  if (!track) return;

  let offset = 0;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const cardsPerView = () => {
    if (window.innerWidth <= 768)  return 1;
    if (window.innerWidth <= 1024) return 2;
    return 4;
  };

  const totalCards = () => track.querySelectorAll('.exhibition__card').length;

  const maxOffset = () => {
    const cpv = cardsPerView();
    const total = totalCards();
    return Math.max(0, total - cpv);
  };

  const updateSlider = () => {
    const cpv     = cardsPerView();
    const cards   = track.querySelectorAll('.exhibition__card');
    if (!cards.length) return;
    const cardW   = cards[0].offsetWidth + 16; // gap 1rem = 16px
    const moveBy  = offset * cardW;
    if (!reduced) {
      track.style.transform = `translateX(-${moveBy}px)`;
    }
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      offset = Math.max(0, offset - 1);
      updateSlider();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const max = maxOffset();
      offset = offset >= max ? 0 : offset + 1; // wrap around
      updateSlider();
    });
  }

  // Touch swipe for exhibition
  let touchX = 0;
  track.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = touchX - e.changedTouches[0].clientX;
    if (dx > 45)       { offset = Math.min(maxOffset(), offset + 1); updateSlider(); }
    else if (dx < -45) { offset = Math.max(0, offset - 1); updateSlider(); }
  });

  window.addEventListener('resize', () => {
    offset = 0;
    updateSlider();
  }, { passive: true });
}

/* ─── 5. Forms ──────────────────────────────────────────────── */
function initForms() {
  const toast = document.getElementById('success-toast');

  const showToast = () => {
    if (!toast) return;
    toast.classList.add('toast--visible');
    setTimeout(() => toast.classList.remove('toast--visible'), 4500);
  };

  document.querySelectorAll('form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;

      form.querySelectorAll('[required]').forEach(input => {
        if (!input.value.trim()) {
          valid = false;
          input.style.borderColor = '#E53E3E';
          input.setAttribute('aria-invalid', 'true');
          setTimeout(() => {
            input.style.borderColor = '';
            input.removeAttribute('aria-invalid');
          }, 2500);
        }
      });

      if (valid) {
        showToast();
        form.reset();
      }
    });
  });
}

/* ─── 6. Scroll Animations ──────────────────────────────────── */
function initScrollAnimations() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return; // CSS handles the override already

  const targets = document.querySelectorAll(
    '.stats__item, .choose__card, .exhibition__card'
  );

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Stagger children of same parent
        const siblings = Array.from(
          entry.target.parentElement.querySelectorAll(
            '.stats__item, .choose__card, .exhibition__card'
          )
        );
        const idx = siblings.indexOf(entry.target);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, idx * 80);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(el => io.observe(el));
}
