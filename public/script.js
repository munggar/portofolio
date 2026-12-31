(() => {
  "use strict";

  const stack = document.getElementById("book-stack");
  const viewport = document.getElementById("book-viewport");
  const pages = [...document.querySelectorAll(".book-page")];
  const chapterLinks = [...document.querySelectorAll(".chapter-link")];
  const previousButton = document.getElementById("previous-page");
  const nextButton = document.getElementById("next-page");
  const pageNumber = document.getElementById("page-number");
  const pageTotal = document.getElementById("page-total");
  const progressFill = document.getElementById("page-progress-fill");
  const status = document.getElementById("screen-reader-status");
  const hardware = document.getElementById("binder-hardware");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gsap = window.gsap || null;
  const holePositions = [14, 28.4, 42.8, 57.2, 71.6, 86];
  let activePage = Math.max(0, pages.findIndex((page) => page.classList.contains("is-active")));
  let animating = false;
  let wheelDistance = 0;
  let wheelResetTimer = null;
  let touchStart = null;

  if (!pages.length || !stack || !viewport) return;

  if (pageTotal) pageTotal.textContent = String(pages.length).padStart(2, "0");

  // The holes are cut into every sheet; the steel rings sit above the paper stack.
  pages.forEach((page) => {
    const paper = page.querySelector(".sheet-paper");
    if (!paper) return;
    holePositions.forEach((position) => {
      ["left", "right"].forEach((side) => {
        const hole = document.createElement("span");
        hole.className = "paper-hole " + side;
        hole.style.setProperty("--hole-y", position + "%");
        hole.setAttribute("aria-hidden", "true");
        paper.appendChild(hole);
      });
    });
  });

  if (hardware) {
    holePositions.forEach((position) => {
      const ring = document.createElement("span");
      ring.className = "binder-ring";
      ring.style.top = position + "%";
      hardware.appendChild(ring);
    });
  }

  const updateInterface = () => {
    if (pageNumber) pageNumber.textContent = String(activePage + 1).padStart(2, "0");
    if (progressFill) {
      progressFill.style.transform = "scaleX(" + ((activePage + 1) / pages.length) + ")";
    }
    if (previousButton) previousButton.disabled = activePage === 0 || animating;
    if (nextButton) nextButton.disabled = activePage === pages.length - 1 || animating;

    let activeChapter = 0;
    chapterLinks.forEach((link) => {
      const target = Number(link.dataset.page || 0);
      if (target <= activePage && target >= Number(chapterLinks[activeChapter]?.dataset.page || 0)) {
        activeChapter = chapterLinks.indexOf(link);
      }
    });
    chapterLinks.forEach((link, index) => link.classList.toggle("is-active", index === activeChapter));
  };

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
          return;
        }
        const mask = document.createElement("span");
        const word = document.createElement("span");
        mask.className = "word-mask";
        word.className = "word-inner";
        word.textContent = token;
        mask.appendChild(word);
        fragment.appendChild(mask);
      });
      node.parentNode.replaceChild(fragment, node);
    });

    element.dataset.wordsReady = "true";
    return [...element.querySelectorAll(".word-inner")];
  };

  const revealPage = (page) => {
    if (!gsap || reducedMotion) return;

    const headings = [...page.querySelectorAll(".reveal-title")];
    headings.forEach((heading) => {
      const words = splitWords(heading);
      if (!words.length) return;
      gsap.fromTo(words,
        { yPercent: 112, autoAlpha: 0, rotateZ: 2 },
        {
          yPercent: 0,
          autoAlpha: 1,
          rotateZ: 0,
          duration: .72,
          stagger: .045,
          ease: "power4.out",
          overwrite: true
        }
      );
    });

    const rows = [...page.querySelectorAll(
      ".skill-row, .timeline-item, .award-row, .cert-row, .education-row, .contact-details > a, .project-aside-mark, .stat-strip > div"
    )];
    if (rows.length) {
      gsap.fromTo(rows,
        { y: 15, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: .48,
          stagger: .055,
          delay: .12,
          ease: "power2.out",
          overwrite: true
        }
      );
    }
  };

  // Automatically fit dense page content inside the visible sheet.
  // The fit is recalculated only for the active page and after viewport changes.
  let fitFrame = 0;
  const fitPage = (page) => {
    const columns = page?.querySelector(".paper-columns");
    if (!columns) return;

    columns.style.setProperty("--page-fit", "1");
    window.cancelAnimationFrame(fitFrame);
    fitFrame = window.requestAnimationFrame(() => {
      const columnsRect = columns.getBoundingClientRect();
      if (!columnsRect.height || !columnsRect.width) return;

      let requiredHeight = columnsRect.height;
      let requiredWidth = columnsRect.width;

      columns.querySelectorAll(".paper-column").forEach((column) => {
        const rect = column.getBoundingClientRect();
        if (!rect.height || !rect.width) return;

        requiredHeight = Math.max(requiredHeight, column.scrollHeight);
        requiredWidth = Math.max(requiredWidth, column.scrollWidth);

        // Include descendants whose visual bounds extend outside their flex column.
        column.querySelectorAll("*").forEach((element) => {
          const childRect = element.getBoundingClientRect();
          requiredHeight = Math.max(requiredHeight, childRect.bottom - columnsRect.top);
          requiredWidth = Math.max(requiredWidth, childRect.right - columnsRect.left);
        });
      });

      const heightFit = columnsRect.height / Math.max(columnsRect.height, requiredHeight);
      const widthFit = columnsRect.width / Math.max(columnsRect.width, requiredWidth);
      const fit = Math.max(0.68, Math.min(1, heightFit, widthFit) * 0.985);
      columns.style.setProperty("--page-fit", fit.toFixed(3));
    });
  };

  const setActivePage = (index) => {
    pages.forEach((page, pageIndex) => {
      const isActive = pageIndex === index;
      page.hidden = !isActive;
      page.classList.toggle("is-active", isActive);
      page.setAttribute("aria-hidden", String(!isActive));
    });
    activePage = index;
    const title = pages[index].dataset.title || ("Page " + (index + 1));
    if (status) status.textContent = "Page " + (index + 1) + " of " + pages.length + ": " + title;
    revealPage(pages[index]);
    updateInterface();
    fitPage(pages[index]);
  };

  const createFlip = (fromPage, toPage, direction) => {
    const leaf = document.createElement("div");
    leaf.className = "flip-leaf is-turning";

    const front = document.createElement("div");
    front.className = "flip-face flip-front";
    front.appendChild(fromPage.querySelector(".sheet-paper").cloneNode(true));

    const back = document.createElement("div");
    back.className = "flip-face flip-back";
    back.appendChild(toPage.querySelector(".sheet-paper").cloneNode(true));

    leaf.append(front, back);
    stack.appendChild(leaf);
    return leaf;
  };

  const turnTo = (target) => {
    if (animating || target < 0 || target >= pages.length || target === activePage) return;

    const fromPage = pages[activePage];
    const toPage = pages[target];
    const direction = target > activePage ? 1 : -1;
    const oldIndex = activePage;
    animating = true;
    updateInterface();

    if (!gsap || reducedMotion) {
      setActivePage(target);
      animating = false;
      updateInterface();
      return;
    }

    const leaf = createFlip(fromPage, toPage, direction);
    gsap.set(leaf, {
      rotationY: 0,
      transformPerspective: window.innerWidth < 640 ? 1200 : 2200,
      transformOrigin: "50% 50%",
      force3D: true
    });

    const duration = window.innerWidth < 640 ? .72 : 1.08;
    gsap.to(leaf, {
      rotationY: direction > 0 ? -180 : 180,
      duration,
      ease: "power3.inOut",
      onUpdate: () => {
        const progress = Math.abs(gsap.getProperty(leaf, "rotationY")) / 180;
        leaf.style.setProperty("--turn-progress", String(progress));
      },
      onComplete: () => {
        leaf.remove();
        setActivePage(target);
        animating = false;
        updateInterface();
        if (oldIndex === target) return;
      }
    });
  };

  previousButton?.addEventListener("click", () => turnTo(activePage - 1));
  nextButton?.addEventListener("click", () => turnTo(activePage + 1));
  chapterLinks.forEach((link) => {
    link.addEventListener("click", () => turnTo(Number(link.dataset.page || 0)));
  });
  document.querySelectorAll(".wordmark[data-page]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      turnTo(Number(link.dataset.page || 0));
    });
  });

  // One wheel gesture = one physical page turn. Native document scrolling stays locked.
  window.addEventListener("wheel", (event) => {
    event.preventDefault();
    if (animating) return;

    const unit = event.deltaMode === 1 ? 18 : (event.deltaMode === 2 ? window.innerHeight : 1);
    wheelDistance += event.deltaY * unit;
    window.clearTimeout(wheelResetTimer);
    wheelResetTimer = window.setTimeout(() => { wheelDistance = 0; }, 140);

    if (Math.abs(wheelDistance) >= 54) {
      const direction = wheelDistance > 0 ? 1 : -1;
      wheelDistance = 0;
      turnTo(activePage + direction);
    }
  }, { passive: false });

  // Touch screens use a vertical or horizontal swipe as the page-turn gesture.
  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || event.target.closest("a, button")) return;
    touchStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }, { passive: true });

  viewport.addEventListener("pointerup", (event) => {
    if (!touchStart || event.pointerId !== touchStart.id || animating) {
      touchStart = null;
      return;
    }
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    const horizontal = Math.abs(dx) > Math.abs(dy);
    const distance = horizontal ? dx : dy;
    if (Math.abs(distance) < 42) return;
    const next = horizontal ? distance < 0 : distance < 0;
    turnTo(activePage + (next ? 1 : -1));
  }, { passive: true });

  viewport.addEventListener("pointercancel", () => { touchStart = null; }, { passive: true });

  // Keyboard navigation is useful when presenting the portfolio on a laptop.
  document.addEventListener("keydown", (event) => {
    const key = event.key;
    if (["ArrowDown", "ArrowRight", "PageDown", " "].includes(key)) {
      event.preventDefault();
      turnTo(activePage + 1);
    } else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(key)) {
      event.preventDefault();
      turnTo(activePage - 1);
    } else if (key === "Home") {
      event.preventDefault();
      turnTo(0);
    } else if (key === "End") {
      event.preventDefault();
      turnTo(pages.length - 1);
    }
  });

  // Gentle paper lift on desktop; disabled for touch and coarse pointers.
  if (gsap && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".book-page .project-link, .book-page .ink-button").forEach((link) => {
      link.addEventListener("pointerenter", () => gsap.to(link, { y: -2, duration: .2, ease: "power2.out" }));
      link.addEventListener("pointerleave", () => gsap.to(link, { y: 0, duration: .25, ease: "power2.out" }));
    });
  }

  setActivePage(activePage);
  updateInterface();

  // Do not let browser history or anchor defaults re-enable long-page scrolling.
  window.addEventListener("resize", () => {
    if (animating) return;
    updateInterface();
    fitPage(pages[activePage]);
  });
  window.addEventListener("orientationchange", () => {
    window.setTimeout(() => fitPage(pages[activePage]), 180);
  });
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => fitPage(pages[activePage]));
  }
  pages.forEach((page) => {
    page.querySelectorAll("img").forEach((image) => {
      if (!image.complete) image.addEventListener("load", () => {
        if (page === pages[activePage]) fitPage(page);
      }, { once: true });
    });
  });
})();