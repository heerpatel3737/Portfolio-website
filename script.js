(function () {
  "use strict";

  const navHeight = 70;

  /* ========== Custom smooth scroll: quick and smooth ========== */
  function smoothScrollTo(targetId) {
    const el = document.getElementById(targetId);
    if (!el) return;

    const targetY =
      window.pageYOffset + el.getBoundingClientRect().top - navHeight;
    const startY = window.pageYOffset;
    const distance = targetY - startY;
    const duration = 550;
    const startTime = performance.now();

    function easeOutQuart(t) {
      return 1 - Math.pow(1 - t, 4);
    }

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutQuart(progress);
      window.scrollTo(0, startY + distance * eased);
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  /* ========== Nav: smooth scroll + active state ========== */
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  const navLinksContainer = document.getElementById("nav-links");
  const navToggle = document.getElementById("nav-toggle");

  function setActiveNavLinkById(id) {
    navLinks.forEach((link) => {
      const hrefId = link.getAttribute("href").slice(1);
      link.classList.toggle("active", hrefId === id);
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = link.getAttribute("href").slice(1);
      smoothScrollTo(targetId);
      setActiveNavLinkById(targetId);
      if (navLinksContainer && navLinksContainer.classList.contains("open")) {
        navLinksContainer.classList.remove("open");
        if (navToggle) navToggle.classList.remove("open");
      }
    });
  });

  if (navToggle) {
    navToggle.addEventListener("click", () => {
      navLinksContainer.classList.toggle("open");
      navToggle.classList.toggle("open");
    });
  }

  const sections = document.querySelectorAll("section[id]");
  function setActiveNav() {
    let currentId = "";
    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      if (rect.top <= viewportCenter && rect.bottom >= viewportCenter) {
        currentId = section.id;
      }
    });
    if (currentId) setActiveNavLinkById(currentId);
  }

  window.addEventListener("scroll", setActiveNav, { passive: true });
  window.addEventListener("load", setActiveNav);

  /* ========== Navbar scroll effect ========== */
  const navbar = document.querySelector(".navbar");
  function updateNavbarScroll() {
    if (window.scrollY > 50) navbar.classList.add("scrolled");
    else navbar.classList.remove("scrolled");
  }
  window.addEventListener("scroll", updateNavbarScroll, { passive: true });
  updateNavbarScroll();

  /* ========== GSAP animations (when available) ========== */
  function runGsapAnimations() {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const easeReveal = [0.22, 1, 0.36, 1];
    const easeSmooth = [0.25, 0.46, 0.45, 0.94];
    const easeOutExpo = [0.19, 1, 0.22, 1];

    /* ----- Hero: strong entrance (like reference) ----- */
    const hero = document.querySelector(".hero");
    if (hero) {
      const reveals = hero.querySelectorAll(".gsap-reveal");
      if (reveals.length) {
        gsap.set(reveals, { opacity: 0, y: 80 });
        const lastEl = reveals[reveals.length - 1];
        if (lastEl) gsap.set(lastEl, { scale: 0.92 });

        const tl = gsap.timeline({ defaults: { ease: easeReveal } });
        tl.to(reveals, {
          opacity: 1,
          y: 0,
          duration: 1.1,
          stagger: 0.18,
          ease: easeReveal,
        });
        if (lastEl) {
          tl.to(lastEl, { scale: 1, duration: 1, ease: "power3.out" }, "-=0.6");
        }
      }
    }

    /* ----- All sections: header first, then staggered content (reference-style) ----- */
    const sectionConfig = [
      { id: "#about", cards: ".about-grid .card" },
      { id: "#skills", cards: ".skills-grid .skill-category" },
      { id: "#projects", cards: ".projects-grid .project-card" },
      { id: "#contact", cards: ".contact-grid .contact-card" },
    ];

    sectionConfig.forEach(({ id, cards }) => {
      const section = document.querySelector(id);
      if (!section) return;

      const header = section.querySelector(".gsap-section-header");
      const items = section.querySelectorAll(cards);

      if (header) gsap.set(header, { opacity: 0, y: 56 });
      gsap.set(items, { opacity: 0, y: 64 });
      if (items.length) gsap.set(items, { scale: 0.98 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 82%",
          toggleActions: "play none none none",
        },
      });

      if (header) {
        tl.to(header, {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: easeReveal,
        });
      }

      if (items.length) {
        tl.to(
          items,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.95,
            stagger: 0.14,
            ease: easeOutExpo,
          },
          header ? "-=0.35" : 0
        );
      }
    });

    /* ----- Parallax background ----- */
    const layers = document.querySelectorAll(".parallax-layer");
    const movement = [120, 70, 90];
    layers.forEach((layer, i) => {
      gsap.to(layer, {
        y: -(movement[i] ?? 80),
        ease: "none",
        scrollTrigger: {
          trigger: "main",
          start: "top top",
          end: "bottom bottom",
          scrub: 1.2,
        },
      });
    });

    /* ----- Footer: fade + slide up when in view ----- */
    const footer = document.querySelector(".footer.gsap-footer");
    if (footer) {
      gsap.set(footer, { opacity: 0, y: 32 });
      gsap.to(footer, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: easeReveal,
        scrollTrigger: {
          trigger: footer,
          start: "top 92%",
          toggleActions: "play none none none",
        },
      });
    }

    /* ----- Scroll indicator bounce ----- */
    const scrollIndicator = document.querySelector(".scroll-indicator");
    if (scrollIndicator) {
      gsap.to(scrollIndicator.querySelector(".scroll-indicator-wheel"), {
        y: 10,
        opacity: 0.4,
        duration: 0.8,
        repeat: -1,
        yoyo: true,
        ease: "power2.inOut",
      });
    }

    /* ----- Magnetic hover ----- */
    const magneticEls = document.querySelectorAll(".magnetic-el, .magnetic-btn");
    const strength = 0.4;
    const strengthBtn = 0.55;
    magneticEls.forEach((el) => {
      const force = el.classList.contains("magnetic-btn") ? strengthBtn : strength;
      el.addEventListener("mouseenter", () => {
        gsap.to(el, { scale: 1.05, duration: 0.25, ease: "power2.out" });
      });
      el.addEventListener("mouseleave", () => {
        gsap.to(el, { x: 0, y: 0, scale: 1, duration: 0.4, ease: "power2.out" });
      });
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) * force;
        const dy = (e.clientY - cy) * force;
        gsap.to(el, { x: dx, y: dy, duration: 0.3, ease: "power2.out", overwrite: true });
      });
    });
  }

  /* ========== Footer year ========== */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ========== Init ========== */
  function init() {
    runGsapAnimations();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
