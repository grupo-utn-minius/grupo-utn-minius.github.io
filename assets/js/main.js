/* ==========================================================================
   MINIUS — Grupo I+D UTN (UTN Facultad Regional Avellaneda)
   Interactive Rendering, Filtering, Tabs & Navigation Controller
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.MINIUS_DATA;
  if (!DATA) return;

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------------------
     0. Hero Emblem Infinite-Loop Video Safeguard
     ------------------------------------------------------------------------ */
  const heroVideo = document.getElementById("heroEmblemVideo");
  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.loop = true;
    const ensurePlay = () => {
      const p = heroVideo.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    };
    ensurePlay();
    heroVideo.addEventListener("ended", () => {
      heroVideo.currentTime = 0;
      ensurePlay();
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && heroVideo.paused) ensurePlay();
    });
  }

  /* ------------------------------------------------------------------------
     1. Mobile Navigation & Active Scroll Spy
     ------------------------------------------------------------------------ */
  const menuBtn = document.getElementById("mobileMenuBtn");
  const mainNav = document.getElementById("mainNav");

  if (menuBtn && mainNav) {
    menuBtn.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  const navLinks = Array.from(document.querySelectorAll(".nav-link[href^='#']"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function updateActiveNav() {
    const scrollPos = window.scrollY + 130;
    let activeId = sections[0] ? sections[0].id : "";
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
    });
  }

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();

  /* ------------------------------------------------------------------------
     2. Generic UTN-FRA Tab Groups
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-tab-group]").forEach((group) => {
    const buttons = group.querySelectorAll(".utn-tab-btn");
    const panels = group.querySelectorAll(".tab-panel");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab-target");
        buttons.forEach((b) => {
          const isMatch = b === btn;
          b.classList.toggle("active", isMatch);
          b.setAttribute("aria-selected", String(isMatch));
        });
        panels.forEach((p) => {
          p.classList.toggle("active", p.id === target);
        });
      });
    });
  });

  /* ------------------------------------------------------------------------
     3. Render Plan de Trabajo 2024-2030 (with filter pills & search)
     ------------------------------------------------------------------------ */
  const workPlanContainer = document.getElementById("workPlanList");
  const workPlanSearch = document.getElementById("workPlanSearch");
  const workPlanFilters = document.querySelectorAll("[data-wp-filter]");
  let currentWpFilter = "all";

  function renderWorkPlan() {
    if (!workPlanContainer) return;
    const query = (workPlanSearch ? workPlanSearch.value : "").trim().toLowerCase();

    const filtered = DATA.workPlan.filter((item) => {
      const matchesStatus = currentWpFilter === "all" || item.status === currentWpFilter;
      const haystack = `${item.title} ${item.description} ${item.type} ${item.period} ${(item.tags || []).join(" ")}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      return matchesStatus && matchesQuery;
    });

    if (filtered.length === 0) {
      workPlanContainer.innerHTML =
        '<div class="panel-card" style="grid-column:1/-1;"><p style="margin:0;">No se encontraron actividades para el criterio seleccionado.</p></div>';
      return;
    }

    workPlanContainer.innerHTML = filtered
      .map((item) => {
        const badgeClass =
          item.status === "aprobado"
            ? "status-aprobado"
            : item.status === "en-curso"
            ? "status-curso"
            : item.status === "evaluacion"
            ? "status-eval"
            : "status-proy";

        const linksHTML = item.links
          ? `<div class="project-links">${item.links
              .map(
                (l) =>
                  `<a href="${escapeHTML(l.url)}" target="_blank" rel="noopener noreferrer">↗ ${escapeHTML(l.label)}</a>`
              )
              .join("")}</div>`
          : "";

        const tagsHTML = item.tags
          ? `<div class="tag-row">${item.tags
              .map((t) => `<span class="tech-tag">${escapeHTML(t)}</span>`)
              .join("")}</div>`
          : "";

        return `
          <article class="project-card ${item.featured ? "featured" : ""}">
            <div class="project-meta-top">
              <span class="project-period">${escapeHTML(item.period)} · ${escapeHTML(item.type)}</span>
              <span class="status-badge ${badgeClass}">${escapeHTML(item.statusLabel)}</span>
            </div>
            <h4>${escapeHTML(item.title)}</h4>
            <p>${escapeHTML(item.description)}</p>
            ${linksHTML}
            ${tagsHTML}
          </article>
        `;
      })
      .join("");
  }

  workPlanFilters.forEach((btn) => {
    btn.addEventListener("click", () => {
      workPlanFilters.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentWpFilter = btn.getAttribute("data-wp-filter");
      renderWorkPlan();
    });
  });

  if (workPlanSearch) {
    workPlanSearch.addEventListener("input", renderWorkPlan);
  }
  renderWorkPlan();

  /* ------------------------------------------------------------------------
     4. Render Accredited PIDs & Internal Lab Projects
     ------------------------------------------------------------------------ */
  const pidsContainer = document.getElementById("accreditedPidsList");
  if (pidsContainer) {
    pidsContainer.innerHTML = DATA.accreditedPIDs
      .map(
        (pid) => `
        <article class="project-card">
          <div class="project-meta-top">
            <span class="project-period">${escapeHTML(pid.period)}</span>
            <span class="status-badge status-code">${escapeHTML(pid.code)}</span>
          </div>
          <h4>${escapeHTML(pid.title)}</h4>
          <p><strong>${escapeHTML(pid.direction)}</strong></p>
        </article>
      `
      )
      .join("");
  }

  const labProjectsContainer = document.getElementById("labProjectsList");
  if (labProjectsContainer) {
    labProjectsContainer.innerHTML = DATA.labProjects
      .map(
        (proj) => `
        <article class="project-card">
          <div class="project-meta-top">
            <span class="project-period">${escapeHTML(proj.period)}</span>
            <span class="status-badge status-proy">I+D Laboratorio</span>
          </div>
          <h4>${escapeHTML(proj.title)}</h4>
          <p>${escapeHTML(proj.detail)}</p>
        </article>
      `
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     5. Render Permanent Staff (filterable + searchable)
     ------------------------------------------------------------------------ */
  const staffContainer = document.getElementById("staffList");
  const staffSearch = document.getElementById("staffSearch");
  const staffFilters = document.querySelectorAll("[data-staff-filter]");
  let currentStaffFilter = "all";

  function getInitials(fullName) {
    const cleaned = String(fullName)
      .replace(/\b(Esp\.|Mg\.|Dr\.|Lic\.|Ing\.)\s*/gi, "")
      .trim();
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "UTN";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function renderStaff() {
    if (!staffContainer) return;
    const query = (staffSearch ? staffSearch.value : "").trim().toLowerCase();

    const filtered = DATA.permanentStaff.filter((person) => {
      const matchesGroup = currentStaffFilter === "all" || person.group === currentStaffFilter;
      const haystack = `${person.name} ${person.category} ${person.role} ${person.area} ${person.bio}`.toLowerCase();
      return matchesGroup && (!query || haystack.includes(query));
    });

    if (filtered.length === 0) {
      staffContainer.innerHTML =
        '<div class="panel-card" style="grid-column:1/-1;"><p style="margin:0;">No se encontraron integrantes con ese criterio de búsqueda.</p></div>';
      return;
    }

    staffContainer.innerHTML = filtered
      .map((p) => {
        const initials = getInitials(p.name);
        const photoSrc = p.photo ? escapeHTML(p.photo) : "";
        const linkedinHTML = p.linkedin
          ? `<div class="staff-actions">
              <a href="${escapeHTML(p.linkedin)}" class="staff-linkedin-link" target="_blank" rel="noopener noreferrer" aria-label="Perfil de LinkedIn de ${escapeHTML(p.name)}">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z"/></svg>
                <span>LinkedIn ↗</span>
              </a>
            </div>`
          : "";
        return `
        <article class="staff-card ${p.isDirector ? "director" : ""}">
          <div class="staff-photo-wrap" aria-label="Foto de perfil de ${escapeHTML(p.name)}">
            ${
              photoSrc
                ? `<img src="${photoSrc}" alt="Foto personal de ${escapeHTML(p.name)}" class="staff-photo" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';">`
                : ""
            }
            <div class="staff-photo-placeholder" style="${photoSrc ? "display:none;" : "display:flex;"}">
              <svg class="staff-photo-silhouette" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                <circle cx="12" cy="8.5" r="3.75"/>
                <path d="M5 19.5c0-3.6 3.1-6 7-6s7 2.4 7 6"/>
              </svg>
              <span class="staff-photo-initials">${escapeHTML(initials)}</span>
              <span class="staff-photo-hint">Foto ${escapeHTML(p.id)}</span>
            </div>
          </div>
          <div class="staff-info">
            <div class="staff-header">
              <h4 class="staff-name">${escapeHTML(p.name)}</h4>
              <span class="staff-role-tag">${escapeHTML(p.category)}</span>
            </div>
            <div class="staff-meta">
              <span>${escapeHTML(p.role)}</span>
              <span>· ${escapeHTML(p.area)}</span>
              <span>· ${escapeHTML(p.hours)}</span>
            </div>
            <p class="staff-bio">${escapeHTML(p.bio)}</p>
            ${linkedinHTML}
          </div>
        </article>
      `;
      })
      .join("");
  }

  staffFilters.forEach((btn) => {
    btn.addEventListener("click", () => {
      staffFilters.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentStaffFilter = btn.getAttribute("data-staff-filter");
      renderStaff();
    });
  });

  if (staffSearch) {
    staffSearch.addEventListener("input", renderStaff);
  }
  renderStaff();

  /* ------------------------------------------------------------------------
     6. Semillero STEAM & Glossary Accordions
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-accordion-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-accordion-toggle");
      const content = document.getElementById(targetId);
      if (!content) return;
      const isOpen = content.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
      const icon = btn.querySelector("[data-accordion-icon]");
      if (icon) icon.textContent = isOpen ? "−" : "+";
    });
  });

  /* ------------------------------------------------------------------------
     7. Render Scientific Production, Transfers, Networks & Outreach
     ------------------------------------------------------------------------ */
  const transfersContainer = document.getElementById("transfersList");
  if (transfersContainer) {
    transfersContainer.innerHTML = DATA.transfers
      .map(
        (t) => `
        <div class="output-item">
          <div class="output-year">${escapeHTML(t.year)}</div>
          <div class="output-body">
            <h4>${escapeHTML(t.title)}</h4>
            <p><strong>${escapeHTML(t.recipient)}</strong> · ${escapeHTML(t.authors)}</p>
            <p>${escapeHTML(t.detail)} ${
          t.url
            ? `<a href="${escapeHTML(t.url)}" target="_blank" rel="noopener noreferrer">Visitar plataforma ↗</a>`
            : ""
        }</p>
          </div>
        </div>
      `
      )
      .join("");
  }

  const networksContainer = document.getElementById("networksList");
  if (networksContainer) {
    networksContainer.innerHTML = DATA.networks
      .map(
        (n) => `
        <article class="network-card">
          <span class="network-badge">${escapeHTML(n.modality)}</span>
          <h4>${escapeHTML(n.name)}</h4>
          <p style="font-size:0.88rem;color:#006d9f;font-weight:500;margin-bottom:8px;">${escapeHTML(n.org)}</p>
          <p style="font-size:0.92rem;color:#54595f;margin-bottom:8px;">${escapeHTML(n.detail)}</p>
          ${
            n.url
              ? `<a href="${escapeHTML(n.url)}" target="_blank" rel="noopener noreferrer" style="font-family:var(--font-ui);font-size:13px;font-weight:600;">Sitio oficial ↗</a>`
              : ""
          }
        </article>
      `
      )
      .join("");
  }

  const publicationsContainer = document.getElementById("publicationsList");
  if (publicationsContainer) {
    publicationsContainer.innerHTML = DATA.publications
      .map(
        (pub) => `
        <div class="output-item">
          <div class="output-year">${escapeHTML(pub.year)}</div>
          <div class="output-body">
            <span class="network-badge">${escapeHTML(pub.kind)}</span>
            <h4>${escapeHTML(pub.title)}</h4>
            <p><strong>Autores:</strong> ${escapeHTML(pub.authors)}</p>
            <p>${escapeHTML(pub.venue)} ${
          pub.url
            ? `<a href="${escapeHTML(pub.url)}" target="_blank" rel="noopener noreferrer">Enlace al repositorio ↗</a>`
            : ""
        }</p>
          </div>
        </div>
      `
      )
      .join("");
  }

  const outreachContainer = document.getElementById("outreachList");
  if (outreachContainer) {
    outreachContainer.innerHTML = DATA.conferencesAndOutreach
      .map(
        (ev) => `
        <div class="output-item">
          <div class="output-year">${escapeHTML(ev.year)}</div>
          <div class="output-body">
            <span class="network-badge">${escapeHTML(ev.category)}</span>
            <h4>${escapeHTML(ev.title)}</h4>
            <p>${escapeHTML(ev.detail)}</p>
          </div>
        </div>
      `
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     8. Searchable Acronyms Glossary
     ------------------------------------------------------------------------ */
  const glossaryContainer = document.getElementById("glossaryGrid");
  const glossarySearch = document.getElementById("glossarySearch");

  function renderGlossary() {
    if (!glossaryContainer) return;
    const q = (glossarySearch ? glossarySearch.value : "").trim().toLowerCase();
    const list = DATA.acronyms.filter(
      ([abbr, desc]) =>
        !q || abbr.toLowerCase().includes(q) || desc.toLowerCase().includes(q)
    );
    glossaryContainer.innerHTML = list
      .map(
        ([abbr, desc]) =>
          `<div class="glossary-item"><strong>${escapeHTML(abbr)}:</strong> ${escapeHTML(desc)}</div>`
      )
      .join("");
  }

  if (glossarySearch) {
    glossarySearch.addEventListener("input", renderGlossary);
  }
  renderGlossary();

  /* ------------------------------------------------------------------------
     9. Contact Form (Mailto Composer + Clean Feedback)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("miniusContactForm");
  const formFeedback = document.getElementById("formFeedback");

  if (contactForm && formFeedback) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("contactName").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      const topic = document.getElementById("contactTopic").value;
      const message = document.getElementById("contactMessage").value.trim();

      if (!name || !email || !message) return;

      const subject = encodeURIComponent(`[Web MINIUS] ${topic} — ${name}`);
      const body = encodeURIComponent(
        `Nombre / Institución: ${name}\nCorreo de contacto: ${email}\nÁrea de interés: ${topic}\n\nMensaje:\n${message}`
      );
      const mailtoLink = `mailto:minius@fra.utn.edu.ar?subject=${subject}&body=${body}`;

      formFeedback.innerHTML = `
        <strong>Consulta preparada para el Grupo UTN MINIUS.</strong><br>
        Puede enviar el mensaje directamente desde su cliente de correo haciendo clic aquí:
        <a href="${mailtoLink}" style="font-weight:600;text-decoration:underline;">Abrir correo a minius@fra.utn.edu.ar ↗</a>
      `;
      formFeedback.classList.add("show");
      contactForm.reset();
    });
  }
})();
