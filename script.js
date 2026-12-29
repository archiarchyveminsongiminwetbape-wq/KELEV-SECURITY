const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const languageButtons = document.querySelectorAll("[data-language]");
const heroVisual = document.querySelector(".hero-visual");
const reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointerPreference = window.matchMedia("(pointer: fine)");
const coarsePointerPreference = window.matchMedia("(pointer: coarse)");
const interactiveSurfaces = document.querySelectorAll(
  ".audience-card, .service-card, .confidence-card, .process-grid li, .faq-list details, .legal-copy p, .privacy-copy p, .trust-grid > div, .recruitment-docs li, .phone-link, .quote-form, .location-map"
);

function updateHeroTilt(event) {
  if (!heroVisual) return;
  const bounds = heroVisual.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  heroVisual.style.setProperty("--tilt-x", `${-y * 10}deg`);
  heroVisual.style.setProperty("--tilt-y", `${x * 14}deg`);
  heroVisual.style.setProperty("--scene-x", `${(x + 0.5) * 100}%`);
  heroVisual.style.setProperty("--scene-y", `${(y + 0.5) * 100}%`);
}

function resetHeroTilt() {
  heroVisual?.style.removeProperty("--tilt-x");
  heroVisual?.style.removeProperty("--tilt-y");
  heroVisual?.style.removeProperty("--scene-x");
  heroVisual?.style.removeProperty("--scene-y");
  heroVisual?.classList.remove("touch-active");
}

if (finePointerPreference.matches && !reducedMotionPreference.matches) {
  window.addEventListener("mousemove", (event) => {
    document.body.classList.add("guard-light");
    document.body.style.setProperty("--cursor-x", `${event.clientX}px`);
    document.body.style.setProperty("--cursor-y", `${event.clientY}px`);
    document.body.style.setProperty("--light-x", `${event.clientX}px`);
  });

  document.documentElement.addEventListener("mouseleave", () => {
    document.body.classList.remove("guard-light");
  });

  heroVisual?.addEventListener("pointermove", updateHeroTilt);
  heroVisual?.addEventListener("pointerleave", resetHeroTilt);

  interactiveSurfaces.forEach((surface) => {
    surface.addEventListener("pointermove", (event) => {
      const bounds = surface.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      surface.style.setProperty("--card-tilt-x", `${(0.5 - y) * 9}deg`);
      surface.style.setProperty("--card-tilt-y", `${(x - 0.5) * 12}deg`);
      surface.style.setProperty("--shine-x", `${x * 100}%`);
      surface.style.setProperty("--shine-y", `${y * 100}%`);
    });

    surface.addEventListener("pointerleave", () => {
      surface.style.removeProperty("--card-tilt-x");
      surface.style.removeProperty("--card-tilt-y");
      surface.style.removeProperty("--shine-x");
      surface.style.removeProperty("--shine-y");
    });
  });
}

if (coarsePointerPreference.matches && !reducedMotionPreference.matches) {
  let heroResetTimer = 0;
  heroVisual?.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
    window.clearTimeout(heroResetTimer);
    heroVisual.classList.add("touch-active");
    updateHeroTilt(event);
  });
  heroVisual?.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || event.pointerType === "pen") {
      heroVisual.classList.add("touch-active");
      updateHeroTilt(event);
    }
  });
  heroVisual?.addEventListener("pointerup", (event) => {
    if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
    window.clearTimeout(heroResetTimer);
    heroResetTimer = window.setTimeout(resetHeroTilt, 650);
  });
  heroVisual?.addEventListener("pointercancel", () => {
    window.clearTimeout(heroResetTimer);
    resetHeroTilt();
  });

  const touchResetTimers = new WeakMap();
  function clearSurfaceReset(surface) {
    const timer = touchResetTimers.get(surface);
    if (timer) window.clearTimeout(timer);
    touchResetTimers.delete(surface);
  }

  function updateSurfaceTilt(event) {
    const surface = event.currentTarget;
    const bounds = surface.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    surface.style.setProperty("--card-tilt-x", `${(0.5 - y) * 7}deg`);
    surface.style.setProperty("--card-tilt-y", `${(x - 0.5) * 9}deg`);
    surface.style.setProperty("--shine-x", `${x * 100}%`);
    surface.style.setProperty("--shine-y", `${y * 100}%`);
    surface.classList.add("touch-active");
  }

  function clearSurfaceTilt(surface) {
    surface.classList.remove("touch-active");
    surface.style.removeProperty("--card-tilt-x");
    surface.style.removeProperty("--card-tilt-y");
    surface.style.removeProperty("--shine-x");
    surface.style.removeProperty("--shine-y");
  }

  interactiveSurfaces.forEach((surface) => {
    surface.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
      clearSurfaceReset(surface);
      updateSurfaceTilt(event);
    });
    surface.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch" || event.pointerType === "pen") updateSurfaceTilt(event);
    });
    surface.addEventListener("pointerup", (event) => {
      if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
      clearSurfaceReset(surface);
      touchResetTimers.set(surface, window.setTimeout(() => clearSurfaceTilt(surface), 500));
    });
    surface.addEventListener("pointercancel", () => {
      clearSurfaceReset(surface);
      clearSurfaceTilt(surface);
    });
  });
}

