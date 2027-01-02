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
      const target = event.target.closest("a, button");
      if (!target) return;
      const label = target.dataset.cursor || (target.matches("a[href^='mailto:']") ? "EMAIL" : "OPEN");
      cursorRing.querySelector("span").textContent = label;
      cursorRing.classList.add("is-active");
    });
    document.addEventListener("pointerout", (event) => {
      if (event.target.closest("a, button")) cursorRing.classList.remove("is-active");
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

  // Only cards with a detail template get a full-card button. Repository links
  // remain separate controls, including for keyboard and screen-reader users.
  const dialog = document.getElementById("card-dialog");
  if (dialog && typeof dialog.showModal === "function") {
    const title = dialog.querySelector("#detail-title");
    const kind = dialog.querySelector(".detail-kind");
    const content = dialog.querySelector(".detail-content");
    let opener;

    document.querySelectorAll("article > template[data-detail]").forEach((template) => {
      const card = template.parentElement;
      const name = card.querySelector("h3").textContent.trim().replace(/\.$/, "");
      const projectHeading = card.querySelector(".project-heading");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "detail-trigger";
      button.dataset.cursor = "VIEW";
      button.textContent = projectHeading ? "Project details" : (template.dataset.buttonLabel || "Details");
      button.setAttribute("aria-label", button.textContent + " for " + name);
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-controls", dialog.id);
      card.classList.add("has-details");
      (projectHeading || card.querySelector(".recognition-item > div") || card).append(button);

      button.addEventListener("click", () => {
        opener = button;
        title.textContent = name;
        kind.textContent = projectHeading
          ? card.querySelector(".project-number").textContent
          : template.dataset.detail + " / " + card.querySelector(".micro").textContent;
        content.replaceChildren(template.content.cloneNode(true));
        if (projectHeading) {
          content.querySelector(".detail-stack").replaceWith(card.querySelector(".tag-row").cloneNode(true));
          const repo = card.querySelector(".project-link").cloneNode(true);
          repo.removeAttribute("style"); // Omit any in-progress hover transform.
          content.append(repo);
        }
        dialog.classList.toggle("project-detail", Boolean(projectHeading));
        document.documentElement.classList.add("detail-open");
        window.__portfolioLenis?.stop();
        dialog.classList.remove("is-closing", "is-opening");
        isClosing = false;
        dialog.showModal();
        dialog.scrollTop = 0;
        // Restart the entrance sequence whenever another card opens the shared dialog.
        void dialog.offsetWidth;
        dialog.classList.add("is-opening");
      });
    });

    const reducedModalMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let isClosing = false;
    let closeTimer = null;

    const finishDialogClose = () => {
      if (!dialog.open || !isClosing) return;
      if (closeTimer !== null) window.clearTimeout(closeTimer);
      closeTimer = null;
      dialog.classList.remove("is-opening", "is-closing");
      dialog.close();
    };

    const closeDialog = () => {
      if (!dialog.open || isClosing) return;
      isClosing = true;
      dialog.classList.remove("is-opening");

      if (reducedModalMotion) {
        finishDialogClose();
        return;
      }

      // Keep the native dialog open until its exit animation has finished.
      void dialog.offsetWidth;
      dialog.classList.add("is-closing");
      closeTimer = window.setTimeout(finishDialogClose, 420);
    };

    dialog.addEventListener("animationend", (event) => {
      if (event.target !== dialog) return;
      if (event.animationName === "detail-dialog-in") {
        dialog.classList.remove("is-opening");
      } else if (event.animationName === "detail-dialog-out") {
        finishDialogClose();
      }
    });

    dialog.querySelector(".detail-close").addEventListener("click", closeDialog);
    dialog.addEventListener("cancel", (event) => {
      // Escape should use the same animated close path as the close button.
      event.preventDefault();
      closeDialog();
    });
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) closeDialog();
    });
    dialog.addEventListener("close", () => {
      if (closeTimer !== null) window.clearTimeout(closeTimer);
      closeTimer = null;
      isClosing = false;
      dialog.classList.remove("is-opening", "is-closing");
      document.documentElement.classList.remove("detail-open");
      window.__portfolioLenis?.start();
      content.replaceChildren();
      opener?.focus({ preventScroll: true });
    });
  }

  // One current section across touch, desktop and reduced-motion navigation.
  const sections = navLinks.map((link) => document.getElementById(link.hash.slice(1)));
  let activeIndex = -1;
  const updateHeader = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 24);
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const marker = Math.max(96, window.innerHeight * 0.3);
    let index = sections.length - 1;
    while (!atEnd && index > 0 && sections[index].getBoundingClientRect().top > marker) index--;
    if (index === activeIndex) return;
    activeIndex = index;
    navLinks.forEach((link, i) => {
      link.classList.toggle("is-active", i === index);
      if (i === index) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("resize", updateHeader);
  window.addEventListener("load", updateHeader, { once: true });

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  // Navigation and details do not depend on animation libraries.
  if (!gsap || !ScrollTrigger || reducedMotion) return;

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
      onEnterBack: () => revealWords(words, true, 0.5)
    });
  });

  // Direction-aware reveals for supporting text and content cards.
  // A fresh tween is created on every viewport entry so the element can
  // reveal from below on downward scroll and from above on upward scroll.
  const revealElement = (element, fromTop, delay = 0) => {
    // Keyboard users can reach a card before it crosses the reveal threshold.
    if (element.matches(":focus-within")) return;
    gsap.killTweensOf(element);
    gsap.fromTo(element,
      { y: fromTop ? -26 : 26, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.72,
        delay,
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
      if (element.matches(".has-details, a")) {
        element.addEventListener("focusin", () => {
          gsap.killTweensOf(element);
          gsap.set(element, { y: 0, autoAlpha: 1 });
        });
      } else {
        gsap.set(element, { autoAlpha: 0 });
      }
      ScrollTrigger.create({
        trigger: element,
        start: "top 91%",
        end: "bottom top",
        onEnter: () => revealElement(element, false),
        onEnterBack: () => revealElement(element, true, 0.5)
      });
    });
  });

  // Lightweight motion follows the pointer on cards with a fine pointer.
  // Full-card buttons keep their click target stable while the card lifts.
  if (finePointer) {
    gsap.utils.toArray(".expertise-card, .project-card, .timeline-item, .recognition-item, .learning-card").forEach((card) => {
      const tiltX = gsap.quickTo(card, "rotationX", { duration: 0.45, ease: "power2.out" });
      const tiltY = gsap.quickTo(card, "rotationY", { duration: 0.45, ease: "power2.out" });
      gsap.set(card, { transformPerspective: 1100, transformOrigin: "center center" });

      card.addEventListener("pointerenter", () => {
        gsap.to(card, { y: -4, duration: 0.28, ease: "power2.out", overwrite: "auto" });
      });
      card.addEventListener("pointermove", (event) => {
        if (event.target.closest("a, button")) {
          tiltX(0);
          tiltY(0);
          return;
        }
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        tiltX(-y * 1.4);
        tiltY(x * 1.4);
      });
      card.addEventListener("pointerleave", () => {
        tiltX(0);
        tiltY(0);
        gsap.to(card, { y: 0, duration: 0.38, ease: "power3.out", overwrite: "auto" });
      });
    });

    gsap.utils.toArray(".button, .quiet-link").forEach((link) => {
      link.addEventListener("pointerenter", () => gsap.to(link, { y: -2, duration: 0.2, ease: "power2.out" }));
      link.addEventListener("pointerleave", () => gsap.to(link, { y: 0, duration: 0.25, ease: "power2.out" }));
    });
  }

  // Magnetic micro-interactions on primary actions, limited to precise pointers.
  if (finePointer && !reducedMotion) {
    document.querySelectorAll(".button, .back-top").forEach((element) => {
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
