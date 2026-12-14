/* ==========================================================================
   APARTMAN LUX HARMONIJA Main Interactivity (Vanilla JS)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const drawerClose = document.getElementById('drawerClose');
  const navDrawer = document.getElementById('navDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerLinks = document.querySelectorAll('.drawer-link');
  const backToTop = document.getElementById('backToTop');
  const yearEl = document.getElementById('currentYear');

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ==================== ACTIVE NAV SCROLLSPY ==================== */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.desktop-nav .nav-link, .drawer-links .drawer-link');

  function updateActiveNav() {
    if (!sections.length) return;
    const scrollPos = window.scrollY + 140;
    let currentId = '';
    sections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
        currentId = sec.id;
      }
    });
    navLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      if (!href.startsWith('#')) return;
      const target = href.replace('#', '');
      link.classList.toggle('active', target === currentId);
    });
  }

  /* ==================== STICKY HEADER & BACK TO TOP ==================== */
  const handleScroll = () => {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', y > 40);
    }
    if (backToTop) {
      backToTop.classList.toggle('visible', y > 520);
    }
    updateActiveNav();
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ==================== MOBILE HAMBURGER NAVIGATION DRAWER ==================== */
  function openDrawer() {
    if (!navDrawer || !drawerBackdrop) return;
    navDrawer.classList.add('open');
    drawerBackdrop.classList.add('open');
    if (menuToggle) {
      menuToggle.classList.add('is-open');
      menuToggle.setAttribute('aria-expanded', 'true');
      menuToggle.setAttribute('aria-label', 'Zatvori meni');
    }
    navDrawer.setAttribute('aria-hidden', 'false');
    drawerBackdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }

  function closeDrawer() {
    if (!navDrawer || !drawerBackdrop) return;
    navDrawer.classList.remove('open');
    drawerBackdrop.classList.remove('open');
    if (menuToggle) {
      menuToggle.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Otvori meni');
    }
    navDrawer.setAttribute('aria-hidden', 'true');
    drawerBackdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  function toggleDrawer() {
    if (navDrawer && navDrawer.classList.contains('open')) {
      closeDrawer();
    } else {
      openDrawer();
    }
  }

  if (menuToggle) menuToggle.addEventListener('click', toggleDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);
  drawerLinks.forEach((link) => link.addEventListener('click', closeDrawer));

  // Swipe right on mobile drawer to close it smoothly
  if (navDrawer) {
    let drawerTouchX = 0;
    navDrawer.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 1) {
          drawerTouchX = e.touches[0].clientX;
        }
      },
      { passive: true }
    );
    navDrawer.addEventListener(
      'touchend',
      (e) => {
        if (e.changedTouches.length === 1) {
          const dx = e.changedTouches[0].clientX - drawerTouchX;
          if (dx > 60) {
            closeDrawer();
          }
        }
      },
      { passive: true }
    );
  }

  // Automatically close mobile drawer if window is resized to desktop width
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1120 && navDrawer && navDrawer.classList.contains('open')) {
      closeDrawer();
    }
  });

  /* ==================== SCROLL REVEAL (Progressive Enhancement) ==================== */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && revealItems.length) {
    document.documentElement.classList.add('js-reveal');

    // Immediately reveal anything already in or above the viewport
    const revealVisible = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      revealItems.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.96) {
          el.classList.add('in-view');
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px 40px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
    revealVisible();
    window.addEventListener('scroll', revealVisible, { passive: true });
  } else {
    revealItems.forEach((el) => el.classList.add('in-view'));
  }

  /* ==================== TESTIMONIALS CAROUSEL ==================== */
  const slides = document.querySelectorAll('.testimonial-slide');
  const dots = document.querySelectorAll('.slider-dot');
  const prevBtn = document.getElementById('prevTestimonial');
  const nextBtn = document.getElementById('nextTestimonial');
  const sliderWrap = document.getElementById('testimonialSlider');

  let currentSlide = 0;
  let slideTimer = null;

  function showSlide(index) {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === currentSlide);
    });
    dots.forEach((dot, i) => {
      const isActive = i === currentSlide;
      dot.classList.toggle('active', isActive);
      dot.setAttribute('aria-selected', String(isActive));
    });
  }

  function startAutoSlide() {
    stopAutoSlide();
    slideTimer = setInterval(() => showSlide(currentSlide + 1), 6500);
  }

  function stopAutoSlide() {
    if (slideTimer) {
      clearInterval(slideTimer);
      slideTimer = null;
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      showSlide(currentSlide - 1);
      startAutoSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      showSlide(currentSlide + 1);
      startAutoSlide();
    });
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.dataset.index);
      showSlide(idx);
      startAutoSlide();
    });
  });

  if (sliderWrap) {
    sliderWrap.addEventListener('mouseenter', stopAutoSlide);
    sliderWrap.addEventListener('mouseleave', startAutoSlide);

    // Touch swipe support for smartphones & tablets (iOS / Android)
    let touchStartX = 0;
    let touchStartY = 0;
    sliderWrap.addEventListener(
      'touchstart',
      (e) => {
        if (!e.touches.length) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        stopAutoSlide();
      },
      { passive: true }
    );
    sliderWrap.addEventListener(
      'touchend',
      (e) => {
        if (!e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          showSlide(dx < 0 ? currentSlide + 1 : currentSlide - 1);
        }
        startAutoSlide();
      },
      { passive: true }
    );

    startAutoSlide();
  }

  /* ==================== GALLERY FILTERING ==================== */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });

      galleryItems.forEach((item) => {
        const matches = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('hidden', !matches);
        if (matches) {
          item.classList.add('in-view');
        }
      });
    });
  });

  /* ==================== LIGHTBOX VIEWER ==================== */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaptionText = document.getElementById('lightboxCaptionText');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let lightboxThumbs = null;
  if (lightbox) {
    lightboxThumbs = document.createElement('div');
    lightboxThumbs.className = 'lightbox-thumbs';
    lightboxThumbs.setAttribute('aria-label', 'Brzi izbor fotografije');
    lightbox.appendChild(lightboxThumbs);
  }

  let activeLightboxItems = [];
  let lightboxIndex = 0;

  function buildThumbnails() {
    if (!lightboxThumbs) return;
    lightboxThumbs.innerHTML = '';
    activeLightboxItems.forEach((item, idx) => {
      const img = item.querySelector('img');
      if (!img) return;
      const thumbBtn = document.createElement('button');
      thumbBtn.type = 'button';
      thumbBtn.className = 'lightbox-thumb';
      thumbBtn.setAttribute('aria-label', `Fotografija ${idx + 1}`);
      const thumbImg = document.createElement('img');
      thumbImg.src = img.getAttribute('src');
      thumbImg.alt = '';
      thumbBtn.appendChild(thumbImg);
      thumbBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        lightboxIndex = idx;
        renderLightbox(true);
      });
      lightboxThumbs.appendChild(thumbBtn);
    });
  }

  function preloadAdjacent() {
    if (activeLightboxItems.length < 2) return;
    [-1, 1].forEach((offset) => {
      const nextIdx = (lightboxIndex + offset + activeLightboxItems.length) % activeLightboxItems.length;
      const nextImg = activeLightboxItems[nextIdx].querySelector('img');
      if (nextImg) {
        const pre = new Image();
        pre.src = nextImg.getAttribute('src');
      }
    });
  }

  function openLightbox(items, startIndex) {
    if (!lightbox || !lightboxImg) return;
    activeLightboxItems = items;
    lightboxIndex = startIndex;
    buildThumbnails();
    renderLightbox(false);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  function renderLightbox(animate = true) {
    if (!activeLightboxItems.length || !lightboxImg) return;
    lightboxIndex = (lightboxIndex + activeLightboxItems.length) % activeLightboxItems.length;
    const item = activeLightboxItems[lightboxIndex];
    const img = item.querySelector('img');
    const caption = item.querySelector('figcaption');

    const applyImage = () => {
      lightboxImg.src = img.getAttribute('src');
      lightboxImg.alt = img.getAttribute('alt') || '';
      if (lightboxCaptionText) {
        lightboxCaptionText.textContent = caption ? caption.textContent : img.alt;
      }
      if (lightboxCounter) {
        lightboxCounter.textContent = `${lightboxIndex + 1} / ${activeLightboxItems.length}`;
      }
      lightboxImg.classList.remove('is-switching');
    };

    if (animate) {
      lightboxImg.classList.add('is-switching');
      setTimeout(applyImage, 90);
    } else {
      applyImage();
    }

    if (lightboxThumbs) {
      const thumbs = lightboxThumbs.querySelectorAll('.lightbox-thumb');
      thumbs.forEach((btn, i) => {
        const isCurrent = i === lightboxIndex;
        btn.classList.toggle('active', isCurrent);
        if (isCurrent) {
          btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      });
    }

    preloadAdjacent();
  }

  function stepLightbox(delta) {
    lightboxIndex += delta;
    renderLightbox(true);
  }

  galleryItems.forEach((item) => {
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    const openCurrent = () => {
      const visibleItems = galleryItems.filter((el) => !el.classList.contains('hidden'));
      const idx = visibleItems.indexOf(item);
      if (idx !== -1) {
        openLightbox(visibleItems, idx);
      }
    };
    item.addEventListener('click', openCurrent);
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCurrent();
      }
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', (e) => {
      e.stopPropagation();
      closeLightbox();
    });
  }
  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      stepLightbox(-1);
    });
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', (e) => {
      e.stopPropagation();
      stepLightbox(1);
    });
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    // Touch swipe support inside Lightbox (left/right to browse, swipe down to close)
    let lbStartX = 0;
    let lbStartY = 0;
    lightbox.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return;
        if (lightboxThumbs && lightboxThumbs.contains(e.target)) return;
        lbStartX = e.touches[0].clientX;
        lbStartY = e.touches[0].clientY;
      },
      { passive: true }
    );
    lightbox.addEventListener(
      'touchend',
      (e) => {
        if (e.changedTouches.length !== 1) return;
        if (lightboxThumbs && lightboxThumbs.contains(e.target)) return;
        const dx = e.changedTouches[0].clientX - lbStartX;
        const dy = e.changedTouches[0].clientY - lbStartY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          stepLightbox(dx < 0 ? 1 : -1);
        } else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.4) {
          closeLightbox();
        }
      },
      { passive: true }
    );
  }

  /* Keyboard shortcuts for Drawer & Lightbox */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox && lightbox.classList.contains('open')) closeLightbox();
      if (navDrawer && navDrawer.classList.contains('open')) closeDrawer();
    }
    if (lightbox && lightbox.classList.contains('open')) {
      if (e.key === 'ArrowRight') {
        stepLightbox(1);
      } else if (e.key === 'ArrowLeft') {
        stepLightbox(-1);
      }
    }
  });
});