document.querySelectorAll(".starfield").forEach((canvas) => {
  const context = canvas.getContext("2d");
  if (!context) {
    console.warn("Kelev starfield could not initialize because Canvas 2D is unavailable.");
    return;
  }

  const section = canvas.parentElement;
  let width = 0;
  let height = 0;
  let stars = [];
  let animationFrame = 0;
  let lastFrameTime = 0;
  let isVisible = false;

  function drawStars(delta = 0, time = 0) {
    context.clearRect(0, 0, width, height);
    stars.forEach((star) => {
      if (delta) {
        star.y += star.speed * delta;
        star.x += star.drift * delta;
        if (star.y > height + 8) {
          star.y = -8;
          star.x = Math.random() * width;
        }
        if (star.x < -8) star.x = width + 8;
        if (star.x > width + 8) star.x = -8;
      }

      const twinkle = .72 + Math.sin(star.phase + time * .002) * .28;
      const radius = .5 + star.depth * 1.45;
      const trail = radius * (2 + star.depth * 4);
      context.globalAlpha = (.2 + star.depth * .62) * twinkle;
      context.strokeStyle = "#e2bd70";
      context.lineWidth = .4 + star.depth * .65;
      context.beginPath();
      context.moveTo(star.x - star.drift * trail, star.y - trail);
      context.lineTo(star.x, star.y);
      context.stroke();

      context.fillStyle = "#f4d58c";
      context.shadowColor = "#d3a23c";
      context.shadowBlur = star.depth * 5;
      context.beginPath();
      context.moveTo(star.x, star.y - radius * 1.8);
      context.lineTo(star.x + radius * .4, star.y - radius * .4);
      context.lineTo(star.x + radius * 1.8, star.y);
      context.lineTo(star.x + radius * .4, star.y + radius * .4);
      context.lineTo(star.x, star.y + radius * 1.8);
      context.lineTo(star.x - radius * .4, star.y + radius * .4);
      context.lineTo(star.x - radius * 1.8, star.y);
      context.lineTo(star.x - radius * .4, star.y - radius * .4);
      context.closePath();
      context.fill();
    });
    context.globalAlpha = 1;
    context.shadowBlur = 0;
  }

  function resizeStarfield() {
    width = section.clientWidth;
    height = section.clientHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const count = Math.max(14, Math.round(width / (width < 600 ? 24 : 30)));
    stars = Array.from({ length: count }, () => {
      const depth = .18 + Math.random() * .82;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        depth,
        speed: .3 + depth * 1.2,
        drift: (Math.random() - .5) * .16,
        phase: Math.random() * Math.PI * 2
      };
    });
    drawStars(0, performance.now());
  }

  function animateStars(time) {
    animationFrame = 0;
    if (!isVisible || document.hidden || reducedMotionPreference.matches) return;
    if (time - lastFrameTime >= 33) {
      const delta = lastFrameTime ? Math.min((time - lastFrameTime) / 16.67, 2) : 1;
      drawStars(delta, time);
      lastFrameTime = time;
    }
    animationFrame = requestAnimationFrame(animateStars);
  }

  function updateStarfield() {
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }
    if (isVisible && !document.hidden && !reducedMotionPreference.matches) {
      lastFrameTime = 0;
      animationFrame = requestAnimationFrame(animateStars);
    } else {
      drawStars(0, performance.now());
    }
  }

  resizeStarfield();
  new ResizeObserver(resizeStarfield).observe(section);
  new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    updateStarfield();
  }).observe(section);
  reducedMotionPreference.addEventListener("change", updateStarfield);
  document.addEventListener("visibilitychange", updateStarfield);
});

