/* ============================================================
   Ramfluence Admin — schema-driven CMS (front-end)
   Talks to api.php. Content saved to data/content.json (+ .js).
   ============================================================ */
(() => {
  "use strict";
  const app = document.getElementById("app");
  const DEF = () => JSON.parse(JSON.stringify(window.RF_DEFAULTS || {}));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));

  const state = { csrf: "", content: {}, leads: [], section: "dashboard", user: "admin", dirty: false, sideOpen: false };

  /* ---------- schema ---------- */
  const ICONS = ["web","app","design","brand","trend","ai","chat","crm","cloud","sun"];
  const CATS = ["Websites","Apps","Branding","Marketing","AI"];
  const SCHEMA = {
    settings: { label: "Site Settings", icon: "⚙", type: "object", fields: [
      { k: "heroSub", label: "Hero subtitle", type: "textarea", full: true },
      { k: "stats", label: "Hero stats (3)", type: "objlist", full: true, item: [
        { k: "count", label: "Number", type: "number" }, { k: "decimals", label: "Decimals", type: "number" },
        { k: "suffix", label: "Suffix", type: "text" }, { k: "label", label: "Label", type: "text" } ] },
      { k: "contactEmail", label: "Contact email", type: "text" },
      { k: "contactPhone", label: "Contact phone / WhatsApp", type: "text" },
      { k: "offices", label: "Offices", type: "tags", full: true },
      { k: "social", label: "Social links", type: "object", full: true, fields: [
        { k: "x", label: "X / Twitter", type: "text" }, { k: "linkedin", label: "LinkedIn", type: "text" }, { k: "github", label: "GitHub", type: "text" } ] },
      { k: "footerTagline", label: "Footer tagline", type: "textarea", full: true },
    ] },
    services: { label: "Services", icon: "🧩", type: "list", titleKey: "title", color: "color", fields: [
      { k: "title", label: "Title", type: "text" }, { k: "slug", label: "Service page slug", type: "text" },
      { k: "desc", label: "Description", type: "textarea", full: true },
      { k: "subs", label: "Sub-services", type: "tags", full: true },
      { k: "color", label: "Accent color", type: "color" }, { k: "icon", label: "Icon", type: "select", opts: ICONS } ] },
    work: { label: "Portfolio / Work", icon: "🖼️", type: "list", titleKey: "title", fields: [
      { k: "title", label: "Project name", type: "text" }, { k: "category", label: "Category", type: "select", opts: CATS },
      { k: "subtitle", label: "Subtitle", type: "text" }, { k: "image", label: "Cover image (optional)", type: "image" } ] },
    blog: { label: "Blog", icon: "✍️", type: "list", titleKey: "title", fields: [
      { k: "title", label: "Title", type: "text", full: true }, { k: "category", label: "Category", type: "text" },
      { k: "read", label: "Read time", type: "text" }, { k: "image", label: "Cover image (optional)", type: "image", full: true } ] },
    team: { label: "Team", icon: "👤", type: "list", titleKey: "name", color: "color", fields: [
      { k: "name", label: "Name", type: "text" }, { k: "role", label: "Role", type: "text" },
      { k: "tags", label: "Expertise", type: "tags", full: true }, { k: "color", label: "Accent color", type: "color" },
      { k: "linkedin", label: "LinkedIn URL", type: "text" }, { k: "photo", label: "Photo (optional)", type: "image" } ] },
    testimonials: { label: "Testimonials", icon: "⭐", type: "list", titleKey: "name", color: "color", fields: [
      { k: "quote", label: "Quote", type: "textarea", full: true }, { k: "name", label: "Name", type: "text" },
      { k: "role", label: "Role / Company", type: "text" }, { k: "color", label: "Accent color", type: "color" } ] },
    faq: { label: "FAQ", icon: "❓", type: "list", titleKey: "q", fields: [
      { k: "q", label: "Question", type: "text", full: true }, { k: "a", label: "Answer", type: "textarea", full: true } ] },
  };
  const SECTIONS = Object.keys(SCHEMA);

  /* ---------- api ---------- */
  async function api(action, opts = {}) {
    const o = { method: opts.method || "GET", headers: {} };
    if (opts.json) { o.method = "POST"; o.headers["Content-Type"] = "application/json"; o.headers["X-CSRF"] = state.csrf; o.body = JSON.stringify(opts.json); }
    if (opts.form) { o.method = "POST"; o.headers["X-CSRF"] = state.csrf; o.body = opts.form; }
    const r = await fetch("api.php?action=" + action, o);
    const d = await r.json().catch(() => ({ ok: false, error: "bad response" }));
    if (!r.ok || d.ok === false) throw new Error(d.error || ("HTTP " + r.status));
    return d;
  }

  function toast(msg, err) {
    const t = el("div", "toast" + (err ? " err" : ""), esc(msg));
    document.body.appendChild(t); requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 2600);
  }
  const markDirty = () => { state.dirty = true; const d = document.getElementById("dirty"); if (d) d.textContent = "● unsaved changes"; };

  /* ============================================================ BOOT */
  (async function boot() {
    try {
      const me = await api("me");
      state.csrf = me.csrf; state.user = me.user || "admin";
      if (me.setup) return renderSetup();
      if (!me.auth) return renderLogin();
      await loadAll(); renderApp();
    } catch (e) { app.className = ""; app.innerHTML = `<div class="auth"><div class="auth__card"><h1>Server error</h1><p>${esc(e.message)}. Kya PHP enabled hai?</p></div></div>`; }
  })();

  async function loadAll() {
    const c = (await api("getContent")).content || {};
    const merged = clone(c);
    // fill any missing section from defaults so the panel is always complete
    const d = DEF();
    for (const k of SECTIONS) if (merged[k] == null) merged[k] = d[k];
    if (!merged.settings) merged.settings = d.settings || {};
    state.content = merged;
    try { state.leads = (await api("getLeads")).leads || []; } catch (e) { state.leads = []; }
  }

  /* ============================================================ AUTH */
  function renderSetup() {
    app.className = ""; app.innerHTML = "";
    const card = el("div", "auth__card");
    card.innerHTML = `<div class="auth__logo"><span class="mk">R</span> Ramfluence</div>
      <h1>Set up your admin</h1><p>Pehli baar — apna username aur password banao. Ye sirf aapke paas rahega (hashed).</p>
      <div class="auth__err" id="err" style="display:none"></div>
      <div class="field"><label>Username</label><input id="u" value="admin" autocomplete="username"></div>
      <div class="field"><label>Password (min 6)</label><input id="p" type="password" autocomplete="new-password" placeholder="••••••••"></div>
      <div class="field"><label>Confirm password</label><input id="p2" type="password" autocomplete="new-password" placeholder="••••••••"></div>
      <button class="btn btn--primary btn--full" id="go">Create admin & enter</button>`;
    const wrap = el("div", "auth"); wrap.appendChild(card); app.appendChild(wrap);
    const err = (m) => { const e = card.querySelector("#err"); e.style.display = "block"; e.textContent = m; };
    card.querySelector("#go").onclick = async () => {
      const u = card.querySelector("#u").value.trim(), p = card.querySelector("#p").value, p2 = card.querySelector("#p2").value;
      if (p.length < 6) return err("Password kam se kam 6 characters ka ho.");
      if (p !== p2) return err("Dono password match nahi kar rahe.");
      try { await api("setup", { json: { user: u, password: p } }); location.reload(); }
      catch (e) { err(e.message); }
    };
  }

  function renderLogin() {
    app.className = ""; app.innerHTML = "";
    const card = el("div", "auth__card");
    card.innerHTML = `<div class="auth__logo"><span class="mk">R</span> Ramfluence</div>
      <h1>Admin login</h1><p>ramfluence.cloud content manager.</p>
      <div class="auth__err" id="err" style="display:none"></div>
      <div class="field"><label>Password</label><input id="p" type="password" autocomplete="current-password" placeholder="••••••••"></div>
      <button class="btn btn--primary btn--full" id="go">Sign in</button>`;
    const wrap = el("div", "auth"); wrap.appendChild(card); app.appendChild(wrap);
    const p = card.querySelector("#p");
    const err = (m) => { const e = card.querySelector("#err"); e.style.display = "block"; e.textContent = m; };
    const go = async () => { try { await api("login", { json: { password: p.value } }); location.reload(); } catch (e) { err(e.message); p.select(); } };
    card.querySelector("#go").onclick = go;
    p.onkeydown = (e) => { if (e.key === "Enter") go(); };
    p.focus();
  }

  /* ============================================================ APP */
  function renderApp() {
    app.className = ""; app.innerHTML = "";
    const shell = el("div", "shell");

    // sidebar
    const side = el("aside", "side"); side.id = "side";
    side.innerHTML = `<div class="side__brand"><span class="mk">R</span><span>Ramfluence<small>Admin</small></span></div>`;
    const navItem = (key, label, icon, badge) => {
      const it = el("div", "nav__item" + (state.section === key ? " active" : ""));
      it.innerHTML = `<span class="ico">${icon}</span><span>${esc(label)}</span>` + (badge ? `<span class="badge">${badge}</span>` : "");
      it.onclick = () => { go(key); };
      return it;
    };
    side.appendChild(navItem("dashboard", "Dashboard", "▦"));
    const newLeads = state.leads.filter((l) => (l.status || "new") === "new").length;
    side.appendChild(navItem("leads", "Leads", "📥", newLeads || ""));
    side.appendChild(el("div", "nav__sec", "Content"));
    for (const k of SECTIONS) side.appendChild(navItem(k, SCHEMA[k].label, SCHEMA[k].icon));
    const foot = el("div", "side__foot");
    foot.appendChild(navItem("account", "Account", "🔑"));
    const out = navItem("__logout", "Log out", "⏻");
    out.onclick = async () => { await api("logout", { json: {} }).catch(() => {}); location.reload(); };
    foot.appendChild(out);
    side.appendChild(foot);
    shell.appendChild(side);

    // main
    const main = el("main", "main"); main.id = "main";
    shell.appendChild(main);
    app.appendChild(shell);

    const burger = el("button", "burger", "☰");
    burger.onclick = () => { state.sideOpen = !state.sideOpen; side.classList.toggle("open", state.sideOpen); };
    app.appendChild(burger);

    renderSection();
  }

  function go(section) { state.section = section; state.sideOpen = false; renderApp(); }

  function renderSection() {
    const main = document.getElementById("main");
    main.innerHTML = "";
    const s = state.section;
    if (s === "dashboard") return renderDashboard(main);
    if (s === "leads") return renderLeads(main);
    if (s === "account") return renderAccount(main);
    const sc = SCHEMA[s];
    if (!sc) return;
    // header
    const top = el("div", "top");
    top.innerHTML = `<div><h1>${esc(sc.label)}</h1><p>Edit karo aur Save dabao — turant live ho jaata hai.</p></div>`;
    const act = el("div", "top__actions");
    act.innerHTML = `<span class="dirty" id="dirty">${state.dirty ? "● unsaved changes" : ""}</span><span class="saved" id="saved">✓ Saved</span>`;
    const saveBtn = el("button", "btn btn--primary", "Save changes");
    saveBtn.onclick = () => save(saveBtn);
    act.appendChild(saveBtn);
    top.appendChild(act);
    main.appendChild(top);

    if (sc.type === "object") main.appendChild(objectForm(sc, state.content[s]));
    else renderListEditor(main, s, sc);
  }

  /* ---------- SAVE ---------- */
  async function save(btn) {
    if (btn) { btn.disabled = true; btn.textContent = "Saving…"; }
    try {
      await api("saveContent", { json: { content: state.content } });
      state.dirty = false;
      const d = document.getElementById("dirty"); if (d) d.textContent = "";
      const sv = document.getElementById("saved"); if (sv) { sv.classList.add("show"); setTimeout(() => sv.classList.remove("show"), 2000); }
      toast("Saved — live on ramfluence.cloud ✦");
    } catch (e) { toast(e.message, true); }
    if (btn) { btn.disabled = false; btn.textContent = "Save changes"; }
  }

  /* ---------- FIELD RENDERERS ---------- */
  function field(f, obj) {
    const wrap = el("div", "field" + (f.full ? " full" : ""));
    if (f.type !== "objlist" && f.type !== "object") wrap.appendChild(el("label", null, esc(f.label)));
    const v = obj[f.k];
    if (f.type === "textarea") {
      const t = el("textarea"); t.value = v == null ? "" : v; t.oninput = () => { obj[f.k] = t.value; markDirty(); }; wrap.appendChild(t);
    } else if (f.type === "number") {
      const t = el("input"); t.type = "number"; t.step = "any"; t.value = v == null ? "" : v; t.oninput = () => { obj[f.k] = t.value === "" ? "" : Number(t.value); markDirty(); }; wrap.appendChild(t);
    } else if (f.type === "color") {
      const row = el("div"); row.style.cssText = "display:flex;gap:8px;align-items:center";
      const c = el("input"); c.type = "color"; c.value = v || "#5b8bff"; c.style.width = "56px";
      const tx = el("input"); tx.type = "text"; tx.value = v || "#5b8bff";
      c.oninput = () => { obj[f.k] = c.value; tx.value = c.value; markDirty(); };
      tx.oninput = () => { obj[f.k] = tx.value; if (/^#[0-9a-f]{6}$/i.test(tx.value)) c.value = tx.value; markDirty(); };
      row.append(c, tx); wrap.appendChild(row);
    } else if (f.type === "select") {
      const sel = el("select"); (f.opts || []).forEach((o) => { const op = el("option", null, esc(o)); op.value = o; if (o === v) op.selected = true; sel.appendChild(op); });
      sel.onchange = () => { obj[f.k] = sel.value; markDirty(); }; wrap.appendChild(sel);
    } else if (f.type === "tags") {
      wrap.appendChild(tagsField(obj, f.k));
    } else if (f.type === "image") {
      wrap.appendChild(imageField(obj, f.k));
    } else if (f.type === "object") {
      wrap.appendChild(el("label", null, esc(f.label)));
      if (!obj[f.k] || typeof obj[f.k] !== "object") obj[f.k] = {};
      const box = el("div", "subobj grid2");
      f.fields.forEach((sf) => box.appendChild(field(sf, obj[f.k])));
      wrap.appendChild(box);
    } else if (f.type === "objlist") {
      wrap.appendChild(el("label", null, esc(f.label)));
      if (!Array.isArray(obj[f.k])) obj[f.k] = [];
      const box = el("div");
      obj[f.k].forEach((row) => { const g = el("div", "subobj grid2"); g.style.marginBottom = "10px"; f.item.forEach((sf) => g.appendChild(field(sf, row))); box.appendChild(g); });
      wrap.appendChild(box);
    } else {
      const t = el("input"); t.type = "text"; t.value = v == null ? "" : v; t.oninput = () => { obj[f.k] = t.value; markDirty(); }; wrap.appendChild(t);
    }
    return wrap;
  }

  function tagsField(obj, key) {
    if (!Array.isArray(obj[key])) obj[key] = [];
    const box = el("div", "tags");
    const inp = el("input"); inp.placeholder = "type + Enter";
    const paint = () => {
      [...box.querySelectorAll(".tag")].forEach((n) => n.remove());
      obj[key].forEach((t, i) => {
        const chip = el("span", "tag", `${esc(t)} <b>✕</b>`);
        chip.querySelector("b").onclick = () => { obj[key].splice(i, 1); markDirty(); paint(); };
        box.insertBefore(chip, inp);
      });
    };
    inp.onkeydown = (e) => {
      if ((e.key === "Enter" || e.key === ",") && inp.value.trim()) { e.preventDefault(); obj[key].push(inp.value.trim()); inp.value = ""; markDirty(); paint(); }
      else if (e.key === "Backspace" && !inp.value && obj[key].length) { obj[key].pop(); markDirty(); paint(); }
    };
    box.appendChild(inp); paint();
    return box;
  }

  function imageField(obj, key) {
    const wrap = el("div", "imgf");
    const prev = el("div", "imgf__prev");
    const setPrev = () => { prev.style.backgroundImage = obj[key] ? `url('${obj[key]}')` : ""; };
    const col = el("div"); col.style.flex = "1";
    const tx = el("input"); tx.type = "text"; tx.placeholder = "image URL or upload →"; tx.value = obj[key] || "";
    tx.oninput = () => { obj[key] = tx.value; setPrev(); markDirty(); };
    const btn = el("button", "btn btn--ghost btn--sm", "Upload"); btn.type = "button"; btn.style.marginTop = "8px";
    const file = el("input"); file.type = "file"; file.accept = "image/*"; file.style.display = "none";
    btn.onclick = () => file.click();
    file.onchange = async () => {
      if (!file.files[0]) return; btn.disabled = true; btn.textContent = "Uploading…";
      try { const fd = new FormData(); fd.append("file", file.files[0]); const r = await api("upload", { form: fd }); obj[key] = r.url; tx.value = r.url; setPrev(); markDirty(); toast("Image uploaded"); }
      catch (e) { toast(e.message, true); }
      btn.disabled = false; btn.textContent = "Upload"; file.value = "";
    };
    col.append(tx, btn, file);
    wrap.append(prev, col); setPrev();
    return wrap;
  }

  function objectForm(sc, obj) {
    const card = el("div", "card grid2");
    sc.fields.forEach((f) => card.appendChild(field(f, obj)));
    return card;
  }

  /* ---------- LIST EDITOR ---------- */
  function renderListEditor(main, key, sc) {
    const list = state.content[key];
    const holder = el("div"); holder.id = "list";
    const paint = () => {
      holder.innerHTML = "";
      list.forEach((item, idx) => {
        const wrap = el("div", "item");
        const head = el("div", "item__head");
        const dot = el("span", "item__dot"); dot.style.background = (sc.color && item[sc.color]) || "#5b8bff";
        const title = el("span", "item__title", esc(item[sc.titleKey] || "(untitled)"));
        const ord = el("div", "item__ord");
        const up = el("button", "iconbtn", "↑"), dn = el("button", "iconbtn", "↓"), del = el("button", "iconbtn del", "🗑");
        const chev = el("span", "chev", "▸");
        up.title = "Move up"; dn.title = "Move down"; del.title = "Delete";
        up.onclick = (e) => { e.stopPropagation(); if (idx > 0) { [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]]; markDirty(); paint(); } };
        dn.onclick = (e) => { e.stopPropagation(); if (idx < list.length - 1) { [list[idx + 1], list[idx]] = [list[idx], list[idx + 1]]; markDirty(); paint(); } };
        del.onclick = (e) => { e.stopPropagation(); if (confirm("Is item ko delete karein?")) { list.splice(idx, 1); markDirty(); paint(); } };
        ord.append(up, dn, del);
        head.append(dot, title, ord, chev);
        const body = el("div", "item__body");
        sc.fields.forEach((f) => body.appendChild(field(f, item)));
        // live title update
        head.onclick = () => wrap.classList.toggle("open");
        wrap.append(head, body);
        // keep title in sync
        body.addEventListener("input", () => { title.textContent = item[sc.titleKey] || "(untitled)"; if (sc.color) dot.style.background = item[sc.color] || "#5b8bff"; });
        holder.appendChild(wrap);
      });
    };
    paint();
    main.appendChild(holder);
    const bar = el("div", "addbar");
    const add = el("button", "btn btn--ghost", "+ Add new");
    add.onclick = () => { const blank = {}; sc.fields.forEach((f) => blank[f.k] = f.type === "tags" ? [] : (f.type === "number" ? 0 : (f.type === "color" ? "#5b8bff" : (f.type === "select" ? (f.opts[0] || "") : "")))); list.push(blank); markDirty(); paint(); const items = holder.querySelectorAll(".item"); items[items.length - 1].classList.add("open"); items[items.length - 1].scrollIntoView({ behavior: "smooth", block: "center" }); };
    bar.appendChild(add); main.appendChild(bar);
  }

  /* ---------- DASHBOARD ---------- */
  function renderDashboard(main) {
    const newLeads = state.leads.filter((l) => (l.status || "new") === "new").length;
    const counts = SECTIONS.filter((k) => SCHEMA[k].type === "list").map((k) => [SCHEMA[k].label, (state.content[k] || []).length]);
    main.innerHTML = `<div class="top"><div><h1>Welcome back 👋</h1><p>ramfluence.cloud content manager</p></div>
      <div class="top__actions"><a class="btn btn--ghost" href="/" target="_blank">View site ↗</a></div></div>`;
    const stats = el("div", "stats");
    stats.appendChild(el("div", "stat", `<b>${state.leads.length}</b><span>Total leads</span>`));
    stats.appendChild(el("div", "stat", `<b>${newLeads}</b><span>New leads</span>`));
    counts.slice(0, 3).forEach(([l, n]) => stats.appendChild(el("div", "stat", `<b>${n}</b><span>${esc(l)}</span>`)));
    main.appendChild(stats);
    const card = el("div", "card");
    card.innerHTML = `<b style="font-family:var(--display)">Quick edit</b><p class="hint" style="margin:8px 0 14px">Left sidebar se koi bhi section chuno, edit karo, aur Save dabao — change turant live site pe aa jaayega.</p>`;
    const row = el("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:8px";
    SECTIONS.forEach((k) => { const b = el("button", "btn btn--ghost btn--sm", SCHEMA[k].icon + " " + SCHEMA[k].label); b.onclick = () => go(k); row.appendChild(b); });
    card.appendChild(row); main.appendChild(card);
  }

  /* ---------- LEADS ---------- */
  function renderLeads(main) {
    main.innerHTML = `<div class="top"><div><h1>Leads</h1><p>Contact form &amp; newsletter submissions.</p></div>
      <div class="top__actions"></div></div>`;
    const act = main.querySelector(".top__actions");
    const csv = el("button", "btn btn--ghost", "Export CSV");
    csv.onclick = exportCsv; act.appendChild(csv);
    const ref = el("button", "btn btn--ghost", "↻ Refresh");
    ref.onclick = async () => { try { state.leads = (await api("getLeads")).leads || []; renderLeads(main); } catch (e) { toast(e.message, true); } };
    act.appendChild(ref);
    if (!state.leads.length) { main.appendChild(el("div", "empty", "Abhi koi lead nahi. Jab koi contact form bharega, yahan aa jaayega.")); return; }
    const holder = el("div");
    state.leads.forEach((l) => {
      const c = el("div", "lead");
      const st = l.status || "new";
      c.innerHTML = `<div class="lead__top">
        <b>${esc(l.name || (l.type === "newsletter" ? "Newsletter signup" : "—"))}</b>
        <a class="lead__mail" href="mailto:${esc(l.email)}">${esc(l.email)}</a>
        ${l.service ? `<span class="pill">${esc(l.service)}</span>` : ""}
        ${l.type === "newsletter" ? `<span class="pill">newsletter</span>` : ""}
        <span class="pill ${st === "new" ? "new" : ""}">${esc(st)}</span>
        <span class="lead__meta">${esc((l.at || "").replace("T", " ").slice(0, 16))}</span></div>
        ${l.message ? `<div class="lead__msg">${esc(l.message)}</div>` : ""}`;
      const a = el("div", "lead__act");
      const done = el("button", "btn btn--ghost btn--sm", st === "new" ? "Mark done" : "Mark new");
      done.onclick = async () => { try { await api("markLead", { json: { id: l.id, status: st === "new" ? "done" : "new" } }); l.status = st === "new" ? "done" : "new"; renderLeads(main); } catch (e) { toast(e.message, true); } };
      const dl = el("button", "btn btn--danger btn--sm", "Delete");
      dl.onclick = async () => { if (!confirm("Lead delete karein?")) return; try { await api("deleteLead", { json: { id: l.id } }); state.leads = state.leads.filter((x) => x.id !== l.id); renderLeads(main); } catch (e) { toast(e.message, true); } };
      a.append(done, dl); c.appendChild(a); holder.appendChild(c);
    });
    main.appendChild(holder);
  }
  function exportCsv() {
    const rows = [["date", "type", "name", "email", "service", "message", "status"]];
    state.leads.forEach((l) => rows.push([l.at, l.type, l.name, l.email, l.service, (l.message || "").replace(/\n/g, " "), l.status]));
    const csv = rows.map((r) => r.map((c) => `"${String(c == null ? "" : c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = el("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "ramfluence-leads.csv"; a.click();
  }

  /* ---------- ACCOUNT ---------- */
  function renderAccount(main) {
    main.innerHTML = `<div class="top"><div><h1>Account</h1><p>Change your admin password.</p></div></div>`;
    const card = el("div", "card");
    card.style.maxWidth = "460px";
    card.innerHTML = `<div class="auth__err" id="e" style="display:none"></div>
      <div class="field"><label>Current password</label><input id="c" type="password"></div>
      <div class="field"><label>New password (min 6)</label><input id="n" type="password"></div>
      <div class="field"><label>Confirm new password</label><input id="n2" type="password"></div>`;
    const b = el("button", "btn btn--primary", "Update password");
    const err = (m) => { const e = card.querySelector("#e"); e.style.display = "block"; e.textContent = m; };
    b.onclick = async () => {
      const c = card.querySelector("#c").value, n = card.querySelector("#n").value, n2 = card.querySelector("#n2").value;
      if (n.length < 6) return err("Naya password min 6 chars.");
      if (n !== n2) return err("New passwords match nahi kar rahe.");
      try { await api("changePassword", { json: { current: c, next: n } }); toast("Password updated ✦"); card.querySelectorAll("input").forEach((i) => i.value = ""); card.querySelector("#e").style.display = "none"; }
      catch (e) { err(e.message); }
    };
    card.appendChild(b); main.appendChild(card);
  }
})();
