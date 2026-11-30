document.addEventListener('DOMContentLoaded', () => {

  /* ------------------------------------------------------------------
     Mobile menu toggle
  ------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      menuToggle.classList.toggle('is-open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        menuToggle.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------
     Program dropdown submenu (tap-to-open on mobile, hover on desktop)
  ------------------------------------------------------------------ */
  const navHasSub = document.querySelector('.nav-has-sub');
  if (navHasSub) {
    const trigger = navHasSub.querySelector(':scope > .nav-link');
    trigger?.addEventListener('click', (e) => {
      if (window.innerWidth <= 940) {
        e.preventDefault();
        navHasSub.classList.toggle('is-open');
      }
    });
  }

  /* ------------------------------------------------------------------
     Active nav link on scroll
  ------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll('.nav-link[data-nav]');
  const sections = Array.from(navLinks)
    .map(link => {
      const href = link.getAttribute('href');
      return href && href.startsWith('#') ? document.querySelector(href) : null;
    })
    .filter(Boolean);

  const setActiveLink = () => {
    if (!sections.length) return;
    let current = sections[0];
    const scrollPos = window.scrollY + 120;

    sections.forEach(section => {
      if (section.offsetTop <= scrollPos) current = section;
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      const target = href && href.startsWith('#') ? document.querySelector(href) : null;
      link.classList.toggle('active', target === current);
    });
  };

  window.addEventListener('scroll', setActiveLink, { passive: true });
  setActiveLink();

  /* ------------------------------------------------------------------
     Animated stat counters
  ------------------------------------------------------------------ */
  const statNums = document.querySelectorAll('.stat-num');

  const animateCount = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10) || 0;
    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const statObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  statNums.forEach(el => statObserver.observe(el));

  /* ------------------------------------------------------------------
     Scroll reveal for bay cards & timeline items
  ------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll('[data-reveal], .timeline-item');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealTargets.forEach(el => revealObserver.observe(el));

  /* ------------------------------------------------------------------
     Circuit trace draw-in (program section signature element)
  ------------------------------------------------------------------ */
  const bayTrace = document.querySelector('.bay-trace');
  if (bayTrace) {
    const traceObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          bayTrace.classList.add('is-drawn');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    traceObserver.observe(bayTrace);
  }

  /* ------------------------------------------------------------------
     Testimonial carousel
  ------------------------------------------------------------------ */
  const testiTrack = document.getElementById('testi-track');
  const testiDotsWrap = document.getElementById('testi-dots');
  const prevBtn = document.getElementById('testi-prev');
  const nextBtn = document.getElementById('testi-next');

  if (testiTrack && testiDotsWrap) {
    const cards = testiTrack.querySelectorAll('.testi-card');
    let activeIndex = 0;

    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'testi-dot' + (i === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', `Testimoni ${i + 1}`);
      dot.addEventListener('click', () => goToSlide(i));
      testiDotsWrap.appendChild(dot);
    });

    const dots = testiDotsWrap.querySelectorAll('.testi-dot');

    function goToSlide(index) {
      activeIndex = (index + cards.length) % cards.length;
      testiTrack.scrollTo({
        left: cards[activeIndex].offsetLeft,
        behavior: 'smooth'
      });
      dots.forEach((d, i) => d.classList.toggle('is-active', i === activeIndex));
    }

    prevBtn?.addEventListener('click', () => goToSlide(activeIndex - 1));
    nextBtn?.addEventListener('click', () => goToSlide(activeIndex + 1));

    let scrollTimeout;
    testiTrack.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const scrollLeft = testiTrack.scrollLeft;
        let closest = 0;
        let closestDist = Infinity;
        cards.forEach((card, i) => {
          const dist = Math.abs(card.offsetLeft - scrollLeft);
          if (dist < closestDist) { closestDist = dist; closest = i; }
        });
        activeIndex = closest;
        dots.forEach((d, i) => d.classList.toggle('is-active', i === activeIndex));
      }, 100);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------
     Contact form validation
  ------------------------------------------------------------------ */
  const form = document.getElementById('kontak-form');
  const formSuccess = document.getElementById('form-success');

  if (form) {
    const validators = {
      nama: (v) => v.trim().length >= 3 ? '' : 'Masukkan nama minimal 3 karakter.',
      whatsapp: (v) => /^[0-9+\s-]{9,15}$/.test(v.trim()) ? '' : 'Masukkan nomor WhatsApp yang valid.',
      'program-pilihan': (v) => v ? '' : 'Pilih salah satu program.'
    };

    const showError = (field, message) => {
      const row = form.querySelector(`[name="${field}"]`).closest('.form-row');
      const errorEl = form.querySelector(`[data-error-for="${field}"]`);
      row.classList.toggle('has-error', Boolean(message));
      if (errorEl) errorEl.textContent = message;
    };

    Object.keys(validators).forEach(field => {
      const input = form.querySelector(`[name="${field}"]`);
      input?.addEventListener('input', () => showError(field, validators[field](input.value)));
      input?.addEventListener('change', () => showError(field, validators[field](input.value)));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let hasError = false;

      Object.keys(validators).forEach(field => {
        const input = form.querySelector(`[name="${field}"]`);
        const message = validators[field](input.value);
        showError(field, message);
        if (message) hasError = true;
      });

      if (hasError) {
        formSuccess?.classList.remove('is-shown');
        return;
      }

      formSuccess?.classList.add('is-shown');
      form.reset();
    });
  }

  /* ------------------------------------------------------------------
     Back to top button
  ------------------------------------------------------------------ */
  const backToTop = document.getElementById('back-to-top');
  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

});
