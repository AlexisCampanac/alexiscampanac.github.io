/* =========================================================
   script.js — Portfolio Alexis CAMPANAC
   Animations et interactions communes à toutes les pages.
   Chaque fonction vérifie que les éléments existent :
   le même fichier marche donc sur toutes les pages.
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  initActiveLink();
  initMobileMenu();
  initNavbarScroll();
  initNetworkBackground(reduceMotion);
  initTyping(reduceMotion);
  initTerminal(reduceMotion);
  initReveal(reduceMotion);
  initCounters(reduceMotion);
  initProjectFilters();
  initContactForm();
  initBackToTop();
  initYear();
});

/* ---------- 1. Lien du menu actif (page en cours) ---------- */
function initActiveLink() {
  let current = window.location.pathname.split("/").pop();
  if (!current) current = "index.html";

  document.querySelectorAll("nav a[href]").forEach((link) => {
    const target = link.getAttribute("href").split("#")[0];
    if (target === current) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });
}

/* ---------- 2. Menu mobile (bouton burger) ---------- */
function initMobileMenu() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
  });

  // Ferme le menu quand on clique sur un lien
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );
}

/* ---------- 3. Barre de navigation qui change au scroll ---------- */
function initNavbarScroll() {
  const header = document.querySelector("header");
  if (!header) return;
  const update = () => header.classList.toggle("scrolled", window.scrollY > 30);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

/* ---------- 4. Fond animé « réseau de nœuds » ---------- */
function initNetworkBackground(reduceMotion) {
  let canvas = document.getElementById("network-canvas");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.id = "network-canvas";
    document.body.prepend(canvas);
  }
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    zIndex: "-1",
    pointerEvents: "none",
  });

  const ctx = canvas.getContext("2d");
  const color = "0, 229, 255"; // cyan
  let nodes = [];
  let w, h;
  const mouse = { x: null, y: null };

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(90, Math.floor((w * h) / 16000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.8 + 0.8,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const maxDist = 140;

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];

      // Liens entre nœuds proches
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
 const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < maxDist) {
          ctx.strokeStyle = `rgba(${color}, ${0.18 * (1 - d / maxDist)})`;
          ctx.lineWidth = 1;
   ctx.beginPath();
   ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
   ctx.stroke();
        }
      }

      // Lien vers la souris
      if (mouse.x !== null) {
        const d = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (d < 180) {
   ctx.strokeStyle = `rgba(${color}, ${0.35 * (1 - d / 180)})`;
   ctx.beginPath();
   ctx.moveTo(a.x, a.y);
   ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
 }
      }

      // Nœud
      ctx.fillStyle = `rgba(${color}, 0.7)`;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function step() {
    nodes.forEach((n) => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    });
    draw();
    requestAnimationFrame(step);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener("mouseleave", () => (mouse.x = mouse.y = null));

  resize();
  if (reduceMotion) draw(); // image fixe si l'utilisateur limite les animations
  else step();
}

/* ---------- 5. Texte qui s'écrit tout seul ----------
   HTML : <span id="typed" data-words='["mot 1","mot 2"]'></span> */
function initTyping(reduceMotion) {
  const el = document.getElementById("typed");
  if (!el) return;

  let words;
  try {
    words = JSON.parse(el.dataset.words || "[]");
  } catch {
    words = [];
  }
  if (!words.length) {
    words = [
      "Étudiant en Réseaux & Télécoms",
      "Passionné de cybersécurité",
      "Futur admin infra & cloud",
      "Certifié Stormshield CSNA",
    ];
  }

  if (reduceMotion) {
    el.textContent = words[0];
    return;
  }

  let w = 0, c = 0, deleting = false;

  function tick() {
    const word = words[w];
    c += deleting ? -1 : 1;
    el.textContent = word.slice(0, c);

    let delay = deleting ? 40 : 80;
    if (!deleting && c === word.length) {
      delay = 1800;
      deleting = true;
    } else if (deleting && c === 0) {
      deleting = false;
      w = (w + 1) % words.length;
      delay = 400;
    }
    setTimeout(tick, delay);
  }
  tick();
}

/* ---------- 6. Terminal animé ----------
   HTML : <div class="terminal-body" id="terminal"></div> */
