(() => {
  "use strict";

  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const menuBackdrop = document.getElementById("menu-backdrop");
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const year = document.getElementById("year");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;


  // Lightweight bilingual content layer. English is the default; Indonesian is
  // selected for Indonesian browser locales or an Indonesian device timezone.
  const languageToggle = document.getElementById("language-toggle");
  const languageLabel = languageToggle?.querySelector(".language-current");
  const translations = {
    "SKIP TO CONTENT":"LEWATI KE KONTEN",
    "HOME":"BERANDA","ABOUT":"TENTANG","EXPERTISE":"KEAHLIAN","PROJECTS":"PROYEK","JOURNEY":"PERJALANAN","LEARNING":"PEMBELAJARAN","CONTACT":"KONTAK",
    "PORTFOLIO / 2026":"PORTOFOLIO / 2026","PERSONAL PORTFOLIO / 2026":"PORTOFOLIO PRIBADI / 2026",
    "AI ENGINEERING":"AI ENGINEERING","BACKEND DEVELOPMENT":"PENGEMBANGAN BACKEND",
    "I build backend systems, connect data, and integrate AI into useful applications.":"Saya membangun sistem backend, menghubungkan data, dan mengintegrasikan AI ke dalam aplikasi yang bermanfaat.",
    "Focused on AI Engineering and Backend Development - turning complex ideas into practical, reliable systems.":"Berfokus pada AI Engineering dan Backend Development - mengubah ide kompleks menjadi sistem yang praktis dan andal.",
    "EXPLORE MY WORK":"JELAJAHI PROYEK","LET'S CONNECT":"HUBUNGI SAYA","SCROLL TO EXPLORE":"GULIR UNTUK MENJELAJAHI",
    "UHAMKA / SYSTEMS TECHNOLOGY":"UHAMKA / SISTEM TEKNOLOGI","CURRENT GPA":"IPK SAAT INI","SELECTED PROJECTS":"PROYEK PILIHAN",
    "01 / ABOUT":"01 / TENTANG","A LITTLE CONTEXT":"SEKILAS TENTANG SAYA","THE WAY I THINK":"CARA SAYA BERPIKIR",
    "BUILT ON":"DIBANGUN DENGAN","LOGIC.":"LOGIKA.","MADE TO":"DIBUAT UNTUK","MATTER.":"BERDAMPAK.",
    "I’m an Information Technology student at UHAMKA with a strong interest in backend engineering and applied AI.":"Saya mahasiswa Teknologi Informasi di UHAMKA dengan minat kuat pada rekayasa backend dan penerapan AI.",
    "I enjoy working behind the scenes: shaping data, designing services, and connecting intelligent features to solve practical problems. My experience spans Laravel applications, REST APIs, relational databases, document processing, and RAG-based AI workflows.":"Saya senang mengerjakan bagian di balik layar: mengelola data, merancang layanan, dan menghubungkan fitur cerdas untuk menyelesaikan masalah nyata. Pengalaman saya mencakup aplikasi Laravel, REST API, basis data relasional, pemrosesan dokumen, dan alur kerja AI berbasis RAG.",
    "I'm currently strengthening my Python and AI engineering foundations while continuing to build products with real users and real constraints in mind.":"Saat ini saya memperkuat dasar Python dan AI Engineering sambil terus membangun produk dengan mempertimbangkan kebutuhan pengguna dan batasan nyata.",
    "02 / EXPERTISE":"02 / KEAHLIAN","TOOLS & CAPABILITIES":"TOOLS & KEMAMPUAN","WHAT I BRING":"KONTRIBUSI YANG SAYA BAWA","TO THE TABLE.":"UNTUK TIM ANDA.",
    "A practical toolkit focused on backend systems, data foundations, and AI-powered features.":"Perangkat kerja praktis yang berfokus pada sistem backend, fondasi data, dan fitur berbasis AI.",
    "AI & DATA":"AI & DATA","AI Integration, Retrieval-Augmented Generation (RAG), document processing, and connecting AI capabilities to application workflows.":"Integrasi AI, Retrieval-Augmented Generation (RAG), pemrosesan dokumen, dan penerapan kemampuan AI ke dalam alur aplikasi.",
    "BACKEND & API":"BACKEND & API","Building application logic, service layers, API integrations, authentication flows, and backend features.":"Membangun logika aplikasi, lapisan layanan, integrasi API, alur autentikasi, dan fitur backend.",
    "DATABASE":"BASIS DATA","Relational database design, data modeling, query workflows, and managing application data consistently.":"Merancang basis data relasional, pemodelan data, alur kueri, dan pengelolaan data aplikasi secara konsisten.",
    "PROGRAMMING":"PEMROGRAMAN","Working with PHP and JavaScript, using TypeScript in modern backend workflows, and actively developing Python skills.":"Menggunakan PHP dan JavaScript, menerapkan TypeScript dalam alur backend modern, serta terus mengembangkan kemampuan Python.",
    "DEPLOYMENT & TOOLS":"DEPLOYMENT & TOOLS","Deploying and maintaining backend applications, collaborating through version control, and organizing operational data.":"Melakukan deployment dan pemeliharaan aplikasi backend, berkolaborasi melalui version control, serta mengelola data operasional.",
    "03 / SELECTED WORK":"03 / PROYEK PILIHAN","PROJECTS & CONTRIBUTIONS":"PROYEK & KONTRIBUSI","IDEAS INTO":"MENGUBAH IDE","WORKING SYSTEMS.":"MENJADI SISTEM NYATA.",
    "A selection of collaborative and independent projects. My contribution is centered on backend development, data, AI integration, and deployment.":"Pilihan proyek kolaboratif dan mandiri. Kontribusi saya berfokus pada pengembangan backend, data, integrasi AI, dan deployment.",
    "AI CAREER DEVELOPMENT PLATFORM · IN DEVELOPMENT":"PLATFORM PENGEMBANGAN KARIER AI · DALAM PENGEMBANGAN",
    "A career development platform that uses AI to support competency analysis, personalized learning roadmaps, and career opportunity discovery.":"Platform pengembangan karier yang menggunakan AI untuk mendukung analisis kompetensi, roadmap belajar personal, dan pencarian peluang karier.",
    "I'm responsible for backend development and deployment, including APIs, data management, document processing, and RAG workflows.":"Saya bertanggung jawab atas pengembangan backend dan deployment, termasuk API, pengelolaan data, pemrosesan dokumen, dan alur kerja RAG.",
    "AI-BASED COURSE RECOMMENDATION SYSTEM":"SISTEM REKOMENDASI MATA KULIAH BERBASIS AI",
    "An academic course recommendation system based on student records, transcripts, interests, and course prerequisites.":"Sistem rekomendasi mata kuliah berdasarkan data mahasiswa, transkrip, minat, dan prasyarat mata kuliah.",
    "I handled backend development and deployment: REST APIs, database management, and recommendation logic. The frontend was developed by another team member.":"Saya menangani pengembangan backend dan deployment: REST API, pengelolaan basis data, dan logika rekomendasi. Frontend dikembangkan oleh anggota tim lainnya.",
    "WEB-BASED BUSINESS MANAGEMENT APPLICATION":"APLIKASI MANAJEMEN USAHA BERBASIS WEB",
    "A web-based business management application designed to support day-to-day store operations.":"Aplikasi manajemen usaha berbasis web yang dirancang untuk mendukung operasional toko sehari-hari.",
    "My contribution includes web development, backend implementation, deployment, and application maintenance.":"Kontribusi saya meliputi pengembangan web, implementasi backend, deployment, dan pemeliharaan aplikasi.",
    "VIEW REPOSITORY":"LIHAT REPOSITORI","MORE CODE & EXPERIMENTS":"KODE & EKSPERIMEN LAINNYA",
    "04 / THE JOURNEY":"04 / PERJALANAN","EXPERIENCE · EDUCATION · RECOGNITION":"PENGALAMAN · PENDIDIKAN · PENGHARGAAN",
    "PROFESSIONAL EXPERIENCE":"PENGALAMAN PROFESIONAL","THE PATH":"PERJALANAN","SO FAR.":"SEJAUH INI.",
    "Entered and updated university data from different countries using Microsoft Excel, while helping maintain data consistency.":"Memasukkan dan memperbarui data universitas dari berbagai negara menggunakan Microsoft Excel serta membantu menjaga konsistensi data.",
    "AROUND 1 YEAR":"SEKITAR 1 TAHUN","Served customers, processed sales and payments, and supported store operations with accurate transaction records.":"Melayani pelanggan, memproses penjualan dan pembayaran, serta mendukung operasional toko dengan pencatatan transaksi yang akurat.",
    "3 MONTHS":"3 BULAN","Supported data entry and management, and helped resolve basic computer and Wi-Fi connectivity issues.":"Mendukung entri dan pengelolaan data serta membantu menangani masalah dasar komputer dan konektivitas Wi-Fi.",
    "ACADEMIC BACKGROUND":"LATAR BELAKANG PENDIDIKAN","MILESTONES & RECOGNITION":"PENCAPAIAN & PENGHARGAAN","PROGRESS IS":"KEMAJUAN ADALAH","THE PROCESS.":"BAGIAN DARI PROSES.",
    "Software Application Development category, representing the UHAMKA team.":"Kategori Pengembangan Aplikasi Perangkat Lunak, mewakili tim UHAMKA.",
    "Participated with Team CodeMu.":"Berpartisipasi bersama Tim CodeMu.","Led a five-member team in a vocational high school coding competition.":"Memimpin tim beranggotakan lima orang dalam kompetisi coding tingkat SMK.",
    "A CONSTANT PRACTICE":"KEBIASAAN YANG TERUS DIJAGA","LEARN.":"BELAJAR.","BUILD.":"BERKARYA.","REPEAT":"ULANGI",
    "05 / CONTINUOUS LEARNING":"05 / PEMBELAJARAN BERKELANJUTAN","PROGRAMS · WORKSHOPS · LANGUAGES":"PROGRAM · WORKSHOP · BAHASA",
    "ALWAYS IN":"SELALU DALAM","PROGRESS.":"PROSES.",
    "Curiosity is part of the job. These programs and activities have helped broaden my perspective across AI, product design, Web3, and technology.":"Rasa ingin tahu adalah bagian dari proses. Program dan kegiatan ini memperluas wawasan saya dalam AI, desain produk, Web3, dan teknologi.",
    "06 / CONTACT":"06 / KONTAK","LET'S START A CONVERSATION":"MARI MULAI PERCAKAPAN","OPEN TO OPPORTUNITIES":"TERBUKA UNTUK PELUANG",
    "LET'S BUILD":"MARI BANGUN","WHAT'S NEXT.":"LANGKAH BERIKUTNYA.",
    "I'm open to AI Engineering and Backend Development opportunities, meaningful collaborations, and conversations about technology.":"Saya terbuka untuk peluang berkarier di bidang AI Engineering dan Backend Development, kolaborasi yang bermakna, serta diskusi seputar teknologi.",
    "EMAIL MUNGGAR":"EMAIL MUNGGAR","EMAIL":"EMAIL","PHONE":"TELEPON","GITHUB":"GITHUB","LOCATION":"LOKASI",
    "JAKARTA, INDONESIA":"JAKARTA, INDONESIA","BACK TO TOP":"KEMBALI KE ATAS",
    "Project details":"Detail proyek","Details":"Detail","View certificate":"Lihat sertifikat",
    "My contribution":"Kontribusi saya","Technology":"Teknologi","Screenshots":"Tangkapan layar","Demo data":"Data demo",
    "Date":"Tanggal","Competition":"Kompetisi","Result":"Hasil","Project":"Proyek","Event":"Acara","Team":"Tim","Role":"Peran","Team size":"Ukuran tim","Level":"Tingkat",
    "Program":"Program","Topic":"Topik","Year":"Tahun","Topics":"Topik","Tools":"Tools","Competency score":"Skor kompetensi","Track":"Bidang","Organizer":"Penyelenggara","Host":"Tuan rumah","Focus":"Fokus","Duration":"Durasi",
    "PUBLIC PREVIEW / WATERMARKED COPY":"PRATINJAU PUBLIK / SALINAN BER-WATERMARK",
    "PARTICIPATION CERTIFICATE / WATERMARKED COPY":"SERTIFIKAT PARTISIPASI / SALINAN BER-WATERMARK",
    "BOOTCAMP COMPETENCY OUTCOMES / WATERMARKED COPY":"HASIL KOMPETENSI BOOTCAMP / SALINAN BER-WATERMARK",
    "WEBINAR CERTIFICATE / WATERMARKED COPY":"SERTIFIKAT WEBINAR / SALINAN BER-WATERMARK",
    "FLUENT":"FASIH","INTERMEDIATE":"MENENGAH",
    "MUNGGAR.FAJARM@UHAMKA.AC.ID":"MUNGGAR.FAJARM@UHAMKA.AC.ID"
  };
  const translationEntries = Object.entries(translations);
  let languageScrambleFrame = 0;
  let activeScrambleRecords = [];

  // Animate only the text nodes whose language actually changes. Each node
  // keeps its final translated value and resolves from scrambled glyphs.
  const runTextScramble = (records) => {
    if (!records.length || reducedMotion) {
      records.forEach(({ node, target }) => { node.nodeValue = target; });
      return;
    }

    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    const startedAt = performance.now();
    const updateInterval = 46; // Stable glyph cadence prevents harsh 60fps flicker.
    const staggerStep = records.length > 1 ? Math.min(2.2, 280 / records.length) : 0;
    let lastGlyphUpdate = 0;
    activeScrambleRecords = records;

    const frame = (now) => {
      const elapsed = now - startedAt;
      const shouldRefreshGlyphs = now - lastGlyphUpdate >= updateInterval;
      let pending = false;

      if (shouldRefreshGlyphs) lastGlyphUpdate = now;

      records.forEach((record, recordIndex) => {
        const startDelay = Math.min(280, recordIndex * staggerStep);
        const localTime = elapsed - startDelay;

        if (localTime <= 0) {
          pending = true;
          return;
        }

        const progress = Math.min(1, localTime / record.duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const chars = record.targetChars;
        const revealCount = Math.floor(eased * chars.length);

        // Do not regenerate random glyphs on every display frame. The glyphs
        // stay steady briefly, then resolve progressively into the target.
        if (shouldRefreshGlyphs || progress >= 1) {
          let output = "";
          for (let i = 0; i < chars.length; i++) {
            const character = chars[i];
            if (i < revealCount || !/[\\p{L}\\p{N}]/u.test(character)) {
              output += character;
            } else {
              const isLower = character === character.toLocaleLowerCase();
              const glyphs = isLower ? alphabet.toLowerCase() : alphabet;
              output += glyphs[Math.floor(Math.random() * glyphs.length)];
            }
          }
          record.node.nodeValue = output;
        }

        if (progress < 1) pending = true;
        else record.node.nodeValue = record.target;
      });

      if (pending) {
        languageScrambleFrame = requestAnimationFrame(frame);
      } else {
        languageScrambleFrame = 0;
        activeScrambleRecords = [];
        document.documentElement.classList.remove("language-transitioning");
      }
    };

    document.documentElement.classList.add("language-transitioning");
    languageScrambleFrame = requestAnimationFrame(frame);
  };

  const applyLanguage = (language, animate = false) => {
    const lang = language === "id" ? "id" : "en";

    // Finish any previous transition before calculating the next target.
    if (languageScrambleFrame) {
      cancelAnimationFrame(languageScrambleFrame);
      activeScrambleRecords.forEach(({ node, target }) => { node.nodeValue = target; });
      languageScrambleFrame = 0;
      activeScrambleRecords = [];
      document.documentElement.classList.remove("language-transitioning");
    }

    document.documentElement.lang = lang;
    document.documentElement.dataset.language = lang;
    document.title = "Munggar Fajar Muharram - AI Engineer / Backend Developer";

    const changedText = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const original = node.nodeValue;
      if (!original.trim()) continue;

      let translated = original;
      translationEntries.forEach(([english, indonesian]) => {
        if (lang === "id") translated = translated.split(english).join(indonesian);
        else translated = translated.split(indonesian).join(english);
      });

      if (translated !== original) {
        if (animate && !reducedMotion) {
          const targetChars = Array.from(translated);
          node.nodeValue = targetChars.map((character) =>
            /[\p{L}\p{N}]/u.test(character)
              ? alphabetScrambleCharacter(character)
              : character
          ).join("");
          changedText.push({
            node,
            target: translated,
            targetChars,
            duration: Math.min(1050, Math.max(640, 560 + targetChars.length * 7))
          });
        } else {
          node.nodeValue = translated;
        }
      }
    }

    document.querySelectorAll("[aria-label], [title], img[alt], [data-detail], [data-button-label]").forEach((element) => {
      ["aria-label", "title", "alt", "data-detail", "data-button-label"].forEach((attribute) => {
        const value = element.getAttribute(attribute);
        if (!value) return;
        let translated = value;
        translationEntries.forEach(([english, indonesian]) => {
          if (lang === "id") translated = translated.split(english).join(indonesian);
          else translated = translated.split(indonesian).join(english);
        });
        if (translated !== value) element.setAttribute(attribute, translated);
      });
    });

    if (languageLabel) languageLabel.textContent = lang.toUpperCase();
    languageToggle?.setAttribute("aria-pressed", String(lang === "id"));
    try { localStorage.setItem("portfolio-language", lang); } catch (_) {}

    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = lang === "id"
      ? "Portofolio Munggar Fajar Muharram - AI Engineering dan Backend Development."
      : "Munggar Fajar Muharram - AI Engineering and Backend Development portfolio.";

    if (animate) runTextScramble(changedText);
  };

  // A reusable glyph helper keeps the initial scramble state lightweight.
  function alphabetScrambleCharacter(character = "A") {
    const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    const isLower = character === character.toLocaleLowerCase();
    const alphabet = (isLower ? letters.toLowerCase() : letters) + "23456789";
    return alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  const detectLanguage = () => {
    const stored = (() => { try { return localStorage.getItem("portfolio-language"); } catch (_) { return null; } })();
    if (stored === "id" || stored === "en") return stored;
    const locale = (navigator.languages?.[0] || navigator.language || "").toLowerCase();
    const timezone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (_) { return ""; } })();
    return locale.startsWith("id") || timezone === "Asia/Jakarta" ? "id" : "en";
  };
  languageToggle?.addEventListener("click", () => {
    applyLanguage(document.documentElement.lang === "id" ? "en" : "id", true);
  });
  applyLanguage(detectLanguage());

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
          ringX += (pointerX - ringX) * 0.22;
          ringY += (pointerY - ringY) * 0.22;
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
      closeTimer = window.setTimeout(finishDialogClose, 560);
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
        duration: 1.22,
        smoothWheel: true,
        wheelMultiplier: 0.82,
        touchMultiplier: 1.05,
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
        duration: 0.9,
        stagger: { each: 0.06, from: fromTop ? "end" : "start" },
        ease: "power3.out",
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
        duration: 0.84,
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
    // Stable pointer tracking for the portrait: map the full image area into a
    // normalized coordinate space, then ease every visual property toward it.
    const portrait = document.querySelector(".hero-portrait");
    const portraitFrame = portrait?.querySelector(".portrait-frame");
    const portraitImage = portraitFrame?.querySelector("img");

    if (portrait && portraitFrame && portraitImage) {
      gsap.set(portraitImage, {
        transformPerspective: 1000,
        transformOrigin: "center 62%",
        transformStyle: "preserve-3d",
        force3D: true
      });

      const easing = "power3.out";
      const tiltX = gsap.quickTo(portraitImage, "rotationX", { duration: 0.3, ease: easing });
      const tiltY = gsap.quickTo(portraitImage, "rotationY", { duration: 0.3, ease: easing });
      const moveX = gsap.quickTo(portraitImage, "x", { duration: 0.32, ease: easing });
      const moveY = gsap.quickTo(portraitImage, "y", { duration: 0.32, ease: easing });
      const scale = gsap.quickTo(portraitImage, "scale", { duration: 0.38, ease: easing });

      const lighting = { offsetX: 0, offsetY: 0, pointX: 50, pointY: 34 };
      const writeLighting = () => {
        portraitFrame.style.setProperty("--portrait-glow-x", `${lighting.offsetX.toFixed(2)}px`);
        portraitFrame.style.setProperty("--portrait-glow-y", `${lighting.offsetY.toFixed(2)}px`);
        portraitFrame.style.setProperty("--portrait-light-x", `${lighting.pointX.toFixed(2)}%`);
        portraitFrame.style.setProperty("--portrait-light-y", `${lighting.pointY.toFixed(2)}%`);
      };
      const glowX = gsap.quickTo(lighting, "offsetX", { duration: 0.34, ease: easing, onUpdate: writeLighting });
      const glowY = gsap.quickTo(lighting, "offsetY", { duration: 0.34, ease: easing, onUpdate: writeLighting });
      const lightX = gsap.quickTo(lighting, "pointX", { duration: 0.28, ease: easing, onUpdate: writeLighting });
      const lightY = gsap.quickTo(lighting, "pointY", { duration: 0.28, ease: easing, onUpdate: writeLighting });

      let pointerInside = false;
      let lastPointer = null;
      let scrollFrame = 0;

      const updateFromPointer = (event) => {
        if (!event || (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen")) return;
        const rect = portraitFrame.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        lastPointer = { x: event.clientX, y: event.clientY };
        const rawX = (event.clientX - rect.left) / rect.width;
        const rawY = (event.clientY - rect.top) / rect.height;
        // Clamp the full pointer range so the tilt and lighting never jump at edges.
        const x = Math.max(-1, Math.min(1, rawX * 2 - 1));
        const y = Math.max(-1, Math.min(1, rawY * 2 - 1));

        if (!pointerInside) {
          pointerInside = true;
          portrait.classList.add("is-pointer-active");
        }

        tiltX(-y * 6.5);
        tiltY(x * 7.5);
        moveX(x * 8);
        moveY(-4 + y * 5);
        scale(1.025);

        glowX(x * 10);
        glowY(y * 8);
        lightX(50 + x * 20);
        lightY(34 + y * 22);
      };

      const resetPointerEffect = () => {
        if (!pointerInside) return;
        pointerInside = false;
        lastPointer = null;
        portrait.classList.remove("is-pointer-active");

        tiltX(0);
        tiltY(0);
        moveX(0);
        moveY(0);
        scale(1);
        glowX(0);
        glowY(0);
        lightX(50);
        lightY(34);
      };

      // pointerenter seeds immediately; pointermove tracks every position,
      // including when the cursor crosses the image, labels, or frame overlay.
      portraitFrame.addEventListener("pointerenter", updateFromPointer);
      portraitFrame.addEventListener("pointermove", updateFromPointer);
      portraitFrame.addEventListener("pointerleave", resetPointerEffect);
      portraitFrame.addEventListener("pointercancel", resetPointerEffect);
      window.addEventListener("blur", resetPointerEffect);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) resetPointerEffect();
      });
      window.addEventListener("resize", () => {
        if (pointerInside && lastPointer) {
          updateFromPointer({ clientX: lastPointer.x, clientY: lastPointer.y, pointerType: "mouse" });
        }
      });
      window.addEventListener("scroll", () => {
        if (!pointerInside || !lastPointer || scrollFrame) return;
        scrollFrame = requestAnimationFrame(() => {
          scrollFrame = 0;
          if (pointerInside && lastPointer) {
            updateFromPointer({ clientX: lastPointer.x, clientY: lastPointer.y, pointerType: "mouse" });
          }
        });
      }, { passive: true });
    }

    gsap.utils.toArray(".expertise-card, .project-card, .timeline-item, .recognition-item, .learning-card").forEach((card) => {
      const tiltX = gsap.quickTo(card, "rotationX", { duration: 0.58, ease: "power3.out" });
      const tiltY = gsap.quickTo(card, "rotationY", { duration: 0.58, ease: "power3.out" });
      gsap.set(card, { transformPerspective: 1100, transformOrigin: "center center" });

      card.addEventListener("pointerenter", () => {
        gsap.to(card, { y: -4, duration: 0.38, ease: "power3.out", overwrite: "auto" });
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
        gsap.to(card, { y: 0, duration: 0.52, ease: "power3.out", overwrite: "auto" });
      });
    });

    gsap.utils.toArray(".button, .quiet-link").forEach((link) => {
      link.addEventListener("pointerenter", () => gsap.to(link, { y: -2, duration: 0.32, ease: "power3.out", overwrite: "auto" }));
      link.addEventListener("pointerleave", () => gsap.to(link, { y: 0, duration: 0.42, ease: "power3.out", overwrite: "auto" }));
    });
  }

  // Magnetic micro-interactions on primary actions, limited to precise pointers.
  if (finePointer && !reducedMotion) {
    document.querySelectorAll(".button, .back-top").forEach((element) => {
      const moveX = gsap.quickTo(element, "x", { duration: 0.42, ease: "power3.out" });
      const moveY = gsap.quickTo(element, "y", { duration: 0.42, ease: "power3.out" });
      element.addEventListener("pointermove", (event) => {
        const rect = element.getBoundingClientRect();
        const dx = (event.clientX - rect.left - rect.width / 2) * 0.08;
        const dy = (event.clientY - rect.top - rect.height / 2) * 0.12;
        moveX(dx);
        moveY(dy - 2);
      });
      element.addEventListener("pointerleave", () => {
        moveX(0);
        moveY(0);
      });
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