const translations = {
  en: {
    "title": "Kelev Security | Private Security Services in Cameroon",
    "meta-description": "Kelev Security provides professional guarding and private security for businesses, residences, construction sites and events across Cameroon.",
    ".main-nav a[href='#services']": "Services",
    ".main-nav a[href='#engagement']": "About",
    ".main-nav a[href='#confiance']": "Trust",
    ".main-nav a[href='#faq']": "FAQ",
    ".main-nav a[href='#recrutement']": "Careers",
    ".main-nav a[href='#contact']:not(.nav-cta)": "Contact",
    ".nav-cta": "Request a quote",
    ".hero .eyebrow": "DETECTION . PROTECTION . DEFENSE",
    ".hero h1": "Protect what matters <em>most.</em>",
    ".hero-text": "Reliable security solutions tailored to your operations and events, available in cities throughout Cameroon.",
    ".hero-actions .button-gold": "Get a quote",
    ".hero-actions .text-link": "Explore our services",
    ".availability": "Fast response",
    ".skip-link": "Skip to content",
    ".metric-card strong": "24/7",
    ".metric-card span": "Availability by mission",
    ".trust-grid div:nth-child(1) strong": "Tailored",
    ".trust-grid div:nth-child(1) span": "Every mission is assessed",
    ".trust-grid div:nth-child(2) strong": "Professional",
    ".trust-grid div:nth-child(2) span": "Qualified and supervised officers",
    ".trust-grid div:nth-child(3) strong": "Responsive",
    ".trust-grid div:nth-child(3) span": "Fast assessment of your needs",
    "#public .eyebrow": "Your situation",
    "#public h2": "An answer tailored to every need.",
    "#public .section-heading > p": "Choose your situation to reach the most suitable contact channel.",
    ".audience-card:nth-child(1) > span": "Businesses & construction sites",
    ".audience-card:nth-child(1) h3": "Reliability and monitoring",
    ".audience-card:nth-child(1) p": "Companies, shops and construction sites need a structured service and clear communication.",
    ".audience-card:nth-child(1) a": "Request a quote",
    ".audience-card:nth-child(2) > span": "Private clients & residences",
    ".audience-card:nth-child(2) h3": "Trust and discretion",
    ".audience-card:nth-child(2) p": "Attentive, confidential support adapted to your environment.",
    ".audience-card:nth-child(2) a": "Contact on WhatsApp",
    ".audience-card:nth-child(3) > span": "Event organisers",
    ".audience-card:nth-child(3) h3": "Fast availability",
    ".audience-card:nth-child(3) p": "Planning for access, visitor flows and the required measures to secure your event.",
    ".audience-card:nth-child(3) a": "Call",
    "#services .eyebrow": "Our expertise",
    "#services h2": "Protection adapted to every situation.",
    "#services .section-heading > p": "We assess your risks to build an effective, discreet service that fits your constraints.",
    ".service-card:nth-child(1) h3": "Business security",
    ".service-card:nth-child(1) p": "Monitoring, patrols, access control and protection of business premises.",
    ".service-card:nth-child(2) h3": "Residential security",
    ".service-card:nth-child(2) p": "Reception, access monitoring and discreet protection of buildings and residences.",
    ".service-card:nth-child(3) h3": "Event security",
    ".service-card:nth-child(3) p": "Screening, crowd management and protection of private or professional events.",
    ".service-card a": "Learn more",
    "#engagement .eyebrow": "About Kelev",
    "#engagement h2": "Rigour first, vigilance always.",
    "#engagement .engagement-copy > p:not(.eyebrow)": "Kelev Security is a private security company focused on trust, discretion and efficiency. Every mission begins with a clear understanding of your environment and objectives.",
    "#engagement .check-list li:nth-child(1)": "<span>✓</span> Prior needs assessment",
    "#engagement .check-list li:nth-child(2)": "<span>✓</span> Service adapted to your activity",
    "#engagement .check-list li:nth-child(3)": "<span>✓</span> Monitoring, control and reporting",
    "#engagement .engagement-copy .button": "Discuss your project",
    ".process-section .eyebrow": "Our mission, step by step",
    ".process-heading h2": "Simple. Direct. Structured.",
    ".process-grid li:nth-child(1) h3": "We assess",
    ".process-grid li:nth-child(1) p": "Your environment, risks, schedules and constraints.",
    ".process-grid li:nth-child(2) h3": "We recommend",
    ".process-grid li:nth-child(2) p": "A clear service adapted to your objectives and budget.",
    ".process-grid li:nth-child(3) h3": "We protect",
    ".process-grid li:nth-child(3) p": "An organised mission with follow-up, communication and vigilance.",
    "#faq .eyebrow": "Frequently asked questions",
    "#faq h2": "Before every mission",
    ".faq-intro": "The answers below provide a general framework. Exact terms are defined after assessing your requirements.",
    ".faq-list details:nth-child(1) summary": "How do I get a quote?",
    ".faq-list details:nth-child(1) p": "Send us the location, dates, hours, estimated number of officers and constraints. We will assess a suitable proposal.",
    ".faq-list details:nth-child(2) summary": "Do you respond to urgent requests?",
    ".faq-list details:nth-child(2) p": "Urgent availability depends on the schedule, area and resources required. Contact us directly to check availability.",
    ".faq-list details:nth-child(3) summary": "Are services available for residences?",
    ".faq-list details:nth-child(3) p": "Yes. The service can be adapted to private residences and managed buildings: reception, access control, patrols and monitoring.",
    ".faq-list details:nth-child(4) summary": "What is needed for an application?",
    ".faq-list details:nth-child(4) p": "Required documents will be confirmed with the position conditions. Prepare your CV, contact details, availability and relevant professional authorisations.",
    "#confiance .eyebrow": "Your trust",
    "#confiance h2": "Verifiable commitments.",
    "#confiance .section-heading > p": "The elements below will be published with supporting documents supplied and approved by Kelev Security.",
    ".confidence-card:nth-child(1) h3": "Licence",
    ".confidence-card:nth-child(1) p": "Official reference for authorisation to operate guarding activities.",
    ".confidence-card:nth-child(1) strong": "Licence number to be displayed after validation",
    ".confidence-card:nth-child(2) h3": "Officer training",
    ".confidence-card:nth-child(2) p": "Qualifications, authorisations and training adapted to each mission.",
    ".confidence-card:nth-child(2) strong": "To be confirmed",
    ".confidence-card:nth-child(3) h3": "References",
    ".confidence-card:nth-child(3) p": "No client name or testimonial will be published without prior written authorisation.",
    ".confidence-card:nth-child(3) strong": "Publication by authorisation only",
    "#recrutement .eyebrow": "Join Kelev Security",
    "#recrutement h2": "Would you like to become a security officer?",
    ".recruitment-copy > p": "We seek reliable, punctual candidates able to maintain a professional attitude. Required documents will be confirmed before applications are submitted.",
    ".recruitment-docs li:nth-child(1) span": "Required profile",
    ".recruitment-docs li:nth-child(2) span": "Professional licence / authorisations",
    ".recruitment-docs li:nth-child(3) span": "CV, cover letter and availability",
    ".recruitment-docs li:nth-child(1) strong": "To be confirmed",
    ".recruitment-docs li:nth-child(2) strong": "Required according to position",
    ".recruitment-docs li:nth-child(3) strong": "Required documents to be confirmed",
    ".recruitment-actions > span": "Recruitment conditions:",
    ".recruitment-actions .button": "Submit an application",
    "#contact .eyebrow": "Let's talk security",
    "#contact .cta-copy h2": "What protection do you need?",
    "#contact .cta-copy > p:not(.eyebrow)": "Describe your situation. We will assess the best solution to secure your operations.",
    ".contact-options .phone-link:nth-child(1) small": "By phone",
    ".contact-options .phone-link:nth-child(2) small": "WhatsApp",
    ".contact-options .phone-link:nth-child(3) small": "By email",
    ".form-button": "Send my request",
    ".location-copy .eyebrow": "Find us",
    ".location-copy h3": "Company address",
    ".location-copy > p:not(.eyebrow)": "Address to be confirmed<br><strong>City / postcode to be confirmed</strong>",
    ".location-copy .text-link": "View national coverage",
    ".coverage-note": "Service area: all cities across Cameroon.",
    ".location-map span": "NATIONWIDE COVERAGE<br><strong>ALL CITIES IN CAMEROON</strong>",
    ".legal-copy p:nth-child(1)": "<strong>Publisher:</strong> Kelev Security — corporate name, address, phone number and email to be confirmed.",
    ".legal-copy p:nth-child(2)": "<strong>Hosting provider:</strong> identity and contact details to be confirmed.",
    ".legal-copy p:nth-child(3)": "<strong>Sector framework:</strong> guarding activities in Cameroon are regulated by Law No. 97/021 of September 10, 1997. Kelev Security licence reference: to be confirmed and displayed.",
    "#mentions-legales .eyebrow": "Legal information",
    "#mentions-legales h2": "Legal notice",
    "#confidentialite .eyebrow": "Your data",
    "#confidentialite h2": "Privacy policy",
    ".privacy-copy p:nth-child(1)": "<strong>Data collected:</strong> name or company, phone number, email address, expressed needs and information useful for the quote or application.",
    ".privacy-copy p:nth-child(2)": "<strong>Purposes:</strong> respond to requests, prepare quotes, manage applications and provide commercial or administrative follow-up.",
    ".privacy-copy p:nth-child(3)": "<strong>Legal basis:</strong> your consent, given before submitting the form, under Cameroon Law No. 2024/017 of December 23, 2024.",
    ".privacy-copy p:nth-child(4)": "<strong>Retention period:</strong> to be defined by Kelev Security according to purpose, applicable obligations and deletion requests.",
    ".privacy-copy p:nth-child(5)": "<strong>Your rights:</strong> access, correction, objection, deletion and withdrawal of consent may be exercised by contacting Kelev Security’s official email address, to be confirmed.",
    ".footer-grid > p": "Professional protection.<br>Lasting trust.",
    ".footer-links a[href='#services']": "Services",
    ".footer-links a[href='#engagement']": "About",
    ".footer-links a[href='#confiance']": "Trust",
    ".footer-links a[href='#recrutement']": "Careers",
    ".footer-links a[href='#faq']": "FAQ",
    ".footer-links a[href='#confidentialite']": "Privacy",
    ".footer-links a[href='#contact']": "Contact",
    ".footer-links a[href='#mentions-legales']": "Legal notice",
    ".footer-bottom > span": "© <span id=\"year\"></span> Kelev Security. All rights reserved.",
    ".footer-bottom > a": "Legal notice"
  }
};

