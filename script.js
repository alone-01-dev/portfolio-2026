/* =====================================================
   VIJI PRAKASH SHARMA - PORTFOLIO INTERACTIONS
   Reference motion: typewriter, scroll reveal, floating
   portrait, animated skill bars and active navigation.
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const header = document.getElementById("header");
  const navMenu = document.getElementById("myNavMenu");
  const menuToggle = document.getElementById("menu-toggle");
  const themeToggle = document.getElementById("toggle-switch");
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const sections = [...document.querySelectorAll("main section[id]")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Restore the visitor's theme choice.
  let savedTheme = null;
  try { savedTheme = localStorage.getItem("portfolio-theme"); } catch (_) {}
  if (savedTheme === "dark") body.classList.add("dark");
  if (savedTheme === "light") body.classList.remove("dark");

  function updateThemeControl() {
    const isDark = body.classList.contains("dark");
    if (!themeToggle) return;
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }
  updateThemeControl();

  themeToggle?.addEventListener("click", () => {
    body.classList.toggle("dark");
    try { localStorage.setItem("portfolio-theme", body.classList.contains("dark") ? "dark" : "light"); } catch (_) {}
    updateThemeControl();
  });

  // Responsive navigation: close after selection, outside click or Escape.
  function closeMenu() {
    navMenu?.classList.remove("responsive");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation menu");
  }
  menuToggle?.addEventListener("click", () => {
    const opened = navMenu?.classList.toggle("responsive") ?? false;
    menuToggle.setAttribute("aria-expanded", String(opened));
    menuToggle.setAttribute("aria-label", opened ? "Close navigation menu" : "Open navigation menu");
  });
  navLinks.forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
  document.addEventListener("click", event => {
    if (!navMenu?.classList.contains("responsive")) return;
    if (navMenu.contains(event.target) || menuToggle?.contains(event.target)) return;
    closeMenu();
  });

  // Typewriter animation seen in the reference video.
  if (!reduceMotion && typeof Typed !== "undefined") {
    const nameTarget = document.querySelector(".typedText");
    const roleTarget = document.querySelector("#typed-role");
    if (nameTarget) {
      new Typed(nameTarget, {
        strings: ["Viji Prakash Sharma", "a Java Developer", "a Problem Solver"],
        typeSpeed: 80, backSpeed: 50, backDelay: 1800, loop: true, showCursor: true
      });
    }
    if (roleTarget) {
      new Typed(roleTarget, {
        strings: ["Java Full Stack Developer", "Spring Boot &amp; Hibernate", "REST API Builder", "Java Backend Developer", "Team Leader"],
        typeSpeed: 55, backSpeed: 30, backDelay: 1400, loop: true, showCursor: true
      });
    }
  }

  // Scroll reveal: replays every time a section comes back into view.
  if (!reduceMotion && typeof ScrollReveal !== "undefined") {
    const sr = ScrollReveal({ origin: "top", distance: "60px", duration: 1200, reset: true });
    [".eyebrow", ".hello", ".featured-name", ".role-line", ".text-info", ".text-btn", ".social_icons"]
      .forEach((selector, i) => sr.reveal(selector, { delay: 100 + i * 60 }));
    sr.reveal(".featured-image", { delay: 200 });
    sr.reveal(".top-header");
    sr.reveal(".timeline-item, .project-card, .info-panel", { interval: 150 });
    sr.reveal(".about-info, .contact-info", { origin: "left", delay: 100 });
    sr.reveal(".skill, .form-control", { origin: "right", delay: 100 });
  }

  // Animate skill bars only when the skills section scrolls into view.
  const skillBars = document.querySelectorAll(".skill-box .skill-per");
  if (reduceMotion) {
    skillBars.forEach(bar => { bar.classList.add("animate"); });
  } else if ("IntersectionObserver" in window) {
    const skillObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        // Refill the bar each time it returns to the screen.
        entry.target.firstElementChild?.classList.toggle("animate", entry.isIntersecting);
      });
    }, { threshold: 0.35 });
    skillBars.forEach(bar => skillObserver.observe(bar.parentElement));
  } else {
    skillBars.forEach(bar => bar.classList.add("animate"));
  }

  // Active navigation underline and fixed-header shadow.
  let scrollTicking = false;
  function updateScrollState() {
    if (header) {
      header.style.boxShadow = window.scrollY > 30
        ? "0 5px 24px rgba(0,0,0,.14)"
        : "0 2px 14px rgba(0,0,0,.04)";
    }
    let activeId = sections[0]?.id || "home";
    const marker = window.scrollY + 180;
    sections.forEach(section => {
      if (section.offsetTop <= marker) activeId = section.id;
    });
    navLinks.forEach(link => {
      const active = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("active-link", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    scrollTicking = false;
  }
  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollState);
      scrollTicking = true;
    }
  }, { passive: true });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMenu();
    updateScrollState();
  });
  updateScrollState();
});

// Mouse tracking: only for a real mouse, and only if motion is allowed.
document.addEventListener("DOMContentLoaded", () => {
  // With device animations off, the ring still follows but without the lag.
  const ease = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.16;

  const [dot, ring] = ["cursor-dot", "cursor-ring"].map(name => {
    const el = document.createElement("div");
    el.className = name;
    el.setAttribute("aria-hidden", "true");
    return document.body.appendChild(el);
  });
  let x = 0, y = 0, rx = 0, ry = 0, frame = null;

  function follow() {
    rx += (x - rx) * ease;   // lower number = longer trail
    ry += (y - ry) * ease;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    frame = Math.abs(x - rx) + Math.abs(y - ry) > 0.2 ? requestAnimationFrame(follow) : null;
  }

  document.addEventListener("pointermove", event => {
    move(event.clientX, event.clientY, event.target);
  });
  // Phones and tablets: follow the finger, including while scrolling.
  ["touchstart", "touchmove"].forEach(type => document.addEventListener(type, event => {
    const touch = event.touches[0];
    move(touch.clientX, touch.clientY, event.target);
  }, { passive: true }));
  document.addEventListener("touchend", () => document.body.classList.remove("tracking"));

  function move(px, py, target) {
    x = px; y = py;
    if (!document.body.classList.contains("tracking")) { rx = x; ry = y; }
    document.body.classList.add("tracking");
    dot.style.transform = `translate(${x}px, ${y}px)`;
    ring.classList.toggle("hovering", !!target.closest?.("a, button, input, textarea, .chip"));
    if (!frame) frame = requestAnimationFrame(follow);
  }
  document.documentElement.addEventListener("mouseleave", () => document.body.classList.remove("tracking"));
  document.addEventListener("pointerdown", () => ring.classList.add("pressed"));
  document.addEventListener("pointerup", () => ring.classList.remove("pressed"));

  document.querySelectorAll(".about-info, .skill, .project-card, .info-panel, .contact-info, .timeline-item")
    .forEach(card => {
      card.classList.add("spotlight");
      card.addEventListener("pointermove", event => {
        const box = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - box.left}px`);
        card.style.setProperty("--my", `${event.clientY - box.top}px`);
      });
    });
});

// Experience line fills as you scroll through it.
document.addEventListener("DOMContentLoaded", () => {
  const timeline = document.querySelector(".timeline");
  if (!timeline) return;
  const fill = () => {
    const box = timeline.getBoundingClientRect();
    const done = Math.min(Math.max((window.innerHeight * 0.65 - box.top) / box.height, 0), 1);
    timeline.style.setProperty("--progress", `${done * 100}%`);
  };
  window.addEventListener("scroll", fill, { passive: true });
  window.addEventListener("resize", fill);
  fill();
});
