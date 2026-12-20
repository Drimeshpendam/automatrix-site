// Populate site from config
document.addEventListener("DOMContentLoaded", () => {
  const c = window.SITE_CONFIG;

  document.title = `${c.agency} — ${c.taglineName} Agency`;
  document.getElementById("hero-title").innerHTML = c.heroTitle;
  document.getElementById("hero-sub").textContent = c.tagline;
  document.getElementById("year").textContent = new Date().getFullYear();
  document.getElementById("agency-name").textContent = c.agency;
  document.getElementById("loc").textContent = c.location;

  // LinkedIn link in nav (add if configured)
  if (c.linkedin) {
    const nav = document.querySelector(".nav nav");
    const a = document.createElement("a");
    a.href = c.linkedin;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "LinkedIn";
    nav.insertBefore(a, nav.querySelector(".btn"));
  }

  // Stats
  const statsGrid = document.getElementById("stats-grid");
  c.stats.forEach(s => {
    const el = document.createElement("div");
    el.innerHTML = `<div class="stat-value">${s.value}</div><div class="stat-label">${s.label}</div>`;
    statsGrid.appendChild(el);
  });

  // Contact form → emailed to agency inbox via FormSubmit (falls back to mailto)
  const form = document.getElementById("contact-form");
  const formBtn = form.querySelector("button[type=submit]");
  const formMsg = document.createElement("p");
  formMsg.className = "form-note";
  formMsg.setAttribute("role", "status");
  form.appendChild(formMsg);

  if (c.bookingUrl) {
    const book = document.createElement("a");
    book.href = c.bookingUrl;
    book.target = "_blank";
    book.rel = "noopener";
    book.className = "btn btn-ghost btn-block";
    book.textContent = "Or book a free 15-min call →";
    form.insertBefore(book, formBtn.nextSibling);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    if (!fd.get("name") || !fd.get("email") || !fd.get("details")) {
      formMsg.textContent = "Please fill in name, email and project details.";
      return;
    }
    formBtn.disabled = true;
    formMsg.textContent = "Sending…";
    try {
      const payload = Object.fromEntries(fd.entries());
      payload._subject = `Project Inquiry — ${fd.get("service")} — ${fd.get("company") || fd.get("name")}`;
      payload._replyto = fd.get("email");
      payload._template = "table";
      payload._captcha = "false";
      if (c.clickupEmail) payload._cc = c.clickupEmail;
      const res = await fetch(`https://formsubmit.co/ajax/${c.email}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || data.success === "false") throw new Error("send failed");
      form.reset();
      formMsg.textContent = "Thanks! Your request is in. We'll reply within 24 hours.";
    } catch (err) {
      formMsg.textContent = "Couldn't send automatically — opening your email app instead.";
      openMailto(fd);
    } finally {
      formBtn.disabled = false;
    }
  });

  function openMailto(fd) {
    const body = [
      `Name: ${fd.get("name")}`,
      `Email: ${fd.get("email")}`,
      `Company: ${fd.get("company") || "-"}`,
      `Budget: ${fd.get("budget") || "-"}`,
      `Service needed: ${fd.get("service")}`,
      ``,
      `Project details:`,
      fd.get("details"),
    ].join("\n");
    const subject = encodeURIComponent(`Project Inquiry — ${fd.get("service")} — ${fd.get("company") || fd.get("name")}`);
    window.location.href = `mailto:${c.email}?subject=${subject}&body=${encodeURIComponent(body)}`;
  }

  // Case study filters
  const filterBar = document.getElementById("case-filters");
  const caseCards = document.querySelectorAll("#case-grid .card");
  const noResults = document.getElementById("no-results");
  if (filterBar) {
    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      filterBar.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      let visible = 0;
      caseCards.forEach(card => {
        const show = f === "all" || card.dataset.cat.split(" ").includes(f);
        card.style.display = show ? "" : "none";
        if (show) visible++;
      });
      if (noResults) noResults.hidden = visible !== 0;
    });
  }

  // Live dashboard simulation
  const statuses = ["t-pass", "t-run", "t-queue"];
  const labels = { "t-pass": "Passed", "t-run": "Running", "t-queue": "Queued" };
  const rows = document.querySelectorAll(".t-row .t-status");
  const dashStatus = document.getElementById("dash-status");
  const statTests = document.getElementById("stat-tests");
  const messages = [
    "AI pipeline active — generating test cases from Jira tickets…",
    "Regression suite executing — 1,240 tests across 3 environments…",
    "Flaky-test detector quarantined 2 unstable specs…",
    "Coverage analyzer found 14 untested API endpoints…",
    "AutoMatrix framework compiling report for client review…",
  ];
  let msgIdx = 0, testCount = 1240;
  setInterval(() => {
    // Random row → Running, random other → Passed
    const r1 = rows[Math.floor(Math.random() * rows.length)];
    r1.className = "t-status t-run"; r1.textContent = "Running";
    setTimeout(() => {
      r1.className = "t-status t-pass"; r1.textContent = "Passed";
    }, 1800);
    // Tick test counter + pass rate jitter
    testCount += Math.floor(Math.random() * 4) + 1;
    statTests.textContent = testCount.toLocaleString();
    // Rotate status message
    msgIdx = (msgIdx + 1) % messages.length;
    dashStatus.textContent = messages[msgIdx];
  }, 3200);

  // AI agent flow animation
  const flowNodes = document.querySelectorAll("#agent-flow .flow-node");
  const flowStatus = document.getElementById("flow-status");
  const stepMsgs = [
    "Trigger received — reading Jira ticket and user story…",
    "Test-design agent writing structured test cases…",
    "Manual-testing agent running exploratory checks…",
    "Bug-triage agent filing defects with steps & evidence…",
    "Automation agent generating executable test scripts…",
    "CI agent triggering Jenkins pipeline and collecting results…",
    "Knowledge agent saving cases to the test database…",
    "Jira agent transitioning tickets, commenting & closing…",
    "Docs agent syncing Confluence pages automatically…",
    "Release agent drafting stakeholder-ready release notes…",
    "Run complete — learning from results. Awaiting next trigger…",
  ];
  let fi = -1;
  if (flowNodes.length && flowStatus) {
    setInterval(() => {
      fi = (fi + 1) % (flowNodes.length + 1);
      flowNodes.forEach((n, i) => {
        n.classList.toggle("done", i < fi);
        n.classList.toggle("active", i === fi);
      });
      flowStatus.textContent = stepMsgs[Math.min(fi, stepMsgs.length - 1)];
    }, 1700);
  }

  // Scroll-reveal animations
  const revealEls = document.querySelectorAll(".card, .step, .price-card, .stack-group, .service-group");
  revealEls.forEach(el => el.classList.add("reveal"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => io.observe(el));
});