function setText(selector, value) {
  if (value == null) return;
  document.querySelectorAll(selector).forEach((element) => {
    element.innerHTML = value;
  });
}

function syncLanguageSeo(language) {
  const pageUrl = new URL(location.pathname, location.origin);
  pageUrl.searchParams.set("lang", language);
  history.replaceState(history.state, "", pageUrl);

  const canonical = document.querySelector("link[rel='canonical']") || document.head.appendChild(
    Object.assign(document.createElement("link"), { rel: "canonical" })
  );
  canonical.href = pageUrl.href;
  document.querySelector("meta[property='og:url']").setAttribute("content", pageUrl.href);
  const socialImage = new URL("./assets/kelev-logo.png", pageUrl).href;
  document.querySelector("meta[property='og:image']").setAttribute("content", socialImage);
  document.querySelector("meta[name='twitter:image']").setAttribute("content", socialImage);

  document.querySelectorAll("link[rel='alternate'][hreflang]").forEach((link) => {
    const alternateUrl = new URL(location.pathname, location.origin);
    if (link.hreflang === "fr-CM") alternateUrl.searchParams.set("lang", "fr");
    if (link.hreflang === "en-CM") alternateUrl.searchParams.set("lang", "en");
    link.href = alternateUrl.href;
  });
}