function initTerminal(reduceMotion) {
  const term = document.getElementById("terminal");
  if (!term) return;

  const lines = [
    { cmd: "whoami", out: "alexis.campanac — étudiant BUT R&T (option cybersécurité)" },
    { cmd: "cat formation.txt", out: "BUT Réseaux & Télécoms — IUT de Blagnac (3e année)" },
    { cmd: "ls competences/", out: "cisco/  vlan/  active-directory/  stormshield/  zabbix/  lorawan/" },
    { cmd: "ping alternance-2027", out: "Recherche d'un mastère infra réseaux & cloud en alternance ✔" },
  ];

  const prompt = '<span class="prompt">alexis@portfolio:~$</span> ';

  if (reduceMotion) {
    term.innerHTML = lines
      .map((l) => `<div>${prompt}${l.cmd}</div><div class="output">${l.out}</div>`)
      .join("");
    return;
  }

  let i = 0;

  function typeLine() {
    if (i >= lines.length) {
      const cursorLine = document.createElement("div");
      cursorLine.innerHTML = prompt + '<span class="cursor">█</span>';
      term.appendChild(cursorLine);
      return;
    }

    const { cmd, out } = lines[i];
    const line = document.createElement("div");
    line.innerHTML = prompt + '<span class="cmd"></span>';
    term.appendChild(line);
    const cmdSpan = line.querySelector(".cmd");

    let c = 0;
    const typer = setInterval(() => {
      cmdSpan.textContent = cmd.slice(0, ++c);
      if (c === cmd.length) {
        clearInterval(typer);
 setTimeout(() => {
   const output = document.createElement("div");
          output.className = "output";
          output.textContent = out;
   term.appendChild(output);
   i++;
          setTimeout(typeLine, 500);
        }, 300);
      }
    }, 55);
  }

  // Démarre quand le terminal devient visible
  const obs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      obs.disconnect();
      typeLine();
    }
  });
  obs.observe(term);
}

/* ---------- 7. Apparition des éléments au scroll ----------
   HTML : ajouter la classe "reveal" aux éléments à animer */
function initReveal(reduceMotion) {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("visible"));
    return;
  }

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
   obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  items.forEach((el) => obs.observe(el));
}

/* ---------- 8. Compteurs animés ----------
   HTML : <span class="counter" data-target="12">0</span> */
function initCounters(reduceMotion) {
  const counters = document.querySelectorAll(".counter");
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseInt(el.dataset.target, 10) || 0;
    if (reduceMotion) {
      el.textContent = target;
      return;
    }
    const duration = 1500;
    const start = performance.now();
    const frame = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.floor(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = target;
    };
    requestAnimationFrame(frame);
  };

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animate(entry.target);
        obs.unobserve(entry.target);
      }
    });
  });
  counters.forEach((el) => obs.observe(el));
}

/* ---------- 9. Filtres des projets ----------
   HTML : <button class="filter-btn" data-filter="reseau">
          <article class="project-card" data-category="reseau cyber"> */
function initProjectFilters() {
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".project-card");
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      cards.forEach((card) => {
        const cats = (card.dataset.category || "").split(" ");
        const show = filter === "all" || cats.includes(filter);
        card.style.display = show ? "" : "none";
      });
    });
  });
}

/* ---------- 10. Formulaire de contact ----------
   Ouvre la messagerie de l'utilisateur avec le message prérempli
   (fonctionne sans serveur, idéal pour GitHub Pages). */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.querySelector("[name='name']")?.value.trim() || "";
    const email = form.querySelector("[name='email']")?.value.trim() || "";
    const message = form.querySelector("[name='message']")?.value.trim() || "";

    const subject = encodeURIComponent(`Contact portfolio — ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:campanac.alexis@orange.fr?subject=${subject}&body=${body}`;

    const status = document.getElementById("form-status");
    if (status) status.textContent = "Ta messagerie va s'ouvrir avec le message prêt à envoyer ✔";
  });
}

/* ---------- 11. Bouton « retour en haut » ---------- */
function initBackToTop() {
  let btn = document.getElementById("back-to-top");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "back-to-top";
    btn.setAttribute("aria-label", "Retour en haut");
    btn.textContent = "↑";
    Object.assign(btn.style, {
      position: "fixed",
      right: "20px",
      bottom: "20px",
      width: "44px",
      height: "44px",
      borderRadius: "50%",
      border: "1px solid rgba(0,229,255,.5)",
      background: "rgba(10,15,30,.85)",
      color: "#00e5ff",
      fontSize: "20px",
      cursor: "pointer",
      opacity: "0",
      pointerEvents: "none",
      transition: "opacity .3s",
      zIndex: "50",
    });
    document.body.appendChild(btn);
  }

  window.addEventListener(
    "scroll",
    () => {
      const show = window.scrollY > 400;
      btn.style.opacity = show ? "1" : "0";
      btn.style.pointerEvents = show ? "auto" : "none";
    },
    { passive: true }
  );
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* ---------- 12. Année automatique dans le pied de page ----------
   HTML : <span id="year"></span> */
function initYear() {
  const el = document.getElementById("year");
  if (el) el.textContent = new Date().getFullYear();
}