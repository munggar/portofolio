(() => {
  const header = document.getElementById("site-header");
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("site-nav");
  const links = [...document.querySelectorAll(".nav-link")];
  const year = document.getElementById("year");
  const sections = [...document.querySelectorAll("main > section[id]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lenis = null;
  let activeTurn = null;
  let activeTurnNode = null;

  if (year) year.textContent = String(new Date().getFullYear());

  const closeMenu = () => {
    toggle?.setAttribute("aria-expanded", "false");
    nav?.classList.remove("is-open");
    document.body.classList.remove("menu-open");
    if (lenis) lenis.start();
  };

  toggle?.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    nav?.classList.toggle("is-open", !open);
    document.body.classList.toggle("menu-open", !open);
    if (lenis) open ? lenis.start() : lenis.stop();
  });
  links.forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 640) closeMenu();
  });

  const updateHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 20);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (!gsap || !ScrollTrigger || reducedMotion) {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => link.classList.toggle("is-active", link.hash === "#" + entry.target.id));
        });
      }, { rootMargin: "-35% 0px -55% 0px" });
      sections.forEach((section) => observer.observe(section));
    }
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // One RAF source for both Lenis and ScrollTrigger keeps their positions in sync.
  if (window.Lenis) {
    try {
      lenis = new window.Lenis({
        autoRaf: false,
        anchors: true,
        allowNestedScroll: true,
        duration: 1.05,
        smoothWheel: true,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.15,
        stopInertiaOnNavigate: true
      });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } catch (error) {
      console.warn("Lenis could not initialize; native scrolling remains active.", error);
      lenis = null;
    }
  }

  const splitWords = (element) => {
    if (element.dataset.wordsReady === "true") {
      return [...element.querySelectorAll(".word-inner")];
    }
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) {
      if (walker.currentNode.nodeValue.trim()) textNodes.push(walker.currentNode);
    }
    textNodes.forEach((node) => {
      const fragment = document.createDocumentFragment();
      const tokens = node.nodeValue.match(/\s+|\S+/g) || [];
      tokens.forEach((token) => {
        if (/^\s+$/.test(token)) {
          fragment.appendChild(document.createTextNode(token));
        } else {
          const mask = document.createElement("span");
          const word = document.createElement("span");
          mask.className = "word-mask";
          word.className = "word-inner";
          word.textContent = token;
          mask.appendChild(word);
          fragment.appendChild(mask);
        }
      });
      node.parentNode.replaceChild(fragment, node);
    });
    element.dataset.wordsReady = "true";
    return [...element.querySelectorAll(".word-inner")];
  };

  const revealHeading = (heading, isHero = false) => {
    const words = splitWords(heading);
    if (!words.length) return;
    gsap.set(words, { yPercent: 118, rotationZ: 2.5, autoAlpha: 0 });
    gsap.to(words, {
      yPercent: 0,
      rotationZ: 0,
      autoAlpha: 1,
      duration: 0.82,
      stagger: { each: 0.065, from: "start" },
      ease: "power4.out",
      delay: isHero ? 0.2 : 0,
      scrollTrigger: isHero ? undefined : {
        trigger: heading,
        start: "top 88%",
        toggleActions: "play none none reverse"
      }
    });
  };

  // Main and card titles are split into individual words without changing their copy.
  const headings = [...document.querySelectorAll("main h1, main h2, main h3")];
  headings.forEach((heading) => revealHeading(heading, heading.classList.contains("hero-name")));

  // Staggered chapter content and list rows.
  const motionGroups = [
    ".expertise-item",
    ".project",
    ".journey-entry",
    ".recognition-entry",
    ".education-entry",
    ".certification-entry",
    ".contact-links > *"
  ];
  motionGroups.forEach((selector) => {
    gsap.utils.toArray(selector).forEach((item) => {
      gsap.fromTo(item,
        { autoAlpha: 0, y: 24, rotateX: 2, transformPerspective: 1100 },
        {
          autoAlpha: 1, y: 0, rotateX: 0,
          duration: 0.72, ease: "power3.out",
          scrollTrigger: {
            trigger: item,
            start: "top 92%",
            toggleActions: "play none none reverse"
          }
        }
      );
    });
  });

  // The page leaf that turns at every chapter boundary.
  const escapeHTML = (value) => value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  const turnPage = (section, index, direction = 1) => {
    if (activeTurn) activeTurn.kill();
    if (activeTurnNode) activeTurnNode.remove();

    const title = (section.querySelector("h1, h2")?.innerText || "FIELD NOTES")
      .replace(/\s+/g, " ").trim();
    const number = String(index + 1).padStart(2, "0");
    const total = String(sections.length).padStart(2, "0");
    const overlay = document.createElement("div");
    overlay.className = "page-turn-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
      <div class="page-turn-sheet">
        <div class="page-turn-face page-turn-front">
          <div class="turn-top"><span>MF. / PORTFOLIO</span><span>${number} — ${total}</span></div>
          <div class="turn-title">${escapeHTML(title)}</div>
          <div class="turn-bottom"><span>MUNGGAR FAJAR MUHARRAM</span><span>FIELD NOTES / ${number}</span></div>
        </div>
        <div class="page-turn-face page-turn-back"><span>MF. / FIELD NOTES / ${number}</span></div>
      </div>`;
    document.body.appendChild(overlay);
    activeTurnNode = overlay;

    const sheet = overlay.querySelector(".page-turn-sheet");
    const reverse = direction < 0;
    gsap.set(sheet, {
      transformPerspective: window.innerWidth < 640 ? 1050 : 1900,
      transformOrigin: reverse ? "right center" : "left center",
      rotationY: 0,
      xPercent: 0,
      force3D: true
    });
    activeTurn = gsap.to(sheet, {
      rotationY: reverse ? 164 : -164,
      xPercent: reverse ? 8 : -8,
      opacity: 0,
      duration: window.innerWidth < 640 ? 0.52 : 0.9,
      ease: "power3.inOut",
      onComplete: () => {
        overlay.remove();
        if (activeTurnNode === overlay) activeTurnNode = null;
        activeTurn = null;
      }
    });
  };

  sections.forEach((section, index) => {
    section.dataset.bookPage = String(index + 1);
    if (index > 0) {
      ScrollTrigger.create({
        trigger: section,
        start: "top 72%",
        onEnter: () => turnPage(section, index, 1),
        onEnterBack: () => turnPage(section, index, -1)
      });
    }

    gsap.fromTo(section,
      { "--fold-strength": 0.035 },
      {
        "--fold-strength": 0.23,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top 82%",
          end: "top 18%",
          scrub: 0.75
        }
      }
    );
  });

  // A small folio progress meter replaces the feeling of a conventional scrollbar.
  const progress = document.createElement("div");
  progress.className = "book-progress";
  progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = '<span class="book-progress-label">01 / 05</span><span class="book-progress-track"><span class="book-progress-fill"></span></span>';
  document.body.appendChild(progress);
  const progressLabel = progress.querySelector(".book-progress-label");
  const progressFill = progress.querySelector(".book-progress-fill");

  ScrollTrigger.create({
    trigger: document.documentElement,
    start: "top top",
    end: "bottom bottom",
    onUpdate: (self) => {
      const current = Math.min(sections.length, Math.floor(self.progress * sections.length) + 1);
      if (progressLabel) progressLabel.textContent = String(current).padStart(2, "0") + " / " + String(sections.length).padStart(2, "0");
      if (progressFill) gsap.set(progressFill, { scaleX: self.progress });
    }
  });

  // Subtle magnetic tilt and lift on project sheets; disabled on touch devices.
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    gsap.utils.toArray(".project").forEach((card) => {
      const rotateX = gsap.quickTo(card, "rotationX", { duration: 0.38, ease: "power3.out" });
      const rotateY = gsap.quickTo(card, "rotationY", { duration: 0.38, ease: "power3.out" });
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        rotateX(-y * 2.2);
        rotateY(x * 2.8);
      });
      card.addEventListener("pointerleave", () => {
        rotateX(0);
        rotateY(0);
        gsap.to(card, { y: 0, duration: 0.35, ease: "power3.out" });
      });
      card.addEventListener("pointerenter", () => {
        gsap.to(card, {
          y: -4,
          backgroundColor: "rgba(56,36,22,.22)",
          duration: 0.32,
          ease: "power2.out"
        });
      });
      card.addEventListener("pointerleave", () => {
        gsap.to(card, { backgroundColor: "rgba(56,36,22,0)", duration: 0.28 });
      });
    });
  }

  // Keep the mobile drawer and scroll engine in agreement.
  if (lenis) {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", () => {
        if (nav?.classList.contains("is-open")) closeMenu();
      });
    });
  }

  const updateActiveLink = () => {
    const probe = window.scrollY + window.innerHeight * 0.48;
    let active = sections[0]?.id;
    sections.forEach((section) => {
      if (section.offsetTop <= probe) active = section.id;
    });
    links.forEach((link) => link.classList.toggle("is-active", link.hash === "#" + active));
  };
  updateActiveLink();
  window.addEventListener("scroll", updateActiveLink, { passive: true });

  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh, { once: true });
  if (document.fonts?.ready) document.fonts.ready.then(refresh);
})();