function applyLanguage(language) {
  const isEnglish = language === "en";
  document.documentElement.lang = language;
  localStorage.setItem("kelev-language", language);
  syncLanguageSeo(language);

  languageButtons.forEach((button) => {
    const active = button.dataset.language === language;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  if (isEnglish) {
    Object.entries(translations.en).forEach(([selector, value]) => setText(selector, value));
    document.querySelector("meta[name='description']").setAttribute("content", translations.en["meta-description"]);
    document.querySelector("meta[property='og:description']").setAttribute("content", translations.en["meta-description"]);
    document.querySelector("meta[property='og:title']").setAttribute("content", translations.en.title);
    document.querySelector("meta[name='twitter:description']").setAttribute("content", translations.en["meta-description"]);
    document.querySelector("meta[name='twitter:title']").setAttribute("content", translations.en.title);
    document.querySelector("meta[property='og:locale']").setAttribute("content", "en_CM");
  } else {
    location.reload();
    return;
  }

  const nameInput = document.querySelector("[name='name']");
  const phoneInput = document.querySelector("[name='phone']");
  const emailInput = document.querySelector("[name='email']");
  const messageInput = document.querySelector("[name='message']");
  const serviceSelect = document.querySelector("[name='service']");

  if (isEnglish) {
    nameInput.placeholder = "Your name";
    phoneInput.placeholder = "Your number";
    emailInput.placeholder = "you@company.com";
    messageInput.placeholder = "Location, dates, staff...";
    [...serviceSelect.options].forEach((option, index) => {
      const values = ["Select a service", "Business security", "Residential security", "Event security", "Other need"];
      option.textContent = values[index];
    });
    const nameLabel = nameInput.closest("label");
    const phoneLabel = phoneInput.closest("label");
    const emailLabel = emailInput.closest("label");
    const serviceLabel = serviceSelect.closest("label");
    const messageLabel = messageInput.closest("label");
    nameLabel.childNodes[0].textContent = "Name / Company";
    phoneLabel.childNodes[0].textContent = "Phone";
    emailLabel.childNodes[0].textContent = "Email";
    serviceLabel.childNodes[0].textContent = "Type of need";
    messageLabel.childNodes[0].textContent = "Your project";
    document.querySelector(".quote-form").setAttribute("aria-label", "Request a quote");
    document.querySelector(".form-honeypot label").childNodes[0].textContent = "Do not fill";
    document.querySelector("#main-nav").setAttribute("aria-label", "Main navigation");
    document.querySelector(".language-switch").setAttribute("aria-label", "Language selection");
    document.querySelector(".hero-visual").setAttribute("aria-label", "Kelev Security shield");
    document.querySelector(".trust-strip").setAttribute("aria-label", "Our commitments");
    document.querySelector(".location-grid").setAttribute("aria-label", "National service coverage");
    document.querySelector(".location-map").setAttribute("aria-label", "Service coverage across all cities in Cameroon");
    document.querySelectorAll(".service-card a").forEach((link, index) => {
      const labels = [
        "Request a quote for business security",
        "Request a quote for residential security",
        "Request a quote for event security"
      ];
      link.setAttribute("aria-label", labels[index]);
    });
    menuToggle.setAttribute("aria-label", "Open menu");
    document.querySelector(".privacy-consent span").innerHTML =
      'I agree that my data may be used to process this request, subject to the <a href="#confidentialite">privacy policy</a> and Cameroon Law No. 2024/017 of December 23, 2024.';
    document.querySelector(".back-to-top").setAttribute("aria-label", "Back to top");
    document.title = translations.en.title;
  }
}

languageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.language !== document.documentElement.lang) {
      applyLanguage(button.dataset.language);
    }
  });
});

const requestedLanguage = new URLSearchParams(location.search).get("lang");
const savedLanguage = ["fr", "en"].includes(requestedLanguage)
  ? requestedLanguage
  : localStorage.getItem("kelev-language") || "fr";
if (savedLanguage === "en") {
  applyLanguage("en");
} else {
  syncLanguageSeo("fr");
  languageButtons.forEach((button) => {
    const active = button.dataset.language === "fr";
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

menuToggle?.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  if (document.documentElement.lang === "en") {
    menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  } else {
    menuToggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
  }
  document.body.classList.toggle("menu-open", isOpen);
});

document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    if (menuToggle && document.documentElement.lang === "en") {
      menuToggle.setAttribute("aria-label", "Open menu");
    } else {
      menuToggle?.setAttribute("aria-label", "Ouvrir le menu");
    }
    document.body.classList.remove("menu-open");
  });
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    if (!targetId || targetId === "#") return;

    const target = document.querySelector(targetId);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

