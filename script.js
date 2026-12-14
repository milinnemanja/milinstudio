/* ==========================================================================
   STUDIOMILIN — Vanilla JavaScript (Serbian)
   Live Clock, Circle-Only Cursor, Nav Overlay, Parallax, Accordions, Modals
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Live Local Time Clock (LOKALNO/ HH:MM:SS)
     ------------------------------------------------------------------------ */
  const localTimeEl = document.getElementById("localTime");

  function updateLocalClock() {
    if (!localTimeEl) return;
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    localTimeEl.textContent = `${hours}:${minutes}:${seconds}`;
  }

  updateLocalClock();
  setInterval(updateLocalClock, 1000);

  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1b. Full-Width Hero & Footer Wordmark Scaling (STUDIOMILIN)
     ------------------------------------------------------------------------ */
  const heroTitleEl = document.getElementById("heroTitle");
  const footerLogoEl = document.getElementById("footerLogo");

  function fitWordmark(el, fillRatio = 1) {
    if (!el || !el.parentElement) return;
    const containerWidth = el.parentElement.clientWidth;
    if (!containerWidth) return;

    const testSize = 100;
    el.style.display = "inline-block";
    el.style.width = "auto";
    el.style.fontSize = `${testSize}px`;

    const measuredWidth = el.getBoundingClientRect().width;
    if (measuredWidth > 0) {
      const targetSize = ((containerWidth * fillRatio) / measuredWidth) * testSize;
      el.style.fontSize = `${targetSize.toFixed(2)}px`;
    }
  }

  function fitAllWordmarks() {
    if (heroTitleEl) {
      fitWordmark(heroTitleEl, 1);
      heroTitleEl.style.display = "block";
      heroTitleEl.style.width = "100%";
    }
    if (footerLogoEl) {
      const ratio = window.innerWidth > 900 ? 0.92 : 1;
      fitWordmark(footerLogoEl, ratio);
    }
  }

  fitAllWordmarks();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitAllWordmarks);
  }
  window.addEventListener("resize", fitAllWordmarks, { passive: true });
  window.addEventListener("orientationchange", fitAllWordmarks, { passive: true });

  /* Footer Dynamic Year & Smooth Back-to-Top */
  const footerYearEl = document.getElementById("footerYear");
  if (footerYearEl) {
    footerYearEl.textContent = String(new Date().getFullYear());
  }

  document.getElementById("backToTopBtn")?.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
  });

  /* ------------------------------------------------------------------------
     2. Full-Screen Navigation Overlay & iOS-Safe Body Scroll Lock
     ------------------------------------------------------------------------ */
  const navOverlay = document.getElementById("navOverlay");
  const navOpenBtn = document.getElementById("navOpenBtn");
  const navCloseBtn = document.getElementById("navCloseBtn");
  const navLinks = document.querySelectorAll(".nav-overlay-link");

  const projectModal = document.getElementById("projectModal");
  const profileModal = document.getElementById("profileModal");
  const contactModal = document.getElementById("contactModal");
  const allModals = [projectModal, profileModal, contactModal].filter(Boolean);

  function syncBodyScrollLock() {
    const anyModalOpen = allModals.some((m) => m.classList.contains("is-open"));
    const navIsOpen = navOverlay?.classList.contains("is-open");
    if (anyModalOpen || navIsOpen) {
      document.body.classList.add("no-scroll");
    } else {
      document.body.classList.remove("no-scroll");
    }
  }

  function openNav() {
    if (!navOverlay) return;
    navOverlay.classList.add("is-open");
    navOverlay.setAttribute("aria-hidden", "false");
    navOpenBtn?.setAttribute("aria-expanded", "true");
    syncBodyScrollLock();
  }

  function closeNav() {
    if (!navOverlay) return;
    navOverlay.classList.remove("is-open");
    navOverlay.setAttribute("aria-hidden", "true");
    navOpenBtn?.setAttribute("aria-expanded", "false");
    syncBodyScrollLock();
  }

  navOpenBtn?.addEventListener("click", openNav);
  navCloseBtn?.addEventListener("click", closeNav);

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      closeNav();
    });
  });

  /* ------------------------------------------------------------------------
     4. Subtle Scroll Parallax on Full-Bleed Banners (Desktop only for smooth iOS/Android scroll)
     ------------------------------------------------------------------------ */
  const parallaxImgs = document.querySelectorAll(".parallax-img");

  if (parallaxImgs.length > 0 && isFinePointer && !prefersReducedMotion) {
    let ticking = false;

    function updateParallax() {
      if (window.innerWidth <= 768) {
        parallaxImgs.forEach((img) => {
          img.style.transform = "";
        });
        ticking = false;
        return;
      }

      const vh = window.innerHeight;
      parallaxImgs.forEach((img) => {
        const frame = img.parentElement;
        if (!frame) return;
        const rect = frame.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        const progress = (rect.top + rect.height / 2 - vh / 2) / (vh + rect.height);
        const shift = progress * -54;
        img.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      });
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(updateParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateParallax, { passive: true });
    updateParallax();
  }

  /* ------------------------------------------------------------------------
     5. Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     6. Expertise Card Expandable Details
     ------------------------------------------------------------------------ */
  const expertiseCards = document.querySelectorAll(".expertise-card");

  expertiseCards.forEach((card) => {
    const btn = card.querySelector(".expertise-toggle");
    if (!btn) return;

    btn.addEventListener("click", () => {
      const isOpen = card.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });

  /* ------------------------------------------------------------------------
     7. FAQ Accordion (Orientation & Resize Safe for Mobile)
     ------------------------------------------------------------------------ */
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    const panel = item.querySelector(".faq-panel");
    if (!trigger || !panel) return;

    trigger.addEventListener("click", () => {
      const currentlyOpen = item.classList.contains("is-open");

      faqItems.forEach((other) => {
        if (other !== item && other.classList.contains("is-open")) {
          other.classList.remove("is-open");
          other.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
          const otherPanel = other.querySelector(".faq-panel");
          if (otherPanel) otherPanel.style.maxHeight = null;
        }
      });

      if (currentlyOpen) {
        item.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
        panel.style.maxHeight = null;
      } else {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = `${panel.scrollHeight}px`;
      }
    });
  });

  function refreshOpenFaqHeight() {
    faqItems.forEach((item) => {
      if (item.classList.contains("is-open")) {
        const panel = item.querySelector(".faq-panel");
        if (panel) panel.style.maxHeight = `${panel.scrollHeight}px`;
      }
    });
  }

  window.addEventListener("resize", refreshOpenFaqHeight, { passive: true });
  window.addEventListener("orientationchange", refreshOpenFaqHeight, { passive: true });

  /* ------------------------------------------------------------------------
     8. Modal System (Project Preview, Studio Profile, Contact)
     ------------------------------------------------------------------------ */
  function openModal(modal) {
    if (!modal) return;
    allModals.forEach((m) => {
      if (m !== modal) closeModal(m);
    });
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    syncBodyScrollLock();
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    syncBodyScrollLock();
  }

  allModals.forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest("[data-close-modal]")) {
        closeModal(modal);
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeNav();
      allModals.forEach(closeModal);
    }
  });

  /* Project Showcase Data (Serbian) */
  const PROJECTS = {
    harmonija: {
      title: "APARTMAN LUX HARMONIJA",
      category: "WEBSITE DESIGN",
      year: "2026",
      image: "assets/apartman-lux-harmonija.jpg",
      url: "istaknuti-radovi/apartmanluxharmonijazrenjanin/index.html",
      desc: "Moderan i elegantan web sajt izrađen za Apartman Lux Harmonija u Zrenjaninu. Obuhvata prezentaciju prostora po sobama, galeriju, sadržaje, kućni red, lokaciju i brze informacije za rezervaciju sa potpunom responzivnošću za mobilne uređaje.",
      tags: ["WEBSITE DESIGN", "HTML5 / CSS3", "RESPONZIVNI DIZAJN", "GALERIJA I REZERVACIJA"]
    },
    positive: {
      title: "POSITIVE ENERGY",
      category: "BRENDING I WEB RAZVOJ",
      year: "2025",
      image: "assets/work-2.jpg",
      url: "",
      desc: "Digitalna prezentacija visokog kontrasta za smeli kreativni brend. Spaja upečatljivu tipografiju, prilagođenu mrežu rasporeda i besprekornu prilagođenost za Android i iOS telefone.",
      tags: ["UI / UX DIZAJN", "PRILAGOĐEN KOD", "BREND SISTEM", "INTERAKTIVNI POKRET"]
    },
    fintrack: {
      title: "FINTRACK PRO",
      category: "SAAS INŽENJERING",
      year: "2025",
      image: "assets/work-3.svg",
      url: "",
      desc: "Finansijska analitička kontrolna tabla u realnom vremenu za brze timove. Sadrži trenutno filtriranje podataka, ergonomski tamni režim i modularnu API integraciju.",
      tags: ["SAAS TABLA", "FRONTEND ARHITEKTURA", "API INTEGRACIJA", "PERFORMANSE"]
    },
    monolith: {
      title: "MONOLITH COMMERCE",
      category: "E-COMMERCE PLATFORMA",
      year: "2024",
      image: "assets/work-4.svg",
      url: "",
      desc: "Minimalistička headless online prodavnica prilagođena arhitektonskim proizvodima. Ostvarila je 42% veću mobilnu konverziju kroz brzinu i vrhunsku preglednost.",
      tags: ["HEADLESS PRODAVNICA", "STRIPE PLAĆANJE", "MOBILE FIRST", "TEHNIČKI SEO"]
    }
  };

  const modalProjectImg = document.getElementById("modalProjectImg");
  const modalProjectTitle = document.getElementById("modalProjectTitle");
  const modalProjectCategory = document.getElementById("modalProjectCategory");
  const modalProjectYear = document.getElementById("modalProjectYear");
  const modalProjectDesc = document.getElementById("modalProjectDesc");
  const modalProjectTags = document.getElementById("modalProjectTags");
  const modalViewDesignBtn = document.getElementById("modalViewDesignBtn");

  function showProject(key) {
    const data = PROJECTS[key];
    if (!data || !projectModal) return;
    modalProjectImg.src = data.image;
    modalProjectImg.alt = `${data.title} pregled projekta`;
    modalProjectTitle.textContent = data.title;
    modalProjectCategory.textContent = data.category;
    modalProjectYear.textContent = data.year;
    modalProjectDesc.textContent = data.desc;
    modalProjectTags.innerHTML = data.tags
      .map((tag) => `<span class="modal-tag">${tag}</span>`)
      .join("");

    if (modalViewDesignBtn) {
      if (data.url) {
        modalViewDesignBtn.href = data.url;
        modalViewDesignBtn.dataset.hasUrl = "true";
      } else {
        modalViewDesignBtn.href = "#";
        modalViewDesignBtn.dataset.hasUrl = "false";
      }
    }

    openModal(projectModal);
  }

  document.querySelectorAll(".work-card").forEach((card) => {
    const key = card.getAttribute("data-project");
    card.addEventListener("click", () => showProject(key));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        showProject(key);
      }
    });
  });

  /* Trigger Buttons */
  document.getElementById("headerMailBtn")?.addEventListener("click", () => openModal(contactModal));
  document.getElementById("contactNowBtn")?.addEventListener("click", () => openModal(contactModal));
  document.getElementById("studioProfileBtn")?.addEventListener("click", () => openModal(profileModal));
  modalViewDesignBtn?.addEventListener("click", (e) => {
    if (modalViewDesignBtn.dataset.hasUrl !== "true") {
      e.preventDefault();
      openModal(contactModal);
    }
  });
  document.getElementById("profileToContactBtn")?.addEventListener("click", () => openModal(contactModal));

  /* Download Studio Brief (.txt summary in Serbian) */
  document.getElementById("downloadBriefBtn")?.addEventListener("click", () => {
    const briefText = [
      "STUDIOMILIN — PROFESIONALNI WEB RAZVOJ",
      "======================================",
      "",
      "KLJUČNE USLUGE:",
      "1. Prilagođen web razvoj (HTML5, CSS3, JavaScript, React, Next.js)",
      "2. UI / UX dizajn i skalabilni dizajn sistemi",
      "3. Brze headless e-commerce prodavnice",
      "4. Optimizacija performansi i tehnički SEO (95+ Lighthouse)",
      "5. Fluidne animacije i potpuna Android i iOS kompatibilnost",
      "",
      "KONTAKT:",
      "Email: hello@studiomilin.com",
      "Status: Dostupni za nove projekte"
    ].join("\n");

    const blob = new Blob([briefText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "STUDIOMILIN-Profil.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  /* Copy Email & Contact Form Handling */
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  copyEmailBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("hello@studiomilin.com");
      copyEmailBtn.textContent = "KOPIRANO: HELLO@STUDIOMILIN.COM";
      setTimeout(() => {
        copyEmailBtn.textContent = "KOPIRAJ EMAIL";
      }, 2600);
    } catch {
      if (formStatus) {
        formStatus.textContent = "Email: hello@studiomilin.com";
      }
    }
  });

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("clientName");
    const senderName = nameInput?.value.trim() || "poštovani";
    if (formStatus) {
      formStatus.textContent = `Hvala, ${senderName}! Vaša poruka je primljena — STUDIOMILIN će vam odgovoriti u roku od 24 sata.`;
    }
    contactForm.reset();
  });
})();
