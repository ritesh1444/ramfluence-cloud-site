/* ============================================================
   RAMFLUENCE TECHNOLOGIES — main.js
   Boot sequence · custom cursor · magnetics · Lenis
   · GSAP reveals · Three.js cinematic Earth hero
   ============================================================ */
(() => {
  "use strict";

  const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TOUCH = window.matchMedia("(hover:none)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ========================================================
     0 · MARQUEE + product data
     ======================================================== */
  const PRODUCTS = [
    ["Website Development", "Sites & web apps", "#5b8bff", "web"],
    ["App Development", "iOS & Android", "#22d3ee", "app"],
    ["Digital Marketing", "SEO, social & ads", "#f472b6", "trend"],
    ["WhatsApp Business API", "Messaging & automation", "#22c55e", "chat"],
    ["Ashaeiynn", "Our own product", "#fbbf24", "sun"],
  ];
  const ICONS = {
    web: '<rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 8h18M6 6h.01M8.4 6h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    app: '<rect x="7" y="3" width="10" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 18h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    trend: '<path d="M4 15l5-5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 6h4v4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    chat: '<path d="M12 3a9 9 0 00-9 9 9 9 0 001.3 4.7L3 21l4.5-1.2A9 9 0 1012 3z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    sun: '<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
  };
  (function buildMarquee() {
    const row = $("#marqueeRow");
    if (!row) return;
    const CLIENTS = ["Aurora", "PayGlide", "Nimbus", "Zaffron", "Trellis", "Bloom", "Kola", "Lumen", "Sora Labs"];
    const item = (n) => `<div class="mq mq--logo"><b>${n}</b></div>`;
    row.innerHTML = [...CLIENTS, ...CLIENTS].map(item).join("");
  })();

  /* ========================================================
     1 · CUSTOM CURSOR + MAGNETIC
     ======================================================== */
  (function cursor() {
    if (TOUCH) return;
    const el = $(".cursor"), dot = $(".cursor__dot"), ring = $(".cursor__ring");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
    }, { passive: true });
    addEventListener("mousedown", () => el.classList.add("is-down"));
    addEventListener("mouseup", () => el.classList.remove("is-down"));
    (function loop() {
      rx = lerp(rx, mx, 0.18); ry = lerp(ry, my, 0.18);
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();
    const hot = "a,button,[data-magnetic],.mega__card,input,.hero__scroll";
    $$(hot).forEach((n) => {
      n.addEventListener("mouseenter", () => el.classList.add("is-hover"));
      n.addEventListener("mouseleave", () => el.classList.remove("is-hover"));
    });
  })();

  (function magnetic() {
    if (TOUCH) return;
    $$("[data-magnetic]").forEach((el) => {
      const strength = el.classList.contains("nav__logo") ? 0.25 : 0.4;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * strength;
        const y = (e.clientY - (r.top + r.height / 2)) * strength;
        el.style.transform = `translate(${x}px,${y}px)`;
      });
      el.addEventListener("mouseleave", () => {
        if (hasGSAP) gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1,0.4)", clearProps: "transform" });
        else el.style.transform = "";
      });
    });
  })();

  /* ========================================================
     2 · NAV scroll state + mobile burger
     ======================================================== */
  (function nav() {
    const nav = $("#nav");
    const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 24);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });

    const burger = $("#burger"), sheet = $("#navsheet"), grid = $("#sheetGrid");
    if (grid) grid.innerHTML = PRODUCTS.map((p) =>
      `<a href="#"><span class="mega__ico" style="--c:${p[2]}"><svg viewBox="0 0 24 24">${ICONS[p[3]]}</svg></span><b>${p[0]}</b><i>${p[1]}</i></a>`
    ).join("");

    let open = false;
    const setOpen = (v) => {
      open = v;
      burger.classList.toggle("is-open", v);
      burger.setAttribute("aria-expanded", String(v));
      document.body.classList.toggle("nav-open", v);
      if (v) {
        sheet.hidden = false;
        requestAnimationFrame(() => sheet.classList.add("is-open"));
        lenis && lenis.stop();
      } else {
        sheet.classList.remove("is-open");
        lenis && lenis.start();
        setTimeout(() => { if (!open) sheet.hidden = true; }, 460);
      }
    };
    burger && burger.addEventListener("click", () => setOpen(!open));
    sheet && $$("a", sheet).forEach((a) => a.addEventListener("click", () => setOpen(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && open) setOpen(false); });
  })();

  /* ========================================================
     3 · LENIS smooth scroll
     ======================================================== */
  let lenis = null;
  (function smooth() {
    if (RM || typeof window.Lenis === "undefined") return;
    lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    if (hasGSAP && window.ScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (id.length < 2) return;
        const t = document.querySelector(id);
        if (!t) return;
        e.preventDefault();
        lenis.scrollTo(t, { offset: -90, duration: 1.3 });
      });
    });
  })();

  /* ========================================================
     4 · COUNTERS
     ======================================================== */
  function runCounters(scope) {
    $$("[data-count]", scope || document).forEach((el) => {
      if (el.dataset.done) return;
      el.dataset.done = "1";
      const end = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals || "0", 10);
      const suf = el.dataset.suffix || "";
      const fmt = (v) => v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
      if (!hasGSAP) { el.textContent = fmt(end); return; }
      const o = { v: 0 };
      gsap.to(o, { v: end, duration: 1.8, ease: "power2.out", onUpdate: () => (el.textContent = fmt(o.v)) });
    });
  }

  /* ========================================================
     5 · REVEAL / HERO intro timeline
     ======================================================== */
  function heroReveal() {
    const words = $$(".hero__title .w i");
    if (!hasGSAP) {
      words.forEach((w) => (w.style.transform = "none"));
      $$("[data-reveal]").forEach((n) => (n.style.opacity = 1, n.style.transform = "none"));
      $$(".chip").forEach((c) => (c.style.opacity = 1));
      runCounters();
      return;
    }
    // clean, unit-consistent hidden state — GSAP owns yPercent (CSS used translateY(105%),
    // which GSAP reads as `y` in px, so animating only yPercent would be a no-op).
    gsap.set(words, { yPercent: 118, y: 0 });
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(words, { yPercent: 0, duration: 1.1, stagger: 0.06 }, 0.1)
      .to(".hero [data-reveal]", { opacity: 1, y: 0, duration: 0.9, stagger: 0.09 }, 0.5)
      .add(() => runCounters($(".hero")), 0.9)
      .to(".chip", { opacity: 1, duration: 1, stagger: 0.14, ease: "power2.out" }, 0.7);

    // scroll reveal for the strip
    if (window.ScrollTrigger) {
      gsap.from(".strip__head > *", {
        scrollTrigger: { trigger: ".strip", start: "top 78%" },
        y: 30, opacity: 0, duration: 0.9, stagger: 0.12, ease: "expo.out",
      });
    }
  }

  // floating chips ambient motion
  function chipFloat() {
    if (RM || !hasGSAP) return;
    $$(".chip").forEach((c, i) => {
      gsap.to(c, { y: "+=14", duration: 3 + i * 0.6, yoyo: true, repeat: -1, ease: "sine.inOut", delay: i * 0.3 });
    });
  }

  /* ========================================================
     6 · THREE.JS — cinematic Earth
     ======================================================== */
  const Globe = (function () {
    let renderer, scene, camera, globe, earth, clouds, stars, atmo;
    let travelers = [];
    const clock = { t: 0 };
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let raf = 0, ready = false, alive = true;
    const R = 1.55;
    const CANVAS = $("#scene");

    const CITIES = [
      [19.07, 72.87], [28.6, 77.2], [1.35, 103.8], [25.2, 55.27],
      [51.5, -0.12], [50.11, 8.68], [40.71, -74.0], [-23.55, -46.63],
      [35.68, 139.69], [-33.87, 151.2], [37.77, -122.42], [-1.29, 36.82],
    ];
    // hub -> spokes (indexes into CITIES)
    const LINKS = [[0, 4], [0, 2], [0, 3], [4, 6], [4, 7], [2, 8], [2, 9], [6, 10], [3, 5], [1, 11], [0, 8]];

    const toVec3 = (lat, lon, r) => {
      const phi = (90 - lat) * Math.PI / 180;
      const th = (lon + 180) * Math.PI / 180;
      return new THREE.Vector3(
        -r * Math.sin(phi) * Math.cos(th),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(th)
      );
    };

    // --- generated sprite textures ---
    function dotTexture() {
      const c = document.createElement("canvas"); c.width = c.height = 64;
      const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(210,225,255,0.9)");
      g.addColorStop(0.5, "rgba(120,160,255,0.35)"); g.addColorStop(1, "rgba(120,160,255,0)");
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      const t = new THREE.CanvasTexture(c); return t;
    }
    function bubbleTexture() {
      const c = document.createElement("canvas"); c.width = c.height = 96;
      const x = c.getContext("2d");
      x.shadowColor = "rgba(34,197,94,0.9)"; x.shadowBlur = 14;
      x.fillStyle = "rgba(37,211,102,0.95)";
      const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); x.fill(); };
      rr(20, 22, 56, 40, 13);
      x.beginPath(); x.moveTo(30, 60); x.lineTo(30, 74); x.lineTo(44, 60); x.closePath(); x.fill();
      x.shadowBlur = 0; x.strokeStyle = "rgba(255,255,255,0.95)"; x.lineWidth = 3.4; x.lineCap = "round";
      x.beginPath(); x.moveTo(36, 43); x.lineTo(45, 51); x.lineTo(62, 33); x.stroke();
      return new THREE.CanvasTexture(c);
    }

    function build() {
      renderer = new THREE.WebGLRenderer({ canvas: CANVAS, antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(innerWidth, innerHeight);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 200);
      camera.position.set(0, 0, 9.2);           // starts far → zooms in on reveal

      globe = new THREE.Group();
      scene.add(globe);

      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");
      const base = "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/textures/planets/";
      const dayMap = loader.load(base + "earth_atmos_2048.jpg");
      const nightMap = loader.load(base + "earth_lights_2048.png");
      const cloudMap = loader.load(base + "earth_clouds_1024.png");

      // --- Earth (custom day/night + fresnel shader) ---
      const earthMat = new THREE.ShaderMaterial({
        uniforms: {
          dayMap: { value: dayMap },
          nightMap: { value: nightMap },
          sunDir: { value: new THREE.Vector3(0.6, 0.18, 0.55).normalize() },
          camPos: { value: new THREE.Vector3() },
          atmo: { value: new THREE.Color(0x4a86ff) },
        },
        vertexShader: `
          varying vec2 vUv; varying vec3 vN; varying vec3 vW;
          void main(){
            vUv = uv;
            vN = normalize(mat3(modelMatrix) * normal);
            vW = (modelMatrix * vec4(position,1.0)).xyz;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
          }`,
        fragmentShader: `
          uniform sampler2D dayMap; uniform sampler2D nightMap;
          uniform vec3 sunDir; uniform vec3 camPos; uniform vec3 atmo;
          varying vec2 vUv; varying vec3 vN; varying vec3 vW;
          void main(){
            vec3 N = normalize(vN);
            float sun = dot(N, normalize(sunDir));
            float day = smoothstep(-0.12, 0.32, sun);
            vec3 dCol = texture2D(dayMap, vUv).rgb * 1.18;
            vec3 nCol = texture2D(nightMap, vUv).rgb;
            nCol = nCol * vec3(1.1,0.96,0.66) * 2.6;
            vec3 col = mix(nCol, dCol, day);
            float term = smoothstep(0.0,0.16,sun) * (1.0 - smoothstep(0.16,0.55,sun));
            col += vec3(0.55,0.3,0.12) * term * 0.45;
            vec3 V = normalize(camPos - vW);
            float fres = pow(1.0 - max(dot(N,V),0.0), 3.2);
            col += atmo * fres * (0.35 + 0.75*day);
            gl_FragColor = vec4(col, 1.0);
          }`,
      });
      earth = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 96), earthMat);
      globe.add(earth);

      // --- Clouds ---
      clouds = new THREE.Mesh(
        new THREE.SphereGeometry(R * 1.012, 72, 72),
        new THREE.MeshBasicMaterial({ map: cloudMap, transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.NormalBlending })
      );
      globe.add(clouds);

      // --- Atmosphere halo (backside classic glow) ---
      atmo = new THREE.Mesh(
        new THREE.SphereGeometry(R * 1.19, 64, 64),
        new THREE.ShaderMaterial({
          uniforms: { glow: { value: new THREE.Color(0x3f7bff) }, coef: { value: 0.62 }, power: { value: 3.6 } },
          vertexShader: `varying vec3 vNV; void main(){ vNV = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
          fragmentShader: `uniform vec3 glow; uniform float coef; uniform float power; varying vec3 vNV;
            void main(){ float i = pow(coef - dot(vNV, vec3(0.0,0.0,1.0)), power); gl_FragColor = vec4(glow,1.0)*clamp(i,0.0,1.0);} `,
          side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
        })
      );
      scene.add(atmo); // world-oriented halo, does not rotate with globe

      // --- Stars ---
      const N = 2600, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
      const pal = [new THREE.Color(0xffffff), new THREE.Color(0x9fc0ff), new THREE.Color(0xc9b6ff)];
      for (let i = 0; i < N; i++) {
        const r = 24 + Math.random() * 60, u = Math.random(), v = Math.random();
        const th = 2 * Math.PI * u, ph = Math.acos(2 * v - 1);
        pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
        pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
        pos[i * 3 + 2] = r * Math.cos(ph);
        const c = pal[(Math.random() * pal.length) | 0];
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      const sg = new THREE.BufferGeometry();
      sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      sg.setAttribute("color", new THREE.BufferAttribute(col, 3));
      stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.14, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
      scene.add(stars);

      // --- City nodes (glowing sprites) ---
      const dotTx = dotTexture();
      CITIES.forEach((c) => {
        const p = toVec3(c[0], c[1], R * 1.006);
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTx, color: 0x8fd0ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
        s.position.copy(p); s.scale.setScalar(0.09);
        s.userData.base = 0.09; s.userData.ph = Math.random() * Math.PI * 2;
        globe.add(s); globe.userData.nodes = globe.userData.nodes || []; globe.userData.nodes.push(s);
      });

      // --- Arcs + travelers ---
      const bubbleTx = bubbleTexture();
      LINKS.forEach((lk, idx) => {
        const a = toVec3(CITIES[lk[0]][0], CITIES[lk[0]][1], R * 1.006);
        const b = toVec3(CITIES[lk[1]][0], CITIES[lk[1]][1], R * 1.006);
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const lift = 1 + 0.32 + a.distanceTo(b) * 0.11;
        mid.normalize().multiplyScalar(R * lift);
        const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
        const pts = curve.getPoints(64);
        const g = new THREE.BufferGeometry().setFromPoints(pts);
        const line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x63d0ff, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }));
        globe.add(line);

        const useBubble = idx % 3 === 0;
        const mat = useBubble
          ? new THREE.SpriteMaterial({ map: bubbleTx, transparent: true, depthWrite: false, opacity: 0.96 })
          : new THREE.SpriteMaterial({ map: dotTx, color: 0x9be8ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
        const spr = new THREE.Sprite(mat);
        spr.scale.setScalar(useBubble ? 0.2 : 0.13);
        globe.add(spr);
        travelers.push({ curve, spr, t: Math.random(), speed: 0.05 + Math.random() * 0.06, base: useBubble ? 0.2 : 0.13, bubble: useBubble });
      });

      layout();
      ready = true;
    }

    // responsive placement of the globe within the viewport
    function layout() {
      const w = innerWidth, h = innerHeight, ar = w / h;
      if (w <= 760) {
        globe.position.set(0, -R * 1.15, 0);
        globe.userData.scale = 1.02;
        camera.userData.zEnd = 6.6;
      } else if (w <= 1100) {
        globe.position.set(R * 0.85, -0.1, 0);
        globe.userData.scale = 1.05;
        camera.userData.zEnd = 6.0;
      } else {
        globe.position.set(R * 1.15, -0.12, 0);
        globe.userData.scale = 1.12;
        camera.userData.zEnd = clamp(6.0 - (ar - 1.6) * 0.4, 5.2, 6.0);
      }
      globe.scale.setScalar(globe.userData.scale);
      atmo.position.copy(globe.position);
      atmo.scale.copy(globe.scale);
      globe.rotation.y = -1.0; // show Europe / Africa / South-Asia face
    }

    function onResize() {
      if (!ready) return;
      camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      layout();
    }

    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const dt = 0.016;
      clock.t += dt;

      // parallax ease
      mouse.tx = lerp(mouse.tx, mouse.x, 0.05);
      mouse.ty = lerp(mouse.ty, mouse.y, 0.05);

      if (!RM) {
        globe.rotation.y += 0.0012;
        clouds.rotation.y += 0.0006;
        stars.rotation.y += 0.00015;
      }
      // tilt toward cursor + parallax camera
      const baseX = globe.position.x;
      globe.rotation.x = lerp(globe.rotation.x, mouse.ty * 0.18, 0.05);
      camera.position.x = lerp(camera.position.x, mouse.tx * 0.5, 0.05);
      camera.position.y = lerp(camera.position.y, -mouse.ty * 0.4, 0.05);
      camera.lookAt(baseX * 0.35, 0, 0);

      // shader uniforms
      earth.material.uniforms.camPos.value.copy(camera.position);

      // node pulse
      (globe.userData.nodes || []).forEach((s) => {
        const k = 1 + Math.sin(clock.t * 2 + s.userData.ph) * 0.28;
        s.scale.setScalar(s.userData.base * k);
      });

      // travelers along arcs
      travelers.forEach((tr) => {
        if (!RM) tr.t = (tr.t + tr.speed * dt) % 1;
        const p = tr.curve.getPointAt(tr.t);
        tr.spr.position.copy(p);
        const fade = Math.sin(tr.t * Math.PI); // dim at endpoints
        tr.spr.material.opacity = (tr.bubble ? 0.96 : 0.9) * fade;
        tr.spr.scale.setScalar(tr.base * (0.6 + fade * 0.6));
      });

      renderer.render(scene, camera);
    }

    function start() {
      CANVAS.classList.add("is-in");
      if (hasGSAP) {
        gsap.to(camera.position, { z: camera.userData.zEnd || 6.0, duration: 2.6, ease: "power3.inOut" });
      } else {
        camera.position.z = camera.userData.zEnd || 6.0;
      }
    }

    function init() {
      try { build(); } catch (e) { console.warn("[globe] init failed", e); return false; }
      addEventListener("resize", onResize, { passive: true });
      if (!TOUCH) addEventListener("mousemove", (e) => {
        mouse.x = (e.clientX / innerWidth) * 2 - 1;
        mouse.y = (e.clientY / innerHeight) * 2 - 1;
      }, { passive: true });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) { alive = false; cancelAnimationFrame(raf); }
        else if (!alive) { alive = true; raf = requestAnimationFrame(frame); }
      });
      raf = requestAnimationFrame(frame);
      return true;
    }

    function setVisible(v) {
      if (v && !alive) { alive = true; raf = requestAnimationFrame(frame); }
      else if (!v && alive) { alive = false; cancelAnimationFrame(raf); }
    }

    return { init, start, setVisible, get ready() { return ready; } };
  })();

  /* ========================================================
     7 · BOOT SEQUENCE
     ======================================================== */
  (function boot() {
    const boot = $("#boot"), log = $("#bootLog"), fill = $("#bootFill"), pct = $("#bootPct"), status = $("#bootStatus");
    const LINES = [
      ["Loading design system", "READY"],
      ["Connecting cloud network", "ONLINE"],
      ["Initializing WhatsApp API", "LINKED"],
      ["Syncing project workspace", "SYNCED"],
      ["Launching studio", "LIVE"],
    ];
    let started = false;

    // kick the 3D build immediately so textures stream during boot
    const globeOK = Globe.init();

    function done() {
      boot.classList.add("is-done");
      if (globeOK) Globe.start();
      heroReveal();
      chipFloat();
      if (lenis) lenis.start();
    }

    function run() {
      const total = LINES.length, stepT = RM ? 90 : 360;
      let i = 0, p = 0;
      const tick = () => {
        if (i < total) {
          const li = document.createElement("li");
          li.innerHTML = `<b>${LINES[i][0]}</b>…<span class="ok">${LINES[i][1]}</span>`;
          log.appendChild(li);
          status.textContent = LINES[i][0];
          i++;
          setTimeout(tick, stepT);
        }
      };
      tick();

      const target = () => Math.min(100, Math.round((i / total) * 100));
      const pTick = () => {
        p = lerp(p, target(), 0.16);
        const shown = Math.min(100, Math.round(p));
        fill.style.width = shown + "%"; pct.textContent = shown + "%";
        if (shown >= 99 && i >= total) { fill.style.width = "100%"; pct.textContent = "100%"; status.textContent = "Welcome"; setTimeout(done, 520); return; }
        requestAnimationFrame(pTick);
      };
      requestAnimationFrame(pTick);
    }

    // small "integrity check" beat before the log streams
    const kickoff = () => { if (started) return; started = true; setTimeout(run, RM ? 60 : 420); };
    if (document.readyState === "complete") kickoff();
    else addEventListener("load", kickoff);
    // safety fallback: never let the loader hang
    setTimeout(() => { if (!boot.classList.contains("is-done")) done(); }, RM ? 1500 : 6500);
  })();

  /* ========================================================
     8 · SCROLL REVEALS + in-view triggers
     ======================================================== */
  (function reveals() {
    const rise = $$(".rise");
    if (RM || !("IntersectionObserver" in window)) {
      rise.forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; });
      $$(".prod").forEach((p) => p.classList.add("in-view"));
      runCounters($(".dash"));
      $(".card--chart") && drawChart();
      return;
    }
    const rio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      if (hasGSAP) gsap.to(e.target, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out" });
      else { e.target.style.opacity = 1; e.target.style.transform = "none"; }
      runCounters(e.target);
      rio.unobserve(e.target);
    }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rise.forEach((el) => rio.observe(el));

    // product visuals + dashboard fire once on entry
    const pio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in-view");
      pio.unobserve(e.target);
    }), { threshold: 0.3 });
    $$(".prod").forEach((p) => pio.observe(p));

    const dash = $(".dash");
    if (dash) {
      const dio = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        runCounters(dash);
        drawChart();
        dio.unobserve(e.target);
      }), { threshold: 0.25 });
      dio.observe(dash);
    }
  })();

  /* ========================================================
     9 · NEURAL NET (Ramfluence AI visual)
     ======================================================== */
  (function neuralNet() {
    const svg = $(".net");
    if (!svg) return;
    const nodesG = $(".net__nodes", svg), linksG = $(".net__links", svg);
    const layers = [
      [[42, 120]],
      [[130, 58], [130, 120], [130, 182]],
      [[214, 58], [214, 120], [214, 182]],
      [[300, 120]],
    ];
    let links = "", nodes = "";
    for (let i = 0; i < layers.length - 1; i++)
      layers[i].forEach((a) => layers[i + 1].forEach((b) => {
        links += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
      }));
    layers.flat().forEach((p, i) => {
      nodes += `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#b7ccff" style="animation-delay:${(i % 5) * 0.3}s"/>`;
    });
    linksG.innerHTML = links;
    nodesG.innerHTML = nodes;
  })();

  /* ========================================================
     10 · DASHBOARD CHART
     ======================================================== */
  function drawChart() {
    const card = $(".card--chart");
    if (!card || card.dataset.drawn) return;
    card.dataset.drawn = "1";
    const line = $(".chart__line", card), area = $(".chart__area", card);
    const W = 520, H = 180, vals = [.28, .4, .35, .52, .47, .63, .58, .7, .66, .8, .74, .9, .84, .97];
    const n = vals.length;
    const x = (i) => (i / (n - 1)) * W;
    const y = (v) => H - v * (H - 24) - 10;
    let d = `M ${x(0).toFixed(1)} ${y(vals[0]).toFixed(1)}`;
    for (let i = 1; i < n; i++) {
      const cx = ((x(i - 1) + x(i)) / 2).toFixed(1);
      d += ` C ${cx} ${y(vals[i - 1]).toFixed(1)} ${cx} ${y(vals[i]).toFixed(1)} ${x(i).toFixed(1)} ${y(vals[i]).toFixed(1)}`;
    }
    line.setAttribute("d", d);
    area.setAttribute("d", d + ` L ${W} ${H} L 0 ${H} Z`);
    if (RM) { area.style.opacity = 1; return; }
    const len = line.getTotalLength ? line.getTotalLength() : 1400;
    line.style.strokeDasharray = len;
    line.style.strokeDashoffset = len;
    requestAnimationFrame(() => { card.classList.add("drawn"); line.style.strokeDashoffset = "0"; });
  }

  /* ========================================================
     11 · PRICING toggle
     ======================================================== */
  (function pricing() {
    const t = $("#billToggle");
    if (!t) return;
    const opts = $$(".toggle__opt", t), price = $(".tier--pop [data-monthly]");
    opts.forEach((o) => o.addEventListener("click", () => {
      const annual = o.dataset.bill === "annual";
      opts.forEach((x) => x.classList.toggle("is-active", x === o));
      t.classList.toggle("is-annual", annual);
      if (price) price.textContent = annual ? price.dataset.annual : price.dataset.monthly;
    }));
  })();

  /* ========================================================
     12 · DEVELOPER code tabs + copy
     ======================================================== */
  (function code() {
    const block = $("#codeBlock");
    if (!block) return;
    const CODE = {
      curl:
`<span class="tok-com"># Send a WhatsApp message</span>
<span class="tok-fn">curl</span> https://api.ramfluence.cloud/v1/messages \\
  -H <span class="tok-str">"Authorization: Bearer rf_live_..."</span> \\
  -d to=<span class="tok-str">"+919812345678"</span> \\
  -d type=<span class="tok-str">"text"</span> \\
  -d text=<span class="tok-str">"Hello from Ramfluence 👋"</span>`,
      node:
`<span class="tok-key">import</span> { Ramfluence } <span class="tok-key">from</span> <span class="tok-str">"@ramfluence/sdk"</span>;

<span class="tok-key">const</span> rf = <span class="tok-key">new</span> <span class="tok-fn">Ramfluence</span>(process.env.RF_KEY);

<span class="tok-key">await</span> rf.messages.<span class="tok-fn">send</span>({
  to:   <span class="tok-str">"+919812345678"</span>,
  text: <span class="tok-str">"Hello from Ramfluence 👋"</span>,
});`,
      python:
`<span class="tok-key">from</span> ramfluence <span class="tok-key">import</span> Ramfluence

rf = <span class="tok-fn">Ramfluence</span>(api_key=<span class="tok-str">"rf_live_..."</span>)

rf.messages.<span class="tok-fn">send</span>(
    to=<span class="tok-str">"+919812345678"</span>,
    text=<span class="tok-str">"Hello from Ramfluence 👋"</span>,
)`,
    };
    const tabs = $$(".code__tab");
    tabs.forEach((tab) => tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      block.innerHTML = CODE[tab.dataset.lang];
    }));
    block.innerHTML = CODE.curl;

    const copy = $("#codeCopy");
    copy && copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(block.textContent);
        copy.classList.add("copied");
        $("span", copy).textContent = "Copied";
        setTimeout(() => { copy.classList.remove("copied"); $("span", copy).textContent = "Copy"; }, 1600);
      } catch (e) {}
    });
  })();

  /* ========================================================
     13 · TESTIMONIALS
     ======================================================== */
  (function quotes() {
    const a = $("#quotesA"), b = $("#quotesB");
    if (!a || !b) return;
    const Q = [
      ["Ramfluence rebuilt our website and app — signups doubled in two months.", "Ananya Iyer", "COO, Zaffron Retail", "#5b8bff"],
      ["Our WhatsApp API went live in a weekend. Response time went from hours to seconds.", "Rahul Mehta", "CTO, PayGlide", "#22c55e"],
      ["Their marketing team took our ROAS from 1.8x to 4.3x in a single quarter.", "Sofia Almeida", "VP Growth, Nimbus", "#f472b6"],
      ["Website, app and campaigns from one team meant we launched 3x faster.", "David Okafor", "Founder, Kola", "#22d3ee"],
      ["The new site is fast and gorgeous — our bounce rate fell by half.", "Meera Nair", "Head of Brand, Trellis", "#8b5cf6"],
      ["They shipped our iOS and Android apps on time, pixel-perfect to the design.", "Kenji Tanaka", "Product Lead, Sora Labs", "#60a5fa"],
      ["WhatsApp broadcasts now drive 30% of our monthly revenue. Game-changer.", "Fatima Zahra", "Marketing Director, Bloom", "#fbbf24"],
      ["From branding to launch, Ramfluence felt like our own in-house team.", "Arjun Rao", "Founder, Lumen", "#a78bfa"],
    ];
    const card = (q) => {
      const initials = q[1].split(" ").map((w) => w[0]).slice(0, 2).join("");
      return `<figure class="qcard"><p>“${q[0]}”</p><figcaption class="qcard__by"><span class="qcard__av" style="background:linear-gradient(140deg,${q[3]},#8b5cf6)">${initials}</span><span><b>${q[1]}</b><span>${q[2]}</span></span></figcaption></figure>`;
    };
    const h1 = Q.slice(0, 4), h2 = Q.slice(4);
    a.innerHTML = [...h1, ...h1].map(card).join("");
    b.innerHTML = [...h2, ...h2].map(card).join("");
  })();

  /* ========================================================
     14 · FOOTER columns + newsletter + tidy links
     ======================================================== */
  (function footer() {
    const cols = $("#footCols");
    if (cols) {
      const DATA = {
        Services: ["Website Development", "App Development", "UI/UX Design", "Branding", "Digital Marketing", "AI & Automation"],
        Company: ["About", "Our Work", "Case Studies", "Careers", "Contact"],
        Resources: ["Blog", "Industries", "Process", "Developers", "Pricing"],
        Legal: ["Privacy", "Terms", "Security", "Cookies"],
      };
      cols.innerHTML = Object.entries(DATA).map(([h, links]) =>
        `<div class="foot__col"><h4>${h}</h4>${links.map((l) => `<a href="#">${l}</a>`).join("")}</div>`
      ).join("");
    }
    const f = $("#newsForm");
    f && f.addEventListener("submit", (e) => { e.preventDefault(); f.reset(); const m = $("#newsMsg"); if (m) m.hidden = false; });

    // stop placeholder "#" links from jumping to top
    $$('a[href="#"]').forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));
  })();

  /* ========================================================
     15 · GLOBE fade + pause after hero (readability + GPU)
     ======================================================== */
  (function globeFade() {
    const canvas = $("#scene"), vig = $(".scene__vignette");
    if (!canvas) return;
    let paused = false;
    const onScroll = () => {
      const h = innerHeight;
      const p = clamp(1 - (scrollY - h * 0.35) / (h * 0.6), 0, 1);
      canvas.style.opacity = p;
      if (vig) vig.style.opacity = p;
      const run = p > 0.02;
      if (run && paused) { paused = false; Globe.setVisible(true); }
      else if (!run && !paused) { paused = true; Globe.setVisible(false); }
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
  })();

  /* ========================================================
     16 · V2 — content builders + interactions
     ======================================================== */
  (function v2() {
    const svg = (v) => `<svg viewBox="0 0 24 24">${v}</svg>`;
    const G = {
      web: '<rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 8h18M6 6h.01M8.4 6h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
      app: '<rect x="7" y="3" width="10" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 18h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
      design: '<path d="M4 20l1-4 9-9 3 3-9 9-4 1z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M13.5 6.5l3 3" stroke="currentColor" stroke-width="1.6"/>',
      brand: '<path d="M12 3l2.3 6L21 11l-6.7 2L12 21l-2.3-8L3 11l6.7-2z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
      trend: '<path d="M4 15l5-5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 6h4v4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
      ai: '<rect x="7" y="7" width="10" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
      health: '<rect x="4" y="4" width="16" height="16" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 8.5v7M8.5 12h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      food: '<path d="M6 3v7a2 2 0 004 0V3M8 10v11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M16 3c-1.6 1-2.3 3-2.3 5.2 0 1.6.8 2.3 2.3 2.3V21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
      hotel: '<path d="M3 20V9l9-4 9 4v11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 13h18M9 20v-4h6v4" fill="none" stroke="currentColor" stroke-width="1.5"/>',
      edu: '<path d="M12 4L2 9l10 5 10-5-10-5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 11v4c0 1.6 2.7 3 6 3s6-1.4 6-3v-4" fill="none" stroke="currentColor" stroke-width="1.5"/>',
      realty: '<path d="M3 11l9-7 9 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 10v10h14V10M10 20v-6h4v6" fill="none" stroke="currentColor" stroke-width="1.5"/>',
      finance: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7v10M14.5 9.2a2.6 2 0 00-2.5-1.2c-1.5 0-2.5.9-2.5 2s1 1.8 2.5 2 2.5.9 2.5 2-1 2-2.5 2a2.6 2 0 01-2.5-1.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
      factory: '<path d="M3 21V11l5 3V11l5 3V8l5 3v10z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 21h18" stroke="currentColor" stroke-width="1.5"/>',
      retail: '<path d="M6 8h12l-1 12H7z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 8V6a3 3 0 016 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/>',
      spirit: '<path d="M12 21c-4-2-7-5-7-9 2 1 4 1 5 3 0-3 1-5 2-7 1 2 2 4 2 7 1-2 3-2 5-3 0 4-3 7-7 9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
      auto: '<path d="M5 16v-3l2-5h10l2 5v3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 16h16M7 16v2M17 16v2M8 13h.01M16 13h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
      ngo: '<path d="M12 20s-7-4.4-9.2-8.3A5 5 0 0112 6a5 5 0 019.2 5.7C19 15.6 12 20 12 20z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
      trophy: '<path d="M8 4h8v4a4 4 0 01-8 0zM6 5H4v1a3 3 0 003 3M18 5h2v1a3 3 0 01-3 3M10 15h4M9 20h6M12 12v3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
      star: '<path d="M12 3l2.4 6.2L21 10l-5 4 1.5 7L12 17l-5.5 4L8 14l-5-4 6.6-.8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
      badge: '<circle cx="12" cy="9.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M9.5 14l-1 7 3.5-2 3.5 2-1-7M10 9.5l1.5 1.5 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
      shield: '<path d="M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
      ln: '<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 10v7M7 7v.01M11 17v-4a2 2 0 014 0v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
      arr: '<path d="M3 8h9M8 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    };
    const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; return el; };

    /* ---- OUR SERVICES ---- */
    const SERVICES = [
      ["Website Development", "Sites & web apps engineered to convert.", ["Business Websites", "Corporate", "Landing Pages", "E-Commerce", "CMS", "Custom Dev"], "#5b8bff", "web", "website-development"],
      ["Mobile App Development", "Native-feel apps for every platform.", ["Android", "iOS", "Flutter", "React Native", "Enterprise Apps"], "#22d3ee", "app", "app-development"],
      ["UI/UX Design", "Interfaces users love, backed by research.", ["Web UI", "Mobile UI", "SaaS UI", "Dashboards", "Wireframes", "Prototypes"], "#a78bfa", "design", "ui-ux"],
      ["Branding", "Identities that stick and scale.", ["Logo Design", "Brand Identity", "Packaging", "Social Branding", "Creative Direction"], "#f472b6", "brand", "branding"],
      ["Digital Marketing", "Growth you can measure.", ["SEO", "Meta Ads", "Google Ads", "Performance", "Social Media", "Content"], "#22c55e", "trend", "digital-marketing"],
      ["AI & Automation", "Put the busywork on autopilot.", ["AI Agents", "WhatsApp API", "CRM", "Automation", "Chatbots", "Voice AI"], "#fbbf24", "ai", "ai"],
    ];
    set("svcGrid", SERVICES.map((s) => `<a class="svc__card" href="service.html#${s[5]}" data-tilt style="--c:${s[3]}"><span class="svc__ico">${svg(G[s[4]])}</span><h3>${s[0]}</h3><p>${s[1]}</p><div class="svc__list">${s[2].map((x) => `<span>${x}</span>`).join("")}</div></a>`).join(""));

    /* ---- FEATURED WORK ---- */
    const CATS = ["All", "Websites", "Apps", "Branding", "Marketing", "AI"];
    const GRAD = ["linear-gradient(140deg,#5b8bff,#8b5cf6)", "linear-gradient(140deg,#22d3ee,#5b8bff)", "linear-gradient(140deg,#f472b6,#8b5cf6)", "linear-gradient(140deg,#22c55e,#38bdf8)", "linear-gradient(140deg,#8b5cf6,#3550aa)", "linear-gradient(140deg,#fbbf24,#f472b6)", "linear-gradient(140deg,#60a5fa,#22d3ee)", "linear-gradient(140deg,#a78bfa,#5b8bff)", "linear-gradient(140deg,#38bdf8,#22c55e)"];
    const WORK = [
      ["Aurora Retail", "Websites", "E-commerce flagship"], ["PayGlide", "Apps", "Fintech mobile app"], ["Zaffron", "Branding", "Full brand identity"],
      ["Nimbus", "Marketing", "Growth campaign"], ["Trellis", "Websites", "SaaS marketing site"], ["Bloom", "AI", "WhatsApp automation"],
      ["Kola", "Apps", "Marketplace app"], ["Lumen", "Branding", "Rebrand & guidelines"], ["Sora Labs", "Marketing", "SEO + paid growth"],
    ];
    set("workFilters", CATS.map((c, i) => `<button class="work__filter${i === 0 ? " is-active" : ""}" data-cat="${c}">${c}</button>`).join(""));
    set("workGrid", WORK.map((w, i) => `<a class="work__card" href="#cases" data-cat="${w[1]}"><span class="work__thumb" style="--g:${GRAD[i % GRAD.length]}"></span><span class="work__cat">${w[1]}</span><span class="work__go">${svg(G.arr)}</span><span class="work__meta"><b>${w[0]}</b><i>${w[2]}</i></span></a>`).join(""));
    const filters = $$(".work__filter"), cards = $$(".work__card");
    filters.forEach((f) => f.addEventListener("click", () => {
      filters.forEach((x) => x.classList.toggle("is-active", x === f));
      const c = f.dataset.cat;
      cards.forEach((card) => card.classList.toggle("is-hidden", c !== "All" && card.dataset.cat !== c));
    }));

    /* ---- CASE STUDIES ---- */
    const CASES = [
      ["Aurora Retail", "E-commerce", "A slow, dated store rebuilt into a fast, converting flagship.",
        "Legacy store loaded in 6+ seconds, cart abandonment was high and the brand felt generic.",
        "A headless Next.js rebuild with a refreshed design system, image pipeline and one-tap checkout.",
        ["Next.js", "Shopify", "GSAP", "Vercel"],
        [["142", "%", 0, "more conversions"], ["0.9", "s", 1, "median load time"], ["3.1", "x", 1, "revenue growth"]]],
      ["PayGlide", "Fintech", "A cross-platform app shipped in weeks, not quarters.",
        "The team needed iOS + Android at launch with limited runway and strict compliance.",
        "One React Native codebase, biometric auth, and a CI pipeline for weekly releases.",
        ["React Native", "Node.js", "AWS", "Plaid"],
        [["4.8", "★", 1, "app store rating"], ["120", "k", 0, "installs in 90 days"], ["60", "%", 0, "less support load"]]],
      ["Bloom", "D2C", "WhatsApp automation that now drives a third of revenue.",
        "Support was overwhelmed and follow-ups were slipping through the cracks.",
        "WhatsApp Business API flows for orders, reminders and broadcasts, wired into their CRM.",
        ["WhatsApp API", "Automation", "CRM", "Webhooks"],
        [["30", "%", 0, "of monthly revenue"], ["42", "ms", 0, "median delivery"], ["22", "pt", 0, "CSAT increase"]]],
    ];
    const caseTabs = $("#caseTabs"), casePanel = $("#casePanel");
    const renderCase = (i) => {
      const c = CASES[i];
      $$(".case__tab", caseTabs).forEach((t, j) => t.classList.toggle("is-active", j === i));
      casePanel.innerHTML =
        `<div class="case__body"><h3>${c[0]}</h3><p>${c[2]}</p>` +
        `<div class="case__block"><h4>Challenge</h4><p>${c[3]}</p></div>` +
        `<div class="case__block"><h4>Solution</h4><p>${c[4]}</p></div>` +
        `<div class="case__block"><h4>Technology</h4><div class="case__tech">${c[5].map((t) => `<span>${t}</span>`).join("")}</div></div></div>` +
        `<div class="case__side">${c[6].map((s) => `<div class="case__stat"><b data-count="${s[0]}" data-decimals="${s[2]}" data-suffix="${s[1]}">0</b><i>${s[3]}</i></div>`).join("")}</div>`;
      runCounters(casePanel);
    };
    if (caseTabs) {
      caseTabs.innerHTML = CASES.map((c, i) => `<button class="case__tab${i === 0 ? " is-active" : ""}" role="tab">${c[0]}<small>${c[1]}</small></button>`).join("");
      $$(".case__tab", caseTabs).forEach((t, i) => t.addEventListener("click", () => renderCase(i)));
      renderCase(0);
    }

    /* ---- INDUSTRIES ---- */
    const INDS = [
      ["Healthcare", "#22d3ee", "health"], ["Restaurant", "#f472b6", "food"], ["Hotels", "#fbbf24", "hotel"], ["Education", "#5b8bff", "edu"], ["Real Estate", "#22c55e", "realty"],
      ["Finance", "#8b5cf6", "finance"], ["Manufacturing", "#60a5fa", "factory"], ["Retail", "#f59e0b", "retail"], ["NGO", "#34d399", "ngo"], ["Spiritual", "#a78bfa", "spirit"], ["Automotive", "#38bdf8", "auto"],
    ];
    set("indGrid", INDS.map((n) => `<div class="ind" style="--c:${n[1]}"><span class="ind__ico">${svg(G[n[2]])}</span><b>${n[0]}</b></div>`).join(""));

    /* ---- TECH STACK ---- */
    const TECH = [
      ["React", "Re", "#61dafb"], ["Next.js", "Nx", "#8fb7ff"], ["Flutter", "Fl", "#54c5f8"], ["Node.js", "Nd", "#83cd29"], ["Python", "Py", "#ffd43b"],
      ["Laravel", "La", "#ff5b52"], ["Docker", "Dk", "#2496ed"], ["AWS", "Aw", "#ff9900"], ["OpenAI", "Ai", "#10a37f"], ["Claude", "Cl", "#d97757"],
      ["Gemini", "Gm", "#8b5cf6"], ["Meta", "Mt", "#4d8bff"], ["Google Cloud", "Gc", "#4285f4"], ["WhatsApp", "Wa", "#25d366"],
    ];
    set("stackGrid", TECH.map((t) => `<div class="tech" style="--c:${t[2]}"><span class="tech__ico">${t[1]}</span><b>${t[0]}</b></div>`).join(""));

    /* ---- PROCESS ---- */
    const PROCESS = [
      ["Discovery", "Goals, scope & success metrics."], ["Research", "Users, market & competitors."], ["Strategy", "Roadmap, priorities & KPIs."],
      ["Wireframes", "Structure, flows & architecture."], ["Design", "UI, brand & a living system."], ["Development", "Clean, scalable, tested code."],
      ["Testing", "QA across devices & flows."], ["Launch", "Ship, monitor & optimise."], ["Growth", "Iterate, market & scale."],
    ];
    set("procTrack", PROCESS.map((p, i) => `<div class="proc__step"><div class="proc__num">${String(i + 1).padStart(2, "0")}</div><div class="proc__body"><b>${p[0]}</b><p>${p[1]}</p></div></div>`).join(""));

    /* ---- TEAM ---- */
    const TEAM = [
      ["Riya Sharma", "Founder & Creative Director", ["Strategy", "Brand"], "#f472b6"],
      ["Arjun Verma", "Head of Engineering", ["Web", "Apps", "Cloud"], "#5b8bff"],
      ["Neha Kapoor", "Design Lead", ["UI/UX", "Motion"], "#a78bfa"],
      ["Sameer Khan", "Growth Lead", ["Ads", "SEO", "AI"], "#22c55e"],
    ];
    const initials = (n) => n.split(" ").map((w) => w[0]).slice(0, 2).join("");
    set("teamGrid", TEAM.map((m) => `<article class="member" data-tilt><a class="member__ln" href="#" aria-label="LinkedIn">${svg(G.ln)}</a><span class="member__av" style="background:linear-gradient(140deg,${m[3]},#8b5cf6)">${initials(m[0])}</span><b>${m[0]}</b><div class="member__role">${m[1]}</div><div class="member__tags">${m[2].map((t) => `<span>${t}</span>`).join("")}</div></article>`).join(""));

    /* ---- BLOG ---- */
    const BLOG = [
      ["Why your website speed is quietly costing you sales", "Web", "5 min"], ["Building WhatsApp agents that actually convert", "AI", "7 min"], ["The 2026 playbook for performance marketing", "Marketing", "6 min"],
      ["Design systems for fast-moving teams", "Design", "4 min"], ["React Native vs Flutter in 2026", "Apps", "8 min"], ["Branding that survives a redesign", "Branding", "5 min"],
    ];
    set("blogGrid", BLOG.map((b, i) => `<article class="post"><div class="post__cover" style="--g:${GRAD[i % GRAD.length]}"><span>${b[1]}</span></div><div class="post__body"><b>${b[0]}</b><div class="post__meta"><span>${b[2]} read</span><span>·</span><span>Ramfluence</span></div></div></article>`).join(""));

    /* ---- FAQ ---- */
    const FAQ = [
      ["How long does a typical project take?", "Landing pages ship in ~2 weeks; full websites and apps typically take 4–10 weeks depending on scope. You'll get a clear timeline before we start."],
      ["Do you work with startups and enterprises?", "Both. Our packages scale from a first landing page to multi-region apps with dedicated teams and SLAs."],
      ["Can you handle design, development and marketing together?", "Yes — that's the whole point. One integrated team means faster launches and no handoff gaps."],
      ["Do you build on the WhatsApp Business API?", "We're set up for the official WhatsApp Business API — broadcasts, automations and chatbots, fully compliant."],
      ["How does pricing work?", "Fixed-scope projects or monthly retainers. Start with a free audit and we'll recommend the right fit."],
      ["Where is your team based?", "Remote-first, with people and clients across Mumbai, Dubai, Singapore and London."],
    ];
    const faqList = set("faqList", FAQ.map((f) => `<div class="faq__item"><button class="faq__q">${f[0]}<span class="faq__ico" aria-hidden="true"></span></button><div class="faq__a"><p>${f[1]}</p></div></div>`).join(""));
    if (faqList) $$(".faq__q", faqList).forEach((q) => q.addEventListener("click", () => {
      const item = q.parentElement, a = $(".faq__a", item), open = item.classList.contains("is-open");
      $$(".faq__item", faqList).forEach((it) => { it.classList.remove("is-open"); $(".faq__a", it).style.maxHeight = null; });
      if (!open) { item.classList.add("is-open"); a.style.maxHeight = a.scrollHeight + "px"; }
    }));

    /* ---- CAREERS ---- */
    const ROLES = [
      ["Senior Frontend Engineer", "Engineering · Remote"], ["Mobile Engineer (Flutter / RN)", "Engineering · Remote / Mumbai"],
      ["Product Designer", "Design · Remote"], ["Performance Marketer", "Growth · Remote / Dubai"],
    ];
    set("roleList", ROLES.map((r) => `<a class="role" href="#"><span class="role__txt"><b>${r[0]}</b><i>${r[1]}</i></span><span class="role__go">${svg(G.arr)}</span></a>`).join(""));

    /* ---- AWARDS ---- */
    const AWARDS = [
      ["Awwwards", "Site of the Day", "trophy"], ["CSS Design Awards", "Special Kudos", "star"], ["Meta Business Partner", "Certified", "badge"],
      ["Google Partner", "Ads Certified", "badge"], ["Clutch", "Top Agency 2026", "trophy"], ["ISO 27001", "Security Certified", "shield"],
    ];
    set("awardGrid", AWARDS.map((a) => `<div class="award"><span class="award__badge">${svg(G[a[2]])}</span><span><b>${a[0]}</b><i>${a[1]}</i></span></div>`).join(""));

    /* ---- GLOBAL PRESENCE / MAP ---- */
    (function map() {
      const CITY = { Mumbai: [19.07, 72.87], Dubai: [25.2, 55.27], Singapore: [1.35, 103.8], London: [51.5, -0.12], "New York": [40.7, -74], "São Paulo": [-23.5, -46.6], Sydney: [-33.87, 151.2], Nairobi: [-1.29, 36.82] };
      const W = 1000, H = 460;
      const px = (lon) => (lon + 180) / 360 * W, py = (lat) => (90 - lat) / 180 * H;
      // grid
      let grid = "";
      for (let x = 0; x <= W; x += 50) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;
      for (let y = 0; y <= H; y += 46) grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
      set("mapGrid", grid);
      // scattered dots (deterministic)
      let dots = "";
      for (let i = 0; i < 220; i++) { const gx = ((i * 137.5) % W), gy = ((i * 53.7) % H); dots += `<circle cx="${gx.toFixed(0)}" cy="${gy.toFixed(0)}" r="1.6"/>`; }
      set("mapDots", dots);
      // arcs
      const LK = [["London", "New York"], ["London", "Mumbai"], ["Mumbai", "Dubai"], ["Mumbai", "Singapore"], ["Singapore", "Sydney"], ["New York", "São Paulo"], ["London", "Nairobi"], ["Dubai", "Singapore"]];
      set("mapArcs", LK.map((l) => {
        const a = CITY[l[0]], b = CITY[l[1]], x1 = px(a[1]), y1 = py(a[0]), x2 = px(b[1]), y2 = py(b[0]);
        const cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.28 - 20;
        return `<path d="M${x1.toFixed(0)} ${y1.toFixed(0)} Q${cx.toFixed(0)} ${cy.toFixed(0)} ${x2.toFixed(0)} ${y2.toFixed(0)}" stroke="url(#rf-grad)" stroke-width="1.6" opacity="0.55"/>`;
      }).join(""));
      // markers
      set("mapMarkers", Object.entries(CITY).map(([name, c], i) => {
        const left = (c[1] + 180) / 360 * 100, top = (90 - c[0]) / 180 * 100;
        return `<span class="mk${i < 4 ? " mk--on" : ""}" style="left:${left.toFixed(2)}%;top:${top.toFixed(2)}%"><span class="mk__dot"></span><span class="mk__label">${name}</span></span>`;
      }).join(""));
    })();

    /* ---- CONTACT FORM (front-end only) ---- */
    const cForm = $("#contactForm");
    if (cForm) cForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!cForm.checkValidity()) { cForm.reportValidity(); return; }
      cForm.querySelectorAll("input,textarea,select,button").forEach((x) => (x.disabled = true));
      const ok = $("#contactOk"); if (ok) ok.hidden = false;
    });

    /* ---- mega links → services ---- */
    $$("[data-svclink]").forEach((a) => a.setAttribute("href", "#services"));

    /* ---- 3D tilt on cards ---- */
    if (!TOUCH) $$("[data-tilt]").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const rx = (0.5 - (e.clientY - r.top) / r.height) * 10;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 12;
        el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });

    /* ---- reveal card grids (staggered) + section triggers ---- */
    if (!RM && "IntersectionObserver" in window) {
      const gio = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        [...e.target.children].forEach((c, i) => { c.style.transitionDelay = Math.min(i * 0.05, 0.4) + "s"; c.classList.add("shown"); });
        gio.unobserve(e.target);
      }), { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
      $$(".svc,.work__grid,.inds__grid,.stack__grid,.awards__grid,.team__grid,.blog__grid,.careers__roles").forEach((g) => gio.observe(g));

      const wio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); wio.unobserve(e.target); } }), { threshold: 0.3 });
      const why = $(".why"); if (why) wio.observe(why);
    } else {
      $$(".svc__card,.work__card,.ind,.tech,.award,.member,.post,.role").forEach((c) => c.classList.add("shown"));
      const why = $(".why"); if (why) why.classList.add("in");
    }
  })();

  /* ========================================================
     17 · V3 — Digital Solutions panels + Interactive Showcase
     ======================================================== */
  (function v3() {
    const svg = (v) => `<svg viewBox="0 0 24 24">${v}</svg>`;
    const G = {
      web: '<rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 8h18M6 6h.01M8.4 6h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
      app: '<rect x="7" y="3" width="10" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 18h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
      brand: '<path d="M12 3l2.3 6L21 11l-6.7 2L12 21l-2.3-8L3 11l6.7-2z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
      trend: '<path d="M4 15l5-5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 6h4v4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
      ai: '<rect x="7" y="7" width="10" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
      chat: '<path d="M12 3a9 9 0 00-9 9 9 9 0 001.3 4.7L3 21l4.5-1.2A9 9 0 1012 3z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
      crm: '<path d="M4 19V9M9 19V5M14 19v-7M19 19v-4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
      cloud: '<path d="M7 18a4 4 0 010-8 5 5 0 019.6-1.3A3.5 3.5 0 1118 18H7z" fill="none" stroke="currentColor" stroke-width="1.5"/>',
      arr: '<path d="M3 8h9M8 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    };
    const DSOL = [
      ["Website Development", "Fast, converting sites & web apps.", "#5b8bff", "web", "website-development"],
      ["App Development", "iOS, Android & cross-platform apps.", "#22d3ee", "app", "app-development"],
      ["Branding", "Logos & identities that stick.", "#f472b6", "brand", "branding"],
      ["Digital Marketing", "SEO, ads & performance growth.", "#22c55e", "trend", "digital-marketing"],
      ["AI Solutions", "Agents, chatbots & automation.", "#8b5cf6", "ai", "ai"],
      ["WhatsApp Business API", "Broadcasts, bots & messaging.", "#25d366", "chat", "whatsapp-api"],
      ["CRM Development", "Pipelines & customer intelligence.", "#38bdf8", "crm", "crm"],
      ["Cloud Solutions", "Scalable, secure infrastructure.", "#60a5fa", "cloud", "cloud"],
    ];
    const grid = document.getElementById("dsolGrid");
    if (grid) {
      grid.innerHTML = DSOL.map((d) =>
        `<a class="dsol__panel" href="service.html#${d[4]}" style="--c:${d[2]}" data-tilt><span class="dsol__glow"></span><span class="dsol__ico">${svg(G[d[3]])}</span><span class="dsol__viz"><span></span><span></span><span></span></span><b>${d[0]}</b><p>${d[1]}</p><span class="dsol__go">${svg(G.arr)}</span></a>`
      ).join("");
      $$(".dsol__panel", grid).forEach((p, i) => { p.style.animationDelay = (i * 0.35).toFixed(2) + "s"; });
      if (!TOUCH) $$(".dsol__panel", grid).forEach((el) => {
        el.addEventListener("mousemove", (e) => {
          const r = el.getBoundingClientRect();
          const rx = (0.5 - (e.clientY - r.top) / r.height) * 8;
          const ry = ((e.clientX - r.left) / r.width - 0.5) * 10;
          el.style.animationPlayState = "paused";
          el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        });
        el.addEventListener("mouseleave", () => { el.style.transform = ""; el.style.animationPlayState = ""; });
      });
    }

    // Showcase — start the site auto-scroll when in view + mac mouse parallax
    const showcase = $(".showcase"), stage = $("#stage");
    if (showcase && "IntersectionObserver" in window) {
      new IntersectionObserver((es) => es.forEach((e) => showcase.classList.toggle("in", e.isIntersecting)), { threshold: 0.15 }).observe(showcase);
    } else if (showcase) showcase.classList.add("in");
    if (stage && !TOUCH && !RM) {
      const mac = $(".device--mac", stage);
      stage.addEventListener("mousemove", (e) => {
        const r = stage.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
        if (mac) mac.style.transform = `translate(calc(-50% + ${(dx * 26).toFixed(1)}px), calc(-50% + ${(dy * 16).toFixed(1)}px))`;
      }, { passive: true });
      stage.addEventListener("mouseleave", () => { if (mac) mac.style.transform = "translate(-50%,-50%)"; });
    }
  })();
})();