const quoteForm = document.querySelector("#quote-form");
quoteForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const honeypot = quoteForm.elements.website;
  if (honeypot?.value) {
    return;
  }

  if (!quoteForm.checkValidity()) {
    quoteForm.reportValidity();
    return;
  }

  const status = quoteForm.querySelector(".form-status");
  const recipient = quoteForm.dataset.email.trim();
  const formData = new FormData(quoteForm);
  const isEnglish = document.documentElement.lang === "en";
  const subject = isEnglish
    ? `Quote request — ${formData.get("service")}`
    : `Demande de devis — ${formData.get("service")}`;
  const body = isEnglish
    ? [
        `Name / Company: ${formData.get("name")}`,
        `Phone: ${formData.get("phone")}`,
        `Email: ${formData.get("email")}`,
        `Need: ${formData.get("service")}`,
        "",
        "Project:",
        formData.get("message")
      ].join("\n")
    : [
        `Nom / Société : ${formData.get("name")}`,
        `Téléphone : ${formData.get("phone")}`,
        `Email : ${formData.get("email")}`,
        `Besoin : ${formData.get("service")}`,
        "",
        "Projet :",
        formData.get("message")
      ].join("\n");

  if (!recipient) {
    status.textContent = isEnglish
      ? "The receiving email address must be confirmed before sending."
      : "L'e-mail de réception est à confirmer avant l'envoi.";
    return;
  }

  window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  status.textContent = isEnglish
    ? "Your request is ready to be sent. We will contact you shortly."
    : "Votre demande est prête à être envoyée. Nous vous recontacterons rapidement.";
  quoteForm.reset();
});

document.querySelector("#year").textContent = new Date().getFullYear();

const backToTop = document.querySelector(".back-to-top");
const siteHeader = document.querySelector(".site-header");
window.addEventListener("scroll", () => {
  backToTop?.classList.toggle("visible", window.scrollY > 600);
  siteHeader?.classList.toggle("is-scrolled", window.scrollY > 24);
}, { passive: true });

const aiChat = document.querySelector(".ai-chat");
const aiToggle = document.querySelector(".ai-chat-toggle");
const aiPanel = document.querySelector(".ai-chat-panel");
const aiClose = document.querySelector(".ai-chat-close");
const aiForm = document.querySelector(".ai-chat-form");
const aiInput = aiForm?.querySelector("input");
const aiMessages = document.querySelector(".ai-chat-messages");
const aiSuggestions = document.querySelector(".ai-chat-suggestions");
const aiQuoteResult = document.querySelector(".ai-quote-result");
const aiQuoteFill = document.querySelector(".ai-quote-fill");
const aiStatusLabel = document.querySelector(".ai-status-label");
const aiConversation = [];
let aiQuoteDraft = null;
let aiMode = "demo";

function aiText(french, english) {
  return document.documentElement.lang === "en" ? english : french;
}

function setAiOpen(isOpen) {
  if (!aiPanel || !aiToggle) return;
  aiPanel.hidden = !isOpen;
  aiToggle.setAttribute("aria-expanded", String(isOpen));
  aiToggle.setAttribute("aria-label", isOpen
    ? aiText("Fermer l’assistant", "Close assistant")
    : aiText("Ouvrir l’assistant", "Open assistant"));
  aiChat?.classList.toggle("open", isOpen);
  if (isOpen) aiInput?.focus();
}

function appendAiMessage(text, role) {
  if (!aiMessages) return;
  const message = document.createElement("div");
  message.className = `ai-message ai-message-${role}`;
  message.textContent = text;
  aiMessages.appendChild(message);
  aiMessages.scrollTop = aiMessages.scrollHeight;
  return message;
}

aiToggle?.addEventListener("click", () => setAiOpen(aiToggle.getAttribute("aria-expanded") !== "true"));
aiClose?.addEventListener("click", () => setAiOpen(false));

window.setTimeout(() => {
  aiChat?.classList.add("ai-ready");
}, 900);

