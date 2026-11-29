/* ==========================================================================
   Pedro Vinicius Dias Almeida — Motion & Interactivity Engine
   Stack: GSAP 3.15.0 (ScrollTrigger + SplitText) + Lenis 1.3.15
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const hasGSAP = typeof window.gsap !== "undefined";
  const hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";
  const hasSplitText = typeof window.SplitText !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";

  if (hasGSAP && hasScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }
  if (hasGSAP && hasSplitText) {
    window.gsap.registerPlugin(window.SplitText);
  }

  /* ========================================================================
     1. Smooth Scroll (Lenis sincronizado com GSAP Ticker)
     ======================================================================== */
  let lenis = null;

  if (hasLenis && !prefersReducedMotion) {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    if (hasScrollTrigger) {
      lenis.on("scroll", window.ScrollTrigger.update);
    }

    if (hasGSAP) {
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  /* Smooth anchor scrolling */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      closeMobileMenu();
      closeDropdown();

      if (lenis) {
        lenis.scrollTo(targetEl, { offset: -72, duration: 1.1 });
      } else {
        targetEl.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
    });
  });

  /* ========================================================================
     2. Header: Auto-hide no Scroll + Dropdown + Menu Mobile
     ======================================================================== */
  const header = document.querySelector(".nav_wrap");
  const hamburgerBtn = document.querySelector(".nav_hamburger");
  const dropdownWrap = document.querySelector(".nav_dropdown_wrap");
  const dropdownToggle = document.querySelector(".nav_dropdown_toggle");

  let isMenuOpen = false;
  let isDropdownOpen = false;
  let lastScrollY = window.scrollY;

  function closeMobileMenu() {
    if (!isMenuOpen || !header || !hamburgerBtn) return;
    isMenuOpen = false;
    header.classList.remove("is-menu-open");
    hamburgerBtn.setAttribute("aria-expanded", "false");
    hamburgerBtn.setAttribute("aria-label", "Abrir menu");
  }

  function toggleMobileMenu() {
    if (!header || !hamburgerBtn) return;
    isMenuOpen = !isMenuOpen;
    header.classList.toggle("is-menu-open", isMenuOpen);
    hamburgerBtn.setAttribute("aria-expanded", String(isMenuOpen));
    hamburgerBtn.setAttribute("aria-label", isMenuOpen ? "Fechar menu" : "Abrir menu");
    if (isMenuOpen) {
      header.classList.remove("is-hidden-scroll");
    }
  }

  function closeDropdown() {
    if (!isDropdownOpen || !dropdownWrap || !dropdownToggle) return;
    isDropdownOpen = false;
    dropdownWrap.classList.remove("is-open");
    dropdownToggle.setAttribute("aria-expanded", "false");
  }

  function toggleDropdown(forceState) {
    if (!dropdownWrap || !dropdownToggle) return;
    isDropdownOpen = typeof forceState === "boolean" ? forceState : !isDropdownOpen;
    dropdownWrap.classList.toggle("is-open", isDropdownOpen);
    dropdownToggle.setAttribute("aria-expanded", String(isDropdownOpen));
  }

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener("click", toggleMobileMenu);
  }

  if (dropdownToggle && dropdownWrap) {
    let openedByHover = false;
    const desktopMq = window.matchMedia("(min-width: 901px)");

    dropdownToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      if (desktopMq.matches && openedByHover && isDropdownOpen) {
        openedByHover = false;
        return;
      }
      openedByHover = false;
      toggleDropdown();
    });

    // Hover elegante no desktop
    dropdownWrap.addEventListener("mouseenter", () => {
      if (desktopMq.matches) {
        openedByHover = true;
        toggleDropdown(true);
      }
    });
    dropdownWrap.addEventListener("mouseleave", () => {
      if (desktopMq.matches) {
        openedByHover = false;
        toggleDropdown(false);
      }
    });
  }

  document.addEventListener("click", (e) => {
    if (dropdownWrap && !dropdownWrap.contains(e.target)) {
      closeDropdown();
    }
    if (header && !header.contains(e.target)) {
      closeMobileMenu();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDropdown();
      closeMobileMenu();
    }
  });

  window.addEventListener(
    "scroll",
    () => {
      if (!header || isMenuOpen || isDropdownOpen) return;
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;

      if (currentY > 140 && delta > 6) {
        header.classList.add("is-hidden-scroll");
      } else if (delta < -6 || currentY <= 90) {
        header.classList.remove("is-hidden-scroll");
      }

      lastScrollY = currentY;
    },
    { passive: true }
  );

  /* ========================================================================
     3. Filtro Interativo de Projetos
     ======================================================================== */
  const filterButtons = document.querySelectorAll(".filter_pill");
  const projectItems = document.querySelectorAll(".cms_grid_item");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-filter");

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      const visibleCards = [];
      projectItems.forEach((item) => {
        const cat = item.getAttribute("data-category");
        const shouldShow = selected === "all" || cat === selected;
        item.classList.toggle("is-filtered-out", !shouldShow);
        if (shouldShow) visibleCards.push(item);
      });

      if (hasGSAP && !prefersReducedMotion && visibleCards.length) {
        window.gsap.fromTo(
          visibleCards,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.05,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
      }

      if (hasScrollTrigger) {
        window.ScrollTrigger.refresh();
      }
    });
  });

  /* ========================================================================
     4. Carrossel Editorial de Experiências
     ======================================================================== */
  const slides = Array.from(document.querySelectorAll(".testimonials_slider_slide"));
  const tabBtns = Array.from(document.querySelectorAll(".slider_tab_btn"));
  const prevBtns = Array.from(document.querySelectorAll("[data-slide-prev]"));
  const nextBtns = Array.from(document.querySelectorAll("[data-slide-next]"));
  const counterEl = document.getElementById("slider-counter");

  let activeSlide = 0;

  function goToSlide(index, direction = 1) {
    if (!slides.length) return;
    const nextIndex = (index + slides.length) % slides.length;
    if (nextIndex === activeSlide) return;

    const currentEl = slides[activeSlide];
    const nextEl = slides[nextIndex];

    currentEl.classList.remove("is-active");
    currentEl.setAttribute("aria-hidden", "true");

    nextEl.classList.add("is-active");
    nextEl.removeAttribute("aria-hidden");

    tabBtns.forEach((tab, idx) => {
      const isCurrent = idx === nextIndex;
      tab.classList.toggle("is-active", isCurrent);
      tab.setAttribute("aria-selected", String(isCurrent));
    });

    if (counterEl) {
      counterEl.textContent = `${nextIndex + 1} / ${slides.length}`;
    }

    if (hasGSAP && !prefersReducedMotion) {
      window.gsap.fromTo(
        nextEl,
        { opacity: 0, x: direction * 26 },
        {
          opacity: 1,
          x: 0,
          duration: 0.55,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    }

    activeSlide = nextIndex;
  }

  prevBtns.forEach((btn) =>
    btn.addEventListener("click", () => goToSlide(activeSlide - 1, -1))
  );
  nextBtns.forEach((btn) =>
    btn.addEventListener("click", () => goToSlide(activeSlide + 1, 1))
  );
  tabBtns.forEach((tab) => {
    tab.addEventListener("click", () => {
      const idx = Number(tab.getAttribute("data-slide-to"));
      if (!Number.isNaN(idx)) {
        goToSlide(idx, idx > activeSlide ? 1 : -1);
      }
    });
  });

  /* ========================================================================
     5. Feedback Discreto de Cópia de E-mail (Clique com Ctrl ou botão direito)
     ======================================================================== */
  const toastEl = document.getElementById("copy-toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  document.querySelectorAll("[data-copy-email]").forEach((el) => {
    el.addEventListener("click", () => {
      const email = el.getAttribute("data-copy-email");
      if (email && navigator.clipboard) {
        navigator.clipboard.writeText(email).then(() => {
          showToast(`E-mail ${email} copiado para a área de transferência`);
        }).catch(() => {});
      }
    });
  });

  /* ========================================================================
     6. Coreografia GSAP (Load Hero + ScrollTrigger + SplitText)
     ======================================================================== */
  function revealImmediately() {
    document.documentElement.classList.remove("is-motion-pending");
  }

  function initAnimations() {
    if (!hasGSAP || prefersReducedMotion) {
      revealImmediately();
      return;
    }

    const gsap = window.gsap;

    // Remove trava antes de disparar timeline do hero
    document.documentElement.classList.remove("is-motion-pending");

    // 6.1 Hero Entrance Choreography
    const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });

    const heroBg = document.querySelector('[data-load="image"]');
    if (heroBg) {
      heroTl.fromTo(
        heroBg,
        { scale: 1.07 },
        { scale: 1, duration: 1.4, ease: "power2.out" },
        0
      );
    }

    const heroFadeItems = document.querySelectorAll('[data-load="fade-left"]');
    if (heroFadeItems.length) {
      heroTl.fromTo(
        heroFadeItems,
        { opacity: 0, x: -24 },
        { opacity: 1, x: 0, duration: 0.85, stagger: 0.12, clearProps: "transform" },
        0.15
      );
    }

    const heroHeading = document.querySelector('[data-load="heading"] h1');
    if (heroHeading) {
      if (hasSplitText) {
        try {
          const split = window.SplitText.create(heroHeading, {
            type: "lines,words",
            mask: "lines",
          });
          heroTl.from(
            split.words,
            {
              yPercent: 110,
              opacity: 0,
              duration: 0.95,
              stagger: 0.055,
              ease: "power4.out",
            },
            0.08
          );
        } catch (_err) {
          heroTl.fromTo(
            heroHeading,
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 0.9 },
            0.1
          );
        }
      } else {
        heroTl.fromTo(
          heroHeading,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.9 },
          0.1
        );
      }
    }

    const heroMediaFrame = document.querySelector(".hero_media_frame");
    if (heroMediaFrame) {
      heroTl.fromTo(
        heroMediaFrame,
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 1.0, ease: "power3.out" },
        0.25
      );
    }

    if (!hasScrollTrigger) return;

    // 6.2 Scroll Headings (SplitText line mask reveal)
    document.querySelectorAll('[data-scroll="heading"]').forEach((wrapper) => {
      const heading = wrapper.querySelector("h2, h3") || wrapper;

      if (hasSplitText) {
        try {
          const split = window.SplitText.create(heading, {
            type: "lines",
            mask: "lines",
          });
          gsap.from(split.lines, {
            yPercent: 108,
            opacity: 0,
            duration: 0.65,
            stagger: 0.06,
            ease: "power3.out",
            scrollTrigger: {
              trigger: wrapper,
              start: "top 95%",
              once: true,
              fastScrollEnd: true,
            },
          });
          return;
        } catch (_err) {
          // Fallback abaixo
        }
      }

      gsap.fromTo(
        heading,
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power3.out",
          scrollTrigger: {
            trigger: wrapper,
            start: "top 95%",
            once: true,
            fastScrollEnd: true,
          },
        }
      );
    });

    // 6.3 Fade-left elements
    document.querySelectorAll('[data-scroll="fade-left"]').forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, x: -18 },
        {
          opacity: 1,
          x: 0,
          duration: 0.55,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 96%",
            once: true,
            fastScrollEnd: true,
          },
        }
      );
    });

    // 6.4 Fade-up elements
    document.querySelectorAll('[data-scroll="fade-up"]').forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 96%",
            once: true,
            fastScrollEnd: true,
          },
        }
      );
    });

    // 6.5 Subtle image settle on scroll
    document.querySelectorAll('[data-scroll="image"]').forEach((el) => {
      gsap.fromTo(
        el,
        { scale: 1.06 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        }
      );
    });

    // 6.6 Staggered entrance for cards
    document.querySelectorAll(".layout_vertical_grid, .cms_grid_list").forEach((grid) => {
      const cards = grid.querySelectorAll('[data-card="wrap"]');
      if (!cards.length) return;
      gsap.fromTo(
        cards,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: grid,
            start: "top 94%",
            once: true,
            fastScrollEnd: true,
          },
        }
      );
    });
  }

  // Aguarda fontes carregarem para que o SplitText calcule quebras de linha perfeitamente
  const start = () => {
    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 900)),
      ]).then(initAnimations);
    } else {
      initAnimations();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
