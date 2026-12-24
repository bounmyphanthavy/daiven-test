"use strict";

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ==========================================================================
   Theme toggle (persisted in localStorage)
   ========================================================================== */
const storage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* storage unavailable: theme simply won't persist */
    }
  },
};

function initTheme() {
  const root = document.documentElement;
  const toggle = $("#theme-toggle");
  const stored = storage.get("theme");
  const systemLight = window.matchMedia("(prefers-color-scheme: light)").matches;

  root.dataset.theme = stored || (systemLight ? "light" : "dark");

  toggle.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    storage.set("theme", next);
  });
}

/* ==========================================================================
   Mobile navigation
   ========================================================================== */
function initNav() {
  const toggle = $("#nav-toggle");
  const menu = $("#nav-menu");

  const setOpen = (open) => {
    menu.classList.toggle("open", open);
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "ปิดเมนู" : "เปิดเมนู");
    document.body.classList.toggle("no-scroll", open);
  };

  toggle.addEventListener("click", () => {
    const open = !menu.classList.contains("open");
    setOpen(open);
    if (open) $(".nav__link", menu).focus();
  });
  $$(".nav__link", menu).forEach((link) => link.addEventListener("click", () => setOpen(false)));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      setOpen(false);
      toggle.focus();
    }
  });

  window.matchMedia("(min-width: 769px)").addEventListener("change", (e) => {
    if (e.matches) setOpen(false);
  });
}

/* ==========================================================================
   Scroll effects: header style, progress bar, back-to-top, active link
   ========================================================================== */
function initScrollEffects() {
  const header = $("#header");
  const progress = $("#scroll-progress");
  const backToTop = $("#back-to-top");
  let ticking = false;

  const update = () => {
    const scrollY = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    header.classList.toggle("scrolled", scrollY > 20);
    backToTop.classList.toggle("show", scrollY > 500);
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  backToTop.addEventListener("click", () => window.scrollTo({ top: 0 }));
  update();
}

function initActiveLink() {
  const links = $$(".nav__link");
  const sections = links.map((link) => $(link.getAttribute("href")));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });

  sections.forEach((section) => section && observer.observe(section));
}

/* ==========================================================================
   Typing animation
   ========================================================================== */
function initTyping() {
  const el = $("#typed");
  const words = ["Frontend Developer", "UI/UX Designer", "Web Developer", "Problem Solver"];

  if (prefersReducedMotion) {
    el.textContent = words[0];
    return;
  }

  let wordIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const tick = () => {
    const word = words[wordIndex];
    charIndex += deleting ? -1 : 1;
    el.textContent = word.slice(0, charIndex);

    let delay = deleting ? 50 : 100;

    if (!deleting && charIndex === word.length) {
      delay = 1800;
      deleting = true;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      delay = 400;
    }

    setTimeout(tick, delay);
  };

  tick();
}

/* ==========================================================================
   Reveal on scroll + skill bars + counters
   ========================================================================== */
function animateCounter(el) {
  const target = Number(el.dataset.count);
  if (prefersReducedMotion) {
    el.textContent = target;
    return;
  }

  const duration = 1600;
  const start = performance.now();

  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased);
    if (progress < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}

function initReveal() {
  const revealEls = $$(".reveal");
  const skillFills = $$(".skill__fill");
  const counters = $$("[data-count]");

  revealEls.forEach((el) => {
    if (el.dataset.delay) el.style.transitionDelay = `${el.dataset.delay}ms`;
  });

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;

      if (el.classList.contains("skill__fill")) {
        el.style.width = `${el.dataset.level}%`;
      } else if (el.hasAttribute("data-count")) {
        animateCounter(el);
      } else {
        el.classList.add("visible");
      }

      obs.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

  [...revealEls, ...skillFills, ...counters].forEach((el) => observer.observe(el));
}

/* ==========================================================================
   Contact form validation (opens the visitor's email client)
   ========================================================================== */
const CONTACT_EMAIL = "bounmyphanthavy@gmail.com";
const EMAIL_PATTERN = /^[\w.!#$%&'*+/=?^`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.(?:[A-Za-z]{2,}|xn--[A-Za-z0-9-]+)$/;

function validateField(field) {
  const value = field.value.trim();
  let message = "";

  if (!value) {
    message = "กรุณากรอกข้อมูลในช่องนี้";
  } else if (field.type === "email" && !EMAIL_PATTERN.test(value)) {
    message = "รูปแบบอีเมลไม่ถูกต้อง";
  } else if (field.minLength > 0 && value.length < field.minLength) {
    message = `กรุณากรอกอย่างน้อย ${field.minLength} ตัวอักษร`;
  }

  const group = field.closest(".form__group");
  group.classList.toggle("invalid", Boolean(message));
  $(".form__error", group).textContent = message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
  return !message;
}

function initContactForm() {
  const form = $("#contact-form");
  const status = $("#form-status");
  const fields = $$("input, textarea", form);

  fields.forEach((field) => {
    field.addEventListener("blur", () => validateField(field));
    field.addEventListener("input", () => {
      if (field.closest(".form__group").classList.contains("invalid")) validateField(field);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const valid = fields.map(validateField).every(Boolean);

    status.className = "form__status";
    if (!valid) {
      status.textContent = "กรุณาตรวจสอบข้อมูลให้ถูกต้อง";
      status.classList.add("error");
      fields.find((f) => f.getAttribute("aria-invalid") === "true")?.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    const body = `${data.message}\n\n— ${data.name} (${data.email})`.replace(/\r?\n/g, "\r\n");
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
    status.textContent = "ขอบคุณครับ! กำลังเปิดโปรแกรมอีเมลของคุณเพื่อส่งข้อความ";
    status.classList.add("success");
  });
}

/* ==========================================================================
   Init
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNav();
  initScrollEffects();
  initActiveLink();
  initTyping();
  initReveal();
  initContactForm();
  $("#year").textContent = new Date().getFullYear();
});
