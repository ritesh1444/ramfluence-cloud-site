/* ============================================================
   RAMFLUENCE — service.js  (dedicated service pages)
   Data-driven: #slug in the URL selects the service.
   Reuses the homepage design system (style.css).
   ============================================================ */
(() => {
  "use strict";
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TOUCH = matchMedia("(hover:none)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lerp = (a, b, t) => a + (b - a) * t;
  const svg = (v) => `<svg viewBox="0 0 24 24">${v}</svg>`;

  const G = {
    web: '<rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 8h18M6 6h.01M8.4 6h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    app: '<rect x="7" y="3" width="10" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 18h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    design: '<path d="M4 20l1-4 9-9 3 3-9 9-4 1z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M13.5 6.5l3 3" stroke="currentColor" stroke-width="1.6"/>',
    brand: '<path d="M12 3l2.3 6L21 11l-6.7 2L12 21l-2.3-8L3 11l6.7-2z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
    trend: '<path d="M4 15l5-5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 6h4v4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    ai: '<rect x="7" y="7" width="10" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    chat: '<path d="M12 3a9 9 0 00-9 9 9 9 0 001.3 4.7L3 21l4.5-1.2A9 9 0 1012 3z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    crm: '<path d="M4 19V9M9 19V5M14 19v-7M19 19v-4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    cloud: '<path d="M7 18a4 4 0 010-8 5 5 0 019.6-1.3A3.5 3.5 0 1118 18H7z" fill="none" stroke="currentColor" stroke-width="1.5"/>',
    gauge: '<path d="M4 18a8 8 0 1116 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M12 18l4-5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    shield: '<path d="M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    rocket: '<path d="M5 15c-1 1-1.5 4-1.5 4s3-.5 4-1.5M14 4c3 0 6 3 6 6-1.5 4-5.5 7-9 8l-3-3c1-3.5 4-7.5 8-9z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="15" cy="9" r="1.4" fill="currentColor"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 13l9 5 9-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    spark: '<path d="M12 3v6M12 15v6M3 12h6M15 12h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="12" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    bolt: '<path d="M13 3L5 13h5l-1 8 8-11h-5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    users: '<circle cx="9" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 19a5.5 5.5 0 0111 0M16 6a3 3 0 010 6M15 19a5.5 5.5 0 016-2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    arr: '<path d="M3 8h9M8 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  // tech chip helper: [name, 2-letter, color]
  const T = {
    react: ["React", "Re", "#61dafb"], next: ["Next.js", "Nx", "#8fb7ff"], node: ["Node.js", "Nd", "#83cd29"],
    flutter: ["Flutter", "Fl", "#54c5f8"], swift: ["Swift", "Sw", "#f2724d"], kotlin: ["Kotlin", "Kt", "#a97bff"],
    figma: ["Figma", "Fg", "#f2724d"], python: ["Python", "Py", "#ffd43b"], aws: ["AWS", "Aw", "#ff9900"],
    gcloud: ["Google Cloud", "Gc", "#4285f4"], docker: ["Docker", "Dk", "#2496ed"], pg: ["Postgres", "Pg", "#4d8bff"],
    ga: ["GA4", "Ga", "#f9ab00"], meta: ["Meta Ads", "Mt", "#4d8bff"], google: ["Google Ads", "Go", "#34a853"],
    openai: ["OpenAI", "Ai", "#10a37f"], claude: ["Claude", "Cl", "#d97757"], wa: ["WhatsApp", "Wa", "#25d366"],
    laravel: ["Laravel", "La", "#ff5b52"], webflow: ["Webflow", "Wf", "#4d8bff"], hubspot: ["HubSpot", "Hs", "#ff7a59"],
  };

  const WORKG = ["linear-gradient(140deg,#5b8bff,#8b5cf6)", "linear-gradient(140deg,#22d3ee,#5b8bff)", "linear-gradient(140deg,#f472b6,#8b5cf6)", "linear-gradient(140deg,#22c55e,#38bdf8)", "linear-gradient(140deg,#fbbf24,#f472b6)"];

  const FAQ_COMMON = [
    ["How do we get started?", "Book a free audit call. We'll understand your goals, scope the work and send a clear plan with timeline and pricing — usually within a day."],
    ["Do you offer ongoing support?", "Yes. Every project can move onto a monthly retainer for maintenance, iteration and growth once it's live."],
  ];

  const SERVICES = {
    "website-development": {
      title: ["Website", "Development"], color: "#5b8bff", icon: "web",
      sub: "Custom websites, landing pages and web apps that load fast, rank well and turn visitors into customers.",
      chips: ["Business sites", "E-commerce", "Web apps", "CMS", "SEO-ready"],
      features: [["web", "Design → Build → Launch", "A full team from wireframe to go-live — no handoffs, no gaps."], ["gauge", "100 Lighthouse", "Fast, accessible and SEO-ready by default on every page."], ["layers", "CMS & E-commerce", "Edit content yourself and sell with a one-tap checkout."]],
      tech: ["react", "next", "node", "figma", "aws"],
      work: [["Aurora Retail", "E-commerce flagship"], ["Trellis", "SaaS marketing site"], ["Nimbus", "Landing page"]],
      faq: [["What tech do you build on?", "Modern React / Next.js with a headless CMS, or Webflow for content-led sites — whichever fits your team best."]],
    },
    "app-development": {
      title: ["App", "Development"], color: "#22d3ee", icon: "app",
      sub: "Native-feel iOS, Android and cross-platform apps — from prototype to the app stores.",
      chips: ["iOS", "Android", "Flutter", "React Native", "Enterprise"],
      features: [["app", "One codebase, every platform", "React Native or Flutter for native quality at startup speed."], ["rocket", "Store launch, handled", "We ship to the App Store and Play Store — review included."], ["shield", "Secure & scalable", "Biometric auth, payments and analytics wired in from day one."]],
      tech: ["flutter", "react", "swift", "kotlin", "node"],
      work: [["PayGlide", "Fintech app"], ["Kola", "Marketplace app"], ["Bloom", "D2C companion app"]],
      faq: [["Native or cross-platform?", "We recommend cross-platform for most products — one codebase, faster launch — and go fully native when performance demands it."]],
    },
    "ui-ux": {
      title: ["UI / UX", "Design"], color: "#a78bfa", icon: "design",
      sub: "Research-backed interfaces people love to use — from wireframes to a living design system.",
      chips: ["Web UI", "Mobile UI", "SaaS UI", "Dashboards", "Prototypes"],
      features: [["design", "Research first", "We design for real users, not guesses — flows validated before code."], ["layers", "Design systems", "Reusable components so your product scales without drift."], ["spark", "Interactive prototypes", "Clickable, motion-rich prototypes to test before you build."]],
      tech: ["figma", "react", "next"],
      work: [["Trellis", "SaaS dashboard"], ["PayGlide", "Mobile UX"], ["Lumen", "Design system"]],
      faq: [["Do you hand off dev-ready files?", "Yes — annotated Figma, tokens and a component library your engineers can build from directly."]],
    },
    branding: {
      title: ["Brand", "Identity"], color: "#f472b6", icon: "brand",
      sub: "Logos, identities and creative direction that make your business unforgettable.",
      chips: ["Logo Design", "Brand Identity", "Packaging", "Guidelines", "Creative Direction"],
      features: [["brand", "Distinct identity", "A logo and system that stand out and scale everywhere."], ["layers", "Brand guidelines", "Clear rules so your brand stays consistent across every touchpoint."], ["spark", "Creative direction", "Art direction for campaigns, social and packaging."]],
      tech: ["figma"],
      work: [["Zaffron", "Full identity"], ["Lumen", "Rebrand"], ["Bloom", "Packaging"]],
      faq: [["What's included in a brand project?", "Discovery, logo suite, colour and type system, usage guidelines and starter assets for web and social."]],
    },
    "digital-marketing": {
      title: ["Digital", "Marketing"], color: "#22c55e", icon: "trend",
      sub: "SEO, paid ads and content that turn attention into revenue — measured end to end.",
      chips: ["SEO", "Google Ads", "Meta Ads", "Content", "Analytics"],
      features: [["trend", "Performance marketing", "Meta and Google campaigns optimised to a real ROAS target."], ["gauge", "SEO that compounds", "Technical + content SEO that keeps paying off over time."], ["users", "Content & social", "Reels, posts and campaigns that build an audience."]],
      tech: ["meta", "google", "ga", "hubspot"],
      work: [["Nimbus", "Growth campaign"], ["Sora Labs", "SEO + paid"], ["Bloom", "Social growth"]],
      faq: [["How do you report results?", "Live dashboards plus a monthly readout — traffic, leads, ROAS and what we're changing next."]],
    },
    ai: {
      title: ["AI", "Solutions"], color: "#8b5cf6", icon: "ai",
      sub: "AI agents, chatbots and automation that resolve conversations and remove busywork.",
      chips: ["AI Agents", "Chatbots", "Automation", "Voice AI", "RAG"],
      features: [["ai", "Autonomous agents", "Multi-step agents that reason, remember and take action."], ["bolt", "Workflow automation", "Connect your tools and let AI handle the repetitive work."], ["shield", "Guardrails & handoff", "Safe by design, with clean human-handoff when it matters."]],
      tech: ["openai", "claude", "python", "node", "pg"],
      work: [["Bloom", "Support agent"], ["PayGlide", "Onboarding bot"], ["Sora Labs", "Content automation"]],
      faq: [["Which AI models do you use?", "We build on leading models — Claude, OpenAI and Gemini — and pick per use-case for quality, latency and cost."]],
    },
    "whatsapp-api": {
      title: ["WhatsApp", "Business API"], color: "#25d366", icon: "chat",
      sub: "Official WhatsApp Business API — broadcasts, chatbots and automation with 42ms delivery.",
      chips: ["Cloud API", "Broadcasts", "Chatbots", "Automations", "Webhooks"],
      features: [["chat", "Official API", "Compliant WhatsApp Cloud API with rich templates."], ["bolt", "Automations & flows", "Order updates, reminders and bots — fully automated."], ["gauge", "99.9% delivery", "Fast, reliable routing with reply and status webhooks."]],
      tech: ["wa", "node", "pg", "aws"],
      work: [["Bloom", "WhatsApp automation"], ["Aurora Retail", "Order bot"], ["Nimbus", "Broadcast campaigns"]],
      faq: [["Do you handle Meta verification?", "Yes — we set up your WhatsApp Business account, verification and templates end to end."]],
    },
    crm: {
      title: ["CRM", "Development"], color: "#38bdf8", icon: "crm",
      sub: "Custom CRMs and pipelines that update themselves from every conversation.",
      chips: ["Pipelines", "Automations", "Lead scoring", "Integrations", "Reporting"],
      features: [["crm", "Custom pipelines", "A CRM shaped around how your team actually sells."], ["bolt", "Auto-captured data", "Contacts and deals populated from chats, forms and calls."], ["trend", "Forecasts & reports", "Lead scoring and dashboards leaders can trust."]],
      tech: ["node", "pg", "react", "hubspot"],
      work: [["PayGlide", "Sales CRM"], ["Nimbus", "Lead pipeline"], ["Zaffron", "Ops CRM"]],
      faq: [["Custom or off-the-shelf?", "We build custom when your process is a differentiator, and configure tools like HubSpot when speed matters more."]],
    },
    cloud: {
      title: ["Cloud", "Solutions"], color: "#60a5fa", icon: "cloud",
      sub: "Scalable, secure infrastructure — the backbone your product runs on.",
      chips: ["Auto-scaling", "Edge delivery", "CI/CD", "Security", "Monitoring"],
      features: [["cloud", "Elastic infrastructure", "Multi-region, auto-scaling setups that grow with you."], ["shield", "Secure by default", "Encryption, private networking and best-practice IAM."], ["gauge", "CI/CD & monitoring", "Ship confidently with pipelines and real-time observability."]],
      tech: ["aws", "gcloud", "docker", "pg"],
      work: [["PayGlide", "Cloud platform"], ["Trellis", "Edge delivery"], ["Kola", "Scalable backend"]],
      faq: [["Which cloud do you use?", "Primarily AWS and Google Cloud — we pick based on your stack, budget and compliance needs."]],
    },
  };

  /* ---------- render ---------- */
  function render() {
    const slug = (location.hash || "#website-development").slice(1);
    const s = SERVICES[slug] || SERVICES["website-development"];
    document.documentElement.style.setProperty("--c", s.color);
    document.title = `Ramfluence — ${s.title.join(" ")}`;

    // hero
    $("#svchero").innerHTML =
      `<div class="svchero__glow" style="--c:${s.color}"></div>` +
      `<div class="svchero__inner">` +
      `<div class="svchero__badge" style="--c:${s.color}">${svg(G[s.icon])}</div>` +
      `<span class="svchero__kick" style="color:${s.color}">Ramfluence Service</span>` +
      `<h1>${s.title[0]} <span class="grad">${s.title[1] || ""}</span></h1>` +
      `<p class="svchero__sub">${s.sub}</p>` +
      `<div class="svchero__actions"><a class="btn btn--solid btn--lg" href="index.html#contact" data-magnetic><span>Start a project</span>${svg(G.arr)}</a><a class="btn btn--glass btn--lg" href="#work" data-magnetic>See work</a></div>` +
      `<div class="svchero__chips">${s.chips.map((c) => `<span>${c}</span>`).join("")}</div>` +
      `</div>`;

    // features (reuse .svc / .svc__card)
    $("#svcFeat").innerHTML = s.features.map((f) =>
      `<article class="svc__card" data-tilt style="--c:${s.color}"><span class="svc__ico">${svg(G[f[0]] || G.spark)}</span><h3>${f[1]}</h3><p>${f[2]}</p></article>`
    ).join("");

    // tech
    $("#svcTech").innerHTML = s.tech.map((k) => { const t = T[k]; return `<div class="tech" style="--c:${t[2]}"><span class="tech__ico">${t[1]}</span><b>${t[0]}</b></div>`; }).join("");

    // work
    $("#svcWork").innerHTML = s.work.map((w, i) =>
      `<a class="work__card" href="index.html#cases"><span class="work__thumb" style="--g:${WORKG[i % WORKG.length]}"></span><span class="work__cat">${w[1]}</span><span class="work__go">${svg(G.arr)}</span><span class="work__meta"><b>${w[0]}</b><i>${s.title.join(" ")}</i></span></a>`
    ).join("");

    // faq
    const faqs = [...s.faq, ...FAQ_COMMON];
    $("#svcFaq").innerHTML = faqs.map((f) => `<div class="faq__item"><button class="faq__q">${f[0]}<span class="faq__ico" aria-hidden="true"></span></button><div class="faq__a"><p>${f[1]}</p></div></div>`).join("");

    const ct = $("#ctaTitle"); if (ct) ct.innerHTML = `Let's build your <span class="grad">${s.title.join(" ").toLowerCase()}</span>.`;

    bindDynamic();
  }

  /* ---------- interactions bound after render ---------- */
  function bindDynamic() {
    // reveal cards
    const cards = $$(".svc__card,.work__card,.tech");
    if (RM || !("IntersectionObserver" in window)) cards.forEach((c) => c.classList.add("shown"));
    else {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        const sib = [...e.target.parentElement.children];
        e.target.style.transitionDelay = Math.min(sib.indexOf(e.target) * 0.05, 0.4) + "s";
        e.target.classList.add("shown");
        io.unobserve(e.target);
      }), { threshold: 0.15 });
      cards.forEach((c) => io.observe(c));
    }
    // tilt
    if (!TOUCH) $$("[data-tilt]").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `perspective(900px) rotateX(${((0.5 - (e.clientY - r.top) / r.height) * 8).toFixed(2)}deg) rotateY(${(((e.clientX - r.left) / r.width - 0.5) * 10).toFixed(2)}deg)`;
      });
      el.addEventListener("mouseleave", () => (el.style.transform = ""));
    });
    // magnetic (new hero buttons)
    if (!TOUCH) $$("[data-magnetic]").forEach((el) => {
      if (el.dataset.mag) return; el.dataset.mag = "1";
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - (r.left + r.width / 2)) * 0.35}px,${(e.clientY - (r.top + r.height / 2)) * 0.35}px)`;
      });
      el.addEventListener("mouseleave", () => { hasGSAP ? gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1,0.4)", clearProps: "transform" }) : (el.style.transform = ""); });
    });
    // faq accordion
    $$(".faq__q").forEach((q) => q.addEventListener("click", () => {
      const item = q.parentElement, a = $(".faq__a", item), open = item.classList.contains("is-open");
      $$(".faq__item").forEach((it) => { it.classList.remove("is-open"); $(".faq__a", it).style.maxHeight = null; });
      if (!open) { item.classList.add("is-open"); a.style.maxHeight = a.scrollHeight + "px"; }
    }));
  }

  /* ---------- global interactions ---------- */
  (function cursor() {
    if (TOUCH) return;
    const el = $(".cursor"), dot = $(".cursor__dot"), ring = $(".cursor__ring");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`; }, { passive: true });
    addEventListener("mousedown", () => el.classList.add("is-down"));
    addEventListener("mouseup", () => el.classList.remove("is-down"));
    (function loop() { rx = lerp(rx, mx, 0.18); ry = lerp(ry, my, 0.18); ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
    document.addEventListener("mouseover", (e) => { if (e.target.closest("a,button,[data-tilt],.faq__q,input")) el.classList.add("is-hover"); });
    document.addEventListener("mouseout", (e) => { if (e.target.closest("a,button,[data-tilt],.faq__q,input")) el.classList.remove("is-hover"); });
  })();

  (function nav() {
    const nav = $("#nav");
    const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 24);
    onScroll(); addEventListener("scroll", onScroll, { passive: true });
  })();

  (function smooth() {
    if (RM || typeof window.Lenis === "undefined") return;
    const lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const id = a.getAttribute("href"); if (id.length < 2) return;
      const t = $(id); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { offset: -80, duration: 1.2 });
    }));
  })();

  // section-head reveals
  (function reveals() {
    const rise = $$(".rise");
    if (RM || !("IntersectionObserver" in window)) { rise.forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; }); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      if (hasGSAP) gsap.to(e.target, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out" });
      else { e.target.style.opacity = 1; e.target.style.transform = "none"; }
      io.unobserve(e.target);
    }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rise.forEach((el) => io.observe(el));
  })();

  render();
  addEventListener("hashchange", () => { render(); scrollTo({ top: 0, behavior: "instant" in document.documentElement.style ? "instant" : "auto" }); });
})();
