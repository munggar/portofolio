(() => {
  "use strict";

  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const menuBackdrop = document.getElementById("menu-backdrop");
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const year = document.getElementById("year");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Render every icon from the same official Lucide source.
  const renderIcons = () => {
    if (window.lucide?.createIcons) {
      window.lucide.createIcons({ attrs: { "stroke-width": 1.65, "aria-hidden": "true" } });
    }
  };
  renderIcons();

  if (year) year.textContent = String(new Date().getFullYear());

  // Interactive cursor: smooth follow, contextual labels, and safe touch fallback.
  const cursorDot = document.querySelector(".cursor-dot");
  const cursorRing = document.querySelector(".cursor-ring");
  if (finePointer && cursorDot && cursorRing && !reducedMotion) {
    document.body.classList.add("has-custom-cursor");
    let pointerX = -100, pointerY = -100;
    let ringX = pointerX, ringY = pointerY;
    let cursorFrame = 0;
    const moveCursor = (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      cursorDot.style.transform = `translate3d(${pointerX}px,${pointerY}px,0)`;
      if (!cursorFrame) {
        cursorFrame = requestAnimationFrame(function follow() {
          ringX += (pointerX - ringX) * 0.18;
          ringY += (pointerY - ringY) * 0.18;
          cursorRing.style.transform = `translate3d(${ringX}px,${ringY}px,0)`;
          if (Math.abs(pointerX-ringX) + Math.abs(pointerY-ringY) > 0.2) cursorFrame = requestAnimationFrame(follow);
          else cursorFrame = 0;
        });
      }
      cursorDot.style.opacity = "1";
      cursorRing.style.opacity = "1";
    };
    window.addEventListener("pointermove", moveCursor, { passive: true });
    document.addEventListener("pointerover", (event) => {
      const target = event.target.closest("a, button, [data-cursor], .motion-card");
      if (!target) return;
      const label = target.dataset.cursor || (target.matches(".project-card") ? "VIEW" : target.matches("a[href^='mailto:']") ? "EMAIL" : "OPEN");
      cursorRing.querySelector("span").textContent = label;
      cursorRing.classList.add("is-active");
    });
    document.addEventListener("pointerout", (event) => {
      if (event.target.closest("a, button, [data-cursor], .motion-card")) cursorRing.classList.remove("is-active");
    });
    document.addEventListener("pointerleave", () => {
      cursorDot.style.opacity = "0";
      cursorRing.style.opacity = "0";
    });
  }

  // Scroll progress is visual feedback for the long-form editorial page.
  const progressBar = document.querySelector(".scroll-progress span");
  const updateProgress = () => {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? window.scrollY / max : 0;
    progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
  };
  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });

  const mobile = window.matchMedia("(max-width: 720px)");
  const pageContent = document.querySelectorAll(".skip-link, main, .site-footer");
  const menuIsOpen = () => menuToggle?.getAttribute("aria-expanded") === "true";
  const setMenuOpen = (open) => {
    if (!menuToggle || open === menuIsOpen()) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    document.documentElement.classList.toggle("menu-open", open);
    pageContent.forEach((element) => { element.inert = open; });
    if (open) window.__portfolioLenis?.stop();
    else window.__portfolioLenis?.start();
  };

  const closeMenu = () => setMenuOpen(false);
  const dismissMenu = () => {
    closeMenu();
    menuToggle?.focus({ preventScroll: true });
  };

  menuToggle?.addEventListener("click", () => setMenuOpen(!menuIsOpen()));
  menuBackdrop?.addEventListener("click", dismissMenu);
  header?.querySelector(".brand")?.addEventListener("click", closeMenu);
  navLinks.forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuIsOpen()) dismissMenu();
  });
  mobile.addEventListener("change", closeMenu);

  const updateHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 24);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  // Keep the page fully readable if an animation library is unavailable.
  if (!gsap || !ScrollTrigger || reducedMotion) {
    if ("IntersectionObserver" in window) {
      const sections = [...document.querySelectorAll("main section[id]")];
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => link.classList.toggle("is-active", link.hash === "#" + entry.target.id));
        });
      }, { rootMargin: "-38% 0px -54% 0px" });
      sections.forEach((section) => observer.observe(section));
    }
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Lenis uses the GSAP ticker so smooth scrolling and ScrollTrigger share one frame loop.
  let lenis = null;
  if (window.Lenis) {
    try {
      lenis = new window.Lenis({
        autoRaf: false,
        anchors: true,
        duration: 1.12,
        smoothWheel: true,
        wheelMultiplier: 0.88,
        touchMultiplier: 1.12,
        syncTouch: false
      });
      window.__portfolioLenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } catch (error) {
      console.warn("Lenis could not initialize; native scrolling remains active.", error);
    }
  }

  // Split text nodes into individually animated words while preserving line breaks and inline emphasis.
  const splitWords = (element) => {
    if (element.dataset.wordsReady === "true") {
      return [...element.querySelectorAll(".word-inner")];
    }
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
    }
    nodes.forEach((node) => {
      const fragment = document.createDocumentFragment();
      const pieces = node.nodeValue.match(/\s+|\S+/g) || [];
      pieces.forEach((piece) => {
        if (/^\s+$/.test(piece)) {
          fragment.appendChild(document.createTextNode(piece));
          return;
        }
        const mask = document.createElement("span");
        const word = document.createElement("span");
        mask.className = "word-mask";
        word.className = "word-inner";
        word.textContent = piece;
        mask.appendChild(word);
        fragment.appendChild(mask);
      });
      node.parentNode.replaceChild(fragment, node);
    });
    element.dataset.wordsReady = "true";
    return [...element.querySelectorAll(".word-inner")];
  };

  // Direction-aware word reveals: enter from below while scrolling down,
  // and from above when the same heading re-enters while scrolling up.
  const revealWords = (words, fromTop, delay = 0) => {
    gsap.killTweensOf(words);
    gsap.fromTo(words,
      {
        yPercent: fromTop ? -112 : 112,
        autoAlpha: 0,
        rotateZ: fromTop ? -2 : 2
      },
      {
        yPercent: 0,
        autoAlpha: 1,
        rotateZ: 0,
        duration: 0.82,
        stagger: { each: 0.055, from: fromTop ? "end" : "start" },
        ease: "power4.out",
        delay,
        overwrite: "auto"
      }
    );
  };

  const headings = [...document.querySelectorAll(".split-words")];
  headings.forEach((heading, index) => {
    const words = splitWords(heading);
    if (!words.length) return;
    gsap.set(words, { yPercent: 112, autoAlpha: 0, rotateZ: 2 });

    ScrollTrigger.create({
      trigger: heading,
      start: "top 88%",
      end: "bottom top",
      onEnter: () => revealWords(words, false, index === 0 ? 0.18 : 0),
      onEnterBack: () => revealWords(words, true)
    });
  });

  // Direction-aware reveals for supporting text and content cards.
  // A fresh tween is created on every viewport entry so the element can
  // reveal from below on downward scroll and from above on upward scroll.
  const revealElement = (element, fromTop) => {
    gsap.killTweensOf(element);
    gsap.fromTo(element,
      { y: fromTop ? -26 : 26, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.72,
        ease: "power3.out",
        overwrite: "auto"
      }
    );
  };

  const revealSelectors = [
    ".about-copy > p",
    ".about-facts > div",
    ".expertise-card",
    ".project-card",
    ".timeline-item",
    ".education-row",
    ".recognition-item",
    ".learning-card",
    ".contact-details > *"
  ];
  revealSelectors.forEach((selector) => {
    gsap.utils.toArray(selector).forEach((element) => {
      gsap.set(element, { autoAlpha: 0 });
      ScrollTrigger.create({
        trigger: element,
        start: "top 91%",
        end: "bottom top",
        onEnter: () => revealElement(element, false),
        onEnterBack: () => revealElement(element, true)
      });
    });
  });

  // Desktop card hover: restrained lift and perspective tilt.
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    gsap.utils.toArray("[data-motion-card]").forEach((card) => {
      const tiltX = gsap.quickTo(card, "rotationX", { duration: 0.35, ease: "power2.out" });
      const tiltY = gsap.quickTo(card, "rotationY", { duration: 0.35, ease: "power2.out" });

      card.addEventListener("pointermove", (event) => {
        const cardRect = card.getBoundingClientRect();
        card.style.setProperty("--pointer-x", `${event.clientX - cardRect.left}px`);
        card.style.setProperty("--pointer-y", `${event.clientY - cardRect.top}px`);
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        tiltX(-y * 2);
        tiltY(x * 2.5);
      });
      card.addEventListener("pointerenter", () => {
        gsap.to(card, { y: -5, duration: 0.3, ease: "power2.out" });
      });
      card.addEventListener("pointerleave", () => {
        tiltX(0);
        tiltY(0);
        gsap.to(card, { y: 0, duration: 0.4, ease: "power3.out" });
      });
    });

    gsap.utils.toArray(".button, .project-link, .quiet-link").forEach((link) => {
      link.addEventListener("pointerenter", () => gsap.to(link, { y: -2, duration: 0.2, ease: "power2.out" }));
      link.addEventListener("pointerleave", () => gsap.to(link, { y: 0, duration: 0.25, ease: "power2.out" }));
    });
  }

  // Active navigation follows the visible section.
  const sections = [...document.querySelectorAll("main section[id]")];
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.classList.toggle("is-active", link.hash === "#" + entry.target.id));
      });
    }, { rootMargin: "-38% 0px -54% 0px" });
    sections.forEach((section) => observer.observe(section));
  }

  // Magnetic micro-interactions on primary actions, limited to precise pointers.
  if (finePointer && !reducedMotion) {
    document.querySelectorAll(".button, .project-link, .back-top").forEach((element) => {
      element.addEventListener("pointermove", (event) => {
        const rect = element.getBoundingClientRect();
        const dx = (event.clientX - rect.left - rect.width / 2) * 0.08;
        const dy = (event.clientY - rect.top - rect.height / 2) * 0.12;
        gsap.to(element, { x: dx, y: dy - 2, duration: 0.25, ease: "power2.out", overwrite: true });
      });
      element.addEventListener("pointerleave", () => gsap.to(element, { x: 0, y: 0, duration: 0.45, ease: "elastic.out(1,0.45)" }));
    });
  }

  // Copy the email address from the contact block with visible feedback.
  const emailDetail = document.querySelector('.contact-details a[href^="mailto:"]');
  emailDetail?.addEventListener("click", async (event) => {
    if (!navigator.clipboard?.writeText) return;
    event.preventDefault();
    const address = "munggar.fajarm@uhamka.ac.id";
    try {
      await navigator.clipboard.writeText(address);
      const label = emailDetail.querySelector("strong");
      if (label) {
        const previous = label.textContent;
        label.textContent = "EMAIL COPIED";
        window.setTimeout(() => { label.textContent = previous; }, 1600);
      }
    } catch (_) {
      window.location.href = "mailto:" + address;
    }
  });

  const refresh = () => { renderIcons(); ScrollTrigger.refresh(); };
  window.addEventListener("load", refresh, { once: true });
  if (document.fonts?.ready) document.fonts.ready.then(refresh);
})();