function syncAiLanguage() {
  const isEnglish = document.documentElement.lang === "en";
  const firstMessage = aiMessages?.querySelector(".ai-message-assistant");
  if (firstMessage && !aiMessages.dataset.initialized) {
    aiMessages.dataset.initialized = "true";
  }
  if (firstMessage && aiMessages.children.length === 1) {
    firstMessage.textContent = isEnglish
      ? "Hello. What security need would you like to assess?"
      : "Bonjour. Quel besoin de sécurité souhaitez-vous étudier ?";
  }
  aiToggle?.setAttribute("aria-label", isEnglish ? "Open assistant" : "Ouvrir l’assistant");
  aiClose?.setAttribute("aria-label", isEnglish ? "Close" : "Fermer");
  aiInput?.setAttribute("placeholder", isEnglish ? "Write your message…" : "Écrivez votre message…");
  if (aiStatusLabel) {
    aiStatusLabel.textContent = aiMode === "provider"
      ? (isEnglish ? "AI connected" : "IA connectée")
      : (isEnglish ? "Demo mode" : "Mode démo");
  }
  const chatNote = document.querySelector(".ai-chat-note");
  if (chatNote) {
    chatNote.textContent = isEnglish
      ? "Local demo mode. If an external AI is enabled, your messages are sent to it. Do not share sensitive data."
      : "Mode démo local. Si une IA externe est activée, vos messages lui sont transmis. N’indiquez pas de données sensibles.";
  }
  aiToggle?.querySelector("strong")?.replaceChildren(document.createTextNode(isEnglish ? "Security assistant" : "Assistant sécurité"));
  aiToggle?.querySelector("small")?.replaceChildren(document.createTextNode(isEnglish ? "Need help?" : "Besoin d’aide ?"));
  aiChat?.querySelector(".ai-chat-heading strong")?.replaceChildren(document.createTextNode(isEnglish ? "Kelev assistant" : "Assistant Kelev"));
  const quoteFill = aiQuoteFill;
  if (quoteFill) {
    quoteFill.textContent = isEnglish ? "Use these details for a quote" : "Utiliser ces informations pour un devis";
  }
  if (aiQuoteResult && aiQuoteDraft?.complete) {
    renderAiQuoteResult();
  }
  aiSuggestions?.querySelectorAll("button").forEach((button, index) => {
    if (isEnglish) {
      const messages = [
        "I need a quote for a business",
        "I want to secure a residence",
        "I am planning an event"
      ];
      button.textContent = ["Business quote", "Residence", "Event"][index];
      button.dataset.message = messages[index];
    } else {
      const messages = [
        "Je veux un devis pour une entreprise",
        "Je souhaite sécuriser une résidence",
        "Je prépare un événement"
      ];
      button.textContent = ["Devis entreprise", "Résidence", "Événement"][index];
      button.dataset.message = messages[index];
    }
  });
}

syncAiLanguage();

languageButtons.forEach((button) => {
  button.addEventListener("click", () => window.setTimeout(syncAiLanguage, 0));
});

aiSuggestions?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-message]");
  if (!button || !aiInput) return;
  aiInput.value = button.dataset.message;
  aiForm.requestSubmit();
});

function aiServiceFromText(text) {
  if (/(résidence|residence|immeuble|building|privé|private|home)/i.test(text)) return "residential";
  if (/(événement|evenement|manifestation|concert|event)/i.test(text)) return "event";
  if (/(entreprise|business|soci[ée]t[ée]|chantier|company|commerce|shop)/i.test(text)) return "business";
  return "";
}

function aiServiceLabel(service, language = document.documentElement.lang) {
  const labels = language === "en"
    ? { business: "Business security", residential: "Residential security", event: "Event security" }
    : { business: "Gardiennage d'entreprises", residential: "Gardiennage de résidences", event: "Sécurité événementielle" };
  return labels[service] || "";
}

function aiCityFromText(text) {
  const match = text.match(/\b(yaoundé|yaounde|douala|bafoussam|garoua|bamenda|limbé|limbe|kribi|ngaoundéré|ngaoundere|maroua|bertoua|ebolowa)\b/i);
  return match ? match[0] : "";
}

function aiScheduleFromText(text) {
  const match = text.match(/\b(aujourd['’]hui|demain(?: matin| soir| nuit)?|ce soir|cette nuit|la semaine prochaine|week[- ]?end|today|tomorrow(?: morning| evening| night)?|tonight|next week|weekend|\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?)\b/i);
  return match ? match[0] : "";
}

function aiStaffFromText(text) {
  const match = text.match(/\b(\d{1,3})\s*(?:agents?|gardiens?|officers?|guards?|personnes|people)\b/i);
  return match ? match[0] : "";
}

function aiNextQuoteQuestion() {
  if (!aiQuoteDraft.service) {
    return aiText(
      "Quel service vous intéresse : entreprise, résidence ou événement ?",
      "Which service do you need: business, residential or event security?"
    );
  }
  if (!aiQuoteDraft.city) return aiText("Dans quelle ville se situe la mission ?", "Which city is the service needed in?");
  if (!aiQuoteDraft.schedule) return aiText("Pour quelle date ou période souhaitez-vous le service ?", "When do you need the service?");
  if (!aiQuoteDraft.staff) return aiText("Combien d’agents estimez-vous nécessaires ? Une estimation suffit.", "Approximately how many security officers do you need?");
  return "";
}

function renderAiQuoteResult() {
  if (!aiQuoteResult || !aiQuoteDraft) return;
  const draft = aiQuoteDraft;
  const summary = aiText(
    `Récapitulatif : ${aiServiceLabel(draft.service, "fr")} — ${draft.city} — ${draft.schedule} — ${draft.staff}.`,
    `Summary: ${aiServiceLabel(draft.service, "en")} — ${draft.city} — ${draft.schedule} — ${draft.staff}.`
  );
  aiQuoteResult.querySelector("p").textContent = summary;
  aiQuoteResult.hidden = false;
}

function updateAiQuoteDraft(answer) {
  const draft = aiQuoteDraft;
  if (!draft) return;
  const service = aiServiceFromText(answer);
  if (service) draft.service = service;
  if (!draft.city) draft.city = aiCityFromText(answer) || (draft.awaiting === "city" ? answer : "");
  if (!draft.schedule) draft.schedule = aiScheduleFromText(answer) || (draft.awaiting === "schedule" ? answer : "");
  if (!draft.staff) draft.staff = aiStaffFromText(answer) || (draft.awaiting === "staff" ? answer : "");
}

function startAiQuote(message) {
  const text = message.toLowerCase();
  const service = aiServiceFromText(message);
  const isQuoteRequest = /(devis|quote|tarif|price|cost|i need.*security|secure a)/i.test(text);
  if (!isQuoteRequest && !service) return false;

  aiQuoteDraft = {
    service,
    city: aiCityFromText(message),
    schedule: aiScheduleFromText(message),
    staff: aiStaffFromText(message),
    awaiting: "",
    complete: false
  };
  updateAiQuoteDraft(message);
  advanceAiQuote();
  return true;
}

function advanceAiQuote() {
  const question = aiNextQuoteQuestion();
  if (question) {
    aiQuoteDraft.awaiting = !aiQuoteDraft.service ? "service" :
      !aiQuoteDraft.city ? "city" :
      !aiQuoteDraft.schedule ? "schedule" : "staff";
    appendAiMessage(question, "assistant");
    return;
  }
  aiQuoteDraft.complete = true;
  aiQuoteDraft.awaiting = "";
  renderAiQuoteResult();
  appendAiMessage(
    aiText(
      "Merci, j’ai les informations principales. Vous pouvez les transférer au formulaire de devis pour compléter vos coordonnées.",
      "Thanks, I have the key details. Transfer them to the quote form to add your contact information."
    ),
    "assistant"
  );
}

function handleAiQuoteMessage(message) {
  if (!aiQuoteDraft) return false;
  if (/^(annuler|stop|cancel|reset)$/i.test(message.trim())) {
    aiQuoteDraft = null;
    if (aiQuoteResult) aiQuoteResult.hidden = true;
    appendAiMessage(aiText("D’accord, j’arrête la préparation du devis. Vous pouvez poser une autre question.", "Okay, I’ve stopped preparing the quote. You can ask me something else."), "assistant");
    return true;
  }
  if (aiQuoteDraft.complete) {
    appendAiMessage(aiText("Le récapitulatif est prêt. Utilisez le bouton ci-dessus ou dites « annuler » pour démarrer autre chose.", "The summary is ready. Use the button above or say “cancel” to start something else."), "assistant");
    return true;
  }
  updateAiQuoteDraft(message);
  advanceAiQuote();
  return true;
}

aiForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = aiInput?.value.trim();
  if (!message || aiInput.disabled) return;

  appendAiMessage(message, "user");
  aiInput.value = "";
  aiInput.disabled = true;
  aiSuggestions?.setAttribute("aria-busy", "true");
  let loading;

  try {
    if (handleAiQuoteMessage(message) || startAiQuote(message)) {
      return;
    }

    loading = appendAiMessage(aiText("Réflexion…", "Thinking…"), "loading");
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        language: document.documentElement.lang,
        history: aiConversation.slice(-8)
      })
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Request failed");
    }
    loading?.remove();
    aiConversation.push({ role: "user", content: message });
    aiConversation.push({ role: "assistant", content: data.reply });
    aiMode = data.mode === "provider" && !data.fallback ? "provider" : "demo";
    syncAiLanguage();
    appendAiMessage(data.reply, "assistant");
    if (data.fallback) {
      appendAiMessage(aiText("Réponse de démonstration : le fournisseur IA n’est pas disponible actuellement.", "Demo response: the AI provider is currently unavailable."), "notice");
    }
  } catch (error) {
    loading?.remove();
    aiMode = "demo";
    syncAiLanguage();
    appendAiMessage(
      aiText(
        "Le service IA est momentanément indisponible. Vous pouvez appeler le +237 655 07 07 07.",
        "The AI service is temporarily unavailable. You can call +237 655 07 07 07."
      ),
      "assistant"
    );
  } finally {
    aiInput.disabled = false;
    aiSuggestions?.removeAttribute("aria-busy");
    aiInput?.focus();
  }
});

aiQuoteFill?.addEventListener("click", () => {
  if (!aiQuoteDraft?.complete) return;
  const form = document.querySelector("#quote-form");
  if (!form) return;
  form.elements.service.selectedIndex = { business: 1, residential: 2, event: 3 }[aiQuoteDraft.service];
  const labels = document.documentElement.lang === "en"
    ? ["City", "Date / period", "Estimated officers"]
    : ["Ville", "Date / période", "Nombre d’agents"];
  form.elements.message.value = [
    `${labels[0]} : ${aiQuoteDraft.city}`,
    `${labels[1]} : ${aiQuoteDraft.schedule}`,
    `${labels[2]} : ${aiQuoteDraft.staff}`
  ].join("\n");
  form.classList.add("quote-form-highlight");
  setAiOpen(false);
  document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  window.setTimeout(() => form.classList.remove("quote-form-highlight"), 1800);
});