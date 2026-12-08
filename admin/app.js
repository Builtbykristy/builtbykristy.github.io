/* Studio desk: a private, read-only view of the Client Hub sheet.
   Data is fetched with Kring's own Google sign-in and lives in memory only:
   nothing is stored in the browser and nothing is sent anywhere but Google. */
(() => {
  "use strict";
  const CFG = window.DESK_CONFIG || {};
  const SCOPES = ["https://www.googleapis.com/auth/spreadsheets.readonly"]
    .concat(CFG.ga4PropertyId ? ["https://www.googleapis.com/auth/analytics.readonly"] : []).join(" ");
  const TABS = ["Clients", "Projects", "Payments", "Care Plans", "Settings"];
  const TODAY = startOfDay(new Date());
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);

  let token = null, tokenClient = null, mode = null, D = null;

  /* ---------- helpers ---------- */
  function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function esc(v) { return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function safeUrl(u) { try { const x = new URL(String(u).trim()); return x.protocol === "https:" ? x.href : ""; } catch { return ""; } }
  function money(v) { const n = parseFloat(String(v ?? "").replace(/[^0-9.\-]/g, "")); return isFinite(n) ? n : 0; }
  function date(v) { if (!v) return null; const d = new Date(v); return isNaN(d) ? null : startOfDay(d); }
  const usd = n => "$" + Math.round(n).toLocaleString("en-US");
  const fmtDate = d => d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—";
  const days = (a, b) => Math.round((a - b) / 864e5);
  const slug = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const short = s => String(s || "").replace(/\s*\(sample( row)?\)\s*/i, "");

  function rowsToObjects(rows) {
    if (!rows || !rows.length) return [];
    const head = rows[0].map(h => String(h).trim());
    return rows.slice(1).filter(r => r.some(c => String(c).trim())).map(r => {
      const o = {}; head.forEach((h, i) => { o[h] = (r[i] ?? "").toString().trim(); }); return o;
    });
  }
  function stagesFrom(settings) {
    const hdr = settings.findIndex(r => r.includes("Project stages"));
    if (hdr < 0) return ["Lead", "Discovery call", "Proposal sent", "Signed + deposit", "Content in", "Build", "Review", "Final paid", "Launched"];
    const col = settings[hdr].indexOf("Project stages"), out = [];
    for (let i = hdr + 1; i < settings.length; i++) { const v = (settings[i] || [])[col]; if (v) out.push(String(v).trim()); }
    return out;
  }

  /* ---------- data ---------- */
  function build(raw) {
    const clients = rowsToObjects(raw.Clients);
    const projects = rowsToObjects(raw.Projects).filter(p => p["Project ID"]);
    const payments = rowsToObjects(raw.Payments).filter(p => p["Amount ($)"]);
    const care = rowsToObjects(raw["Care Plans"]).filter(c => c["Client ID"]);
    const stages = stagesFrom(raw.Settings || []);
    const preSigned = new Set(stages.slice(0, stages.indexOf("Signed + deposit") > 0 ? stages.indexOf("Signed + deposit") : 3));

    payments.forEach(p => {
      p.amount = money(p["Amount ($)"]); p.paidOn = date(p["Date paid"]); p.due = date(p["Due date"]);
      const s = (p.Status || "").toLowerCase();
      p.state = s === "paid" ? "paid" : (s === "overdue" || (p.due && p.due < TODAY)) ? "overdue" : "due";
      p.link = safeUrl(p["Pay link"] || p["Stripe link"]);
      p.client = clients.find(c => c["Client ID"] === p["Client ID"]);
    });
    projects.forEach(p => {
      p.total = money(p["Total price ($)"]); p.paid = money(p["Paid so far ($)"]); p.balance = money(p["Balance ($)"]);
      p.start = date(p["Start date"]); p.target = date(p["Target launch"]); p.launched = date(p["Launched on"]);
      p.stageIdx = Math.max(0, stages.indexOf(p.Stage));
      p.late = !p.launched && p.target && p.target < TODAY;
      p.pipeline = preSigned.has(p.Stage);
      p.contractUrl = safeUrl(p["Contract link"]);
    });
    care.forEach(c => { c.price = money(c["Monthly price ($)"]); c.active = (c.Status || "").toLowerCase() === "active"; });

    const paid = payments.filter(p => p.state === "paid");
    const open = payments.filter(p => p.state !== "paid");
    const sum = (a, f = x => x.amount) => a.reduce((t, x) => t + f(x), 0);
    const ym = d => d.getFullYear() * 12 + d.getMonth();
    const thisM = ym(TODAY);

    const months = [];
    for (let i = -5; i <= 2; i++) {
      const m = thisM + i, d = new Date(Math.floor(m / 12), m % 12, 1);
      const inM = p => p && ym(p) === m;
      months.push({
        label: d.toLocaleDateString("en-US", { month: "short" }), future: i > 0, now: i === 0,
        projects: sum(paid.filter(p => inM(p.paidOn) && p.Type !== "Retainer")),
        care: sum(paid.filter(p => inM(p.paidOn) && p.Type === "Retainer")),
        expected: sum(open.filter(p => inM(p.due)))
      });
    }
    const leads = clients.filter(c => c.Status === "Lead").length;
    const won = clients.filter(c => ["Active", "Past", "Paused"].includes(c.Status)).length;

    return {
      clients, projects, payments, care, stages, months,
      k: {
        monthIn: sum(paid.filter(p => p.paidOn && ym(p.paidOn) === thisM)),
        ytd: sum(paid.filter(p => p.paidOn && p.paidOn.getFullYear() === TODAY.getFullYear())),
        mrr: sum(care.filter(c => c.active), c => c.price),
        owed: sum(open), overdue: open.filter(p => p.state === "overdue"),
        pipeline: sum(projects.filter(p => p.pipeline), p => p.total),
        pipelineN: projects.filter(p => p.pipeline).length,
        conv: won + leads ? Math.round((won / (won + leads)) * 100) : 0, won, leads,
        live: projects.filter(p => !p.pipeline && p.Stage !== "Launched").length,
        late: projects.filter(p => p.late)
      }
    };
  }

  /* ---------- Google ---------- */
  function loadGsi() {
    return new Promise((res, rej) => {
      if (window.google?.accounts?.oauth2) return res();
      const s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client"; s.async = true; s.onload = res; s.onerror = () => rej(new Error("Couldn't reach Google sign-in."));
      document.head.appendChild(s);
    });
  }
  async function signIn() {
    if (!CFG.clientId) { gateMsg("Google sign-in isn't set up yet. Add your client ID to admin/config.js, or preview with sample data."); return; }
    gateMsg("Opening Google…");
    try {
      await loadGsi();
      tokenClient = tokenClient || google.accounts.oauth2.initTokenClient({
        client_id: CFG.clientId, scope: SCOPES,
        callback: async r => {
          if (r.error) return gateMsg("Sign-in was cancelled.");
          token = r.access_token; mode = "live"; gateMsg("Loading your sheet…");
          try { await loadLive(); enter(); } catch (e) { token = null; gateMsg(e.message); }
        }
      });
      tokenClient.requestAccessToken({ prompt: "" });
    } catch (e) { gateMsg(e.message); }
  }
  async function gapi(url, opts = {}) {
    const r = await fetch(url, { ...opts, headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" } });
    if (r.status === 401) throw new Error("Your sign-in expired. Sign in again.");
    if (r.status === 403) throw new Error("This Google account can't open the Client Hub sheet.");
    if (!r.ok) throw new Error("Google returned an error (" + r.status + ").");
    return r.json();
  }
  async function loadLive() {
    const q = TABS.map(t => "ranges=" + encodeURIComponent(`'${t}'!A1:Z500`)).join("&");
    const j = await gapi(`https://sheets.googleapis.com/v4/spreadsheets/${CFG.sheetId}/values:batchGet?${q}&valueRenderOption=FORMATTED_VALUE`);
    const raw = {}; TABS.forEach((t, i) => { raw[t] = j.valueRanges[i].values || []; });
    D = build(raw);
  }

  /* ---------- shell ---------- */
  function gateMsg(t) { $("#gate-msg").textContent = t; }
  function enter() {
    $("#gate").hidden = true; $("#app").hidden = false;
    $("#mode-badge").hidden = mode !== "sample";
    $("#today").textContent = TODAY.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    $("#open-sheet").href = "https://docs.google.com/spreadsheets/d/" + CFG.sheetId + "/edit";
    route();
  }
  function signOut() {
    if (token && window.google?.accounts?.oauth2) google.accounts.oauth2.revoke(token, () => {});
    token = null; D = null; mode = null; $("#view").innerHTML = "";
    $("#app").hidden = true; $("#gate").hidden = false; gateMsg("Signed out.");
    history.replaceState(null, "", location.pathname);
  }
  const VIEWS = { overview: ["Overview", vOverview], projects: ["Projects", vProjects], money: ["Payments", vMoney], clients: ["Clients", vClients], contracts: ["Contracts", vContracts], traffic: ["Traffic", vTraffic] };
  function route() {
    if (!D) return;
    const key = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : "overview";
    const [title, fn] = VIEWS[key];
    const paint = () => {
      $("#view-title").textContent = title; document.title = title + " · Desk";
      document.querySelectorAll("#tabs a").forEach(a => a.toggleAttribute("aria-current", a.dataset.v === key));
      $("#view").innerHTML = fn(); animate($("#view"));
      if (key === "traffic") loadTraffic();
    };
    document.startViewTransition && !reduce ? document.startViewTransition(paint) : paint();
  }
  function animate(root) {
    root.querySelectorAll("[data-count]").forEach(el => {
      const to = +el.dataset.count, pre = el.dataset.pre || "", suf = el.dataset.suf || "";
      const out = n => pre + Math.round(n).toLocaleString("en-US") + suf;
      if (reduce || !to) { el.textContent = out(to); return; }
      const t0 = performance.now(), dur = 900;
      const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = out(to * e); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    root.querySelectorAll(".rise").forEach((el, i) => el.style.setProperty("--i", i));
    requestAnimationFrame(() => root.classList.add("in"));
  }

  /* ---------- bits ---------- */
  const chip = (txt, tone) => `<span class="chip chip-${tone || slug(txt)}">${esc(txt)}</span>`;
  const kpi = (label, n, sub, opt = {}) => `<div class="kpi rise ${opt.cls || ""}"><p class="kpi-l">${esc(label)}</p><p class="kpi-n" data-count="${Math.round(n)}" data-pre="${opt.pre ?? "$"}" data-suf="${opt.suf || ""}">${opt.pre ?? "$"}0</p><p class="kpi-s">${sub}</p></div>`;
  const empty = t => `<p class="empty">${esc(t)}</p>`;
  const ext = (href, label, cls = "text-link") => href ? `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : "";

  function chart(months) {
    const max = Math.max(1, ...months.map(m => Math.max(m.projects + m.care, m.expected)));
    return `<div class="chart" role="img" aria-label="Money collected per month, with amounts due ahead">
      ${months.map(m => {
        const h1 = (m.projects / max) * 100, h2 = (m.care / max) * 100, he = (m.expected / max) * 100, tot = m.projects + m.care;
        return `<div class="col ${m.now ? "now" : ""}">
          <span class="col-v">${tot ? usd(tot) : m.expected ? usd(m.expected) : ""}</span>
          <div class="bar">
            ${m.expected ? `<i class="seg exp" style="--h:${he}%"></i>` : ""}
            <i class="seg care" style="--h:${h2}%;--b:0"></i><i class="seg proj" style="--h:${h1}%;--b:${h2}%"></i>
          </div><span class="col-l">${m.label}</span></div>`;
      }).join("")}
    </div>
    <ul class="legend"><li><i class="sw proj"></i>Projects</li><li><i class="sw care"></i>Care plans</li><li><i class="sw exp"></i>Due</li></ul>`;
  }

  /* ---------- views ---------- */
  function vOverview() {
    const k = D.k;
    const needs = [
      ...k.overdue.map(p => ({ t: `${usd(p.amount)} overdue from ${short(p.client?.["Business name"] || p["Client ID"])}`, s: `${p.Type} · was due ${fmtDate(p.due)}`, tone: "overdue", href: p.link, cta: "Pay link" })),
      ...k.late.map(p => ({ t: `${short(p["Business name"])} launch is ${days(TODAY, p.target)} days late`, s: `${p.Stage} · next: ${p["Next action"] || "—"}`, tone: "late" })),
      ...D.projects.filter(p => p.pipeline && p["Contract status"] !== "Signed" && p.Stage === "Proposal sent").map(p => ({ t: `Contract ${p["Contract status"].toLowerCase()} for ${short(p["Business name"])}`, s: `${usd(p.total)} · ${p["Next action"] || "Follow up"}`, tone: "sent" })),
      ...D.payments.filter(p => p.state === "due" && p.due && days(p.due, TODAY) <= 7).map(p => ({ t: `${usd(p.amount)} due ${fmtDate(p.due)} from ${short(p.client?.["Business name"])}`, s: p.Type, tone: "due", href: p.link, cta: "Pay link" }))
    ];
    const next = D.projects.filter(p => p["Next action"] && p.Stage !== "Launched").sort((a, b) => (a.target || 9e15) - (b.target || 9e15)).slice(0, 5);
    return `
    <section class="kpis">
      ${kpi("Collected this month", k.monthIn, `${usd(k.ytd)} so far in ${TODAY.getFullYear()}`, { cls: "kpi-hero" })}
      ${kpi("Care plan income", k.mrr, "a month, recurring")}
      ${kpi("Still owed to you", k.owed, k.overdue.length ? `<b class="t-bad">${k.overdue.length} overdue</b>` : "nothing overdue")}
      ${kpi("In the pipeline", k.pipeline, `${k.pipelineN} deals not signed yet`)}
      ${kpi("Lead to client", k.conv, `${k.won} won of ${k.won + k.leads}`, { pre: "", suf: "%" })}
    </section>
    <div class="grid-2">
      <section class="panel rise"><div class="panel-h"><h3>Money in</h3><span class="mono muted">6 months + 2 ahead</span></div>${chart(D.months)}</section>
      <section class="panel rise"><div class="panel-h"><h3>Needs you</h3><span class="count">${needs.length}</span></div>
        ${needs.length ? `<ul class="needs">${needs.map(n => `<li class="need need-${n.tone}"><div><p>${esc(n.t)}</p><p class="muted small">${esc(n.s)}</p></div>${ext(n.href, n.cta)}</li>`).join("")}</ul>` : empty("All clear. Nothing overdue or late.")}
      </section>
    </div>
    <section class="panel rise"><div class="panel-h"><h3>Stages</h3><a class="text-link" href="#projects">All projects</a></div>${stageStrip()}</section>
    <section class="panel rise"><div class="panel-h"><h3>Up next</h3></div>
      <ul class="rows">${next.map(p => `<li><span class="r-main"><b>${esc(short(p["Business name"]))}</b><span class="muted">${esc(p["Next action"])}</span></span>${chip(p.Stage, "stage")}<span class="mono muted">${p.target ? fmtDate(p.target) : "no date"}</span></li>`).join("") || empty("No next actions in the sheet.")}</ul>
    </section>`;
  }

  function stageStrip() {
    const n = D.stages.map(s => D.projects.filter(p => p.Stage === s).length), max = Math.max(1, ...n);
    return `<ol class="strip" style="--n:${D.stages.length}">${D.stages.map((s, i) => `<li class="${n[i] ? "has" : ""}"><span class="strip-n">${n[i]}</span><i style="--h:${(n[i] / max) * 100}%"></i><span class="strip-l">${esc(s)}</span></li>`).join("")}</ol>`;
  }

  function vProjects() {
    const dated = D.projects.filter(p => p.start || p.target);
    const lo = Math.min(...dated.map(p => +(p.start || p.target)), +TODAY - 30 * 864e5);
    const hi = Math.max(...dated.map(p => +(p.launched || p.target || p.start)), +TODAY + 30 * 864e5);
    const pos = d => ((+d - lo) / (hi - lo)) * 100;
    const ticks = []; for (let d = new Date(lo); d <= hi; d.setMonth(d.getMonth() + 1, 1)) ticks.push(new Date(d.getFullYear(), d.getMonth(), 1));
    return `
    <section class="board rise" aria-label="Projects by stage">
      ${D.stages.map(s => { const ps = D.projects.filter(p => p.Stage === s); return `<div class="lane"><h4>${esc(s)} <span class="muted">${ps.length}</span></h4>
        ${ps.map(p => `<article class="card ${p.late ? "is-late" : ""}"><p class="mono muted small">${esc(p["Project ID"])} · ${esc(p.Package)}</p><h5>${esc(short(p["Business name"]))}</h5>
          <div class="meter" aria-label="${Math.round((p.paid / (p.total || 1)) * 100)}% paid"><i style="--w:${Math.min(100, (p.paid / (p.total || 1)) * 100)}%"></i></div>
          <p class="small"><b>${usd(p.paid)}</b> <span class="muted">of ${usd(p.total)}</span>${p.late ? ` · <b class="t-bad">${days(TODAY, p.target)}d late</b>` : p.target ? ` · <span class="muted">${fmtDate(p.target)}</span>` : ""}</p>
          ${p["Next action"] ? `<p class="small next">→ ${esc(p["Next action"])}</p>` : ""}</article>`).join("") || `<p class="lane-empty">—</p>`}</div>`; }).join("")}
    </section>
    <section class="panel rise"><div class="panel-h"><h3>Timeline</h3><span class="mono muted">start → target launch</span></div>
      <div class="gantt">
        <div class="g-axis">${ticks.map(t => `<span style="--x:${pos(t)}%">${t.toLocaleDateString("en-US", { month: "short" })}</span>`).join("")}</div>
        <div class="g-today" style="--t:${pos(TODAY) / 100}"><span>Today</span></div>
        ${dated.map(p => { const a = p.start || (p.pipeline && p.target > TODAY ? TODAY : p.target), b = p.launched || p.target || p.start; return `<div class="g-row"><span class="g-name">${esc(short(p["Business name"]))}</span><div class="g-track"><i class="g-bar ${p.launched ? "done" : p.late ? "late" : p.pipeline ? "pipe" : ""}" style="--x:${pos(a)}%;--w:${Math.max(1.5, pos(b) - pos(a))}%"></i></div></div>`; }).join("")}
      </div>
    </section>`;
  }

  function vMoney() {
    const f = new URLSearchParams(location.search).get("f") || "open";
    const list = D.payments.filter(p => f === "all" || (f === "open" ? p.state !== "paid" : p.state === f))
      .sort((a, b) => ((b.state === "overdue") - (a.state === "overdue")) || (f === "paid" || f === "all" ? +(b.paidOn || b.due || 0) - +(a.paidOn || a.due || 0) : +(a.due || 0) - +(b.due || 0)));
    const sumOf = s => D.payments.filter(p => s === "open" ? p.state !== "paid" : p.state === s).reduce((t, p) => t + p.amount, 0);
    return `
    <section class="kpis kpis-3">
      ${kpi("Overdue", sumOf("overdue"), `${D.k.overdue.length} payment${D.k.overdue.length === 1 ? "" : "s"}`, { cls: D.k.overdue.length ? "kpi-bad" : "" })}
      ${kpi("Due, not late", sumOf("due"), "deposits, finals, care plans")}
      ${kpi("Collected all time", sumOf("paid"), "across every client")}
    </section>
    <section class="panel rise">
      <div class="panel-h"><div class="seg-ctl" role="tablist">${["open", "overdue", "paid", "all"].map(x => `<button role="tab" aria-selected="${x === f}" data-f="${x}">${x === "open" ? "Unpaid" : x[0].toUpperCase() + x.slice(1)}</button>`).join("")}</div>${ext(CFG.paypalInvoices, "PayPal invoices", "btn btn-ghost btn-sm")}</div>
      <div class="tbl" role="table">
        <div class="tr th" role="row"><span>Client</span><span>Type</span><span>Amount</span><span>Date</span><span>Status</span><span></span></div>
        ${list.map(p => `<div class="tr" role="row"><span class="td-main"><b>${esc(short(p.client?.["Business name"] || p["Client ID"]))}</b><span class="muted small">${esc(p.Description)}</span></span><span class="muted">${esc(p.Type)}</span><span class="mono">${usd(p.amount)}</span><span class="muted mono small">${p.state === "paid" ? fmtDate(p.paidOn) : "due " + fmtDate(p.due)}</span><span>${chip(p.state === "due" ? "Due" : p.state === "paid" ? "Paid" : "Overdue")}</span><span>${p.state !== "paid" ? ext(p.link, "Pay link") : `<span class="muted small">${esc(p.Method)}</span>`}</span></div>`).join("") || empty("Nothing here.")}
      </div>
    </section>`;
  }

  function vClients() {
    const groups = [["Care plan", "On a care plan"], ["Standalone", "Standalone builds"]];
    const card = c => {
      const plan = D.care.find(x => x["Client ID"] === c["Client ID"]);
      const proj = D.projects.filter(p => p["Client ID"] === c["Client ID"]);
      const life = D.payments.filter(p => p["Client ID"] === c["Client ID"] && p.state === "paid").reduce((t, p) => t + p.amount, 0);
      return `<article class="client rise"><div class="client-h"><span class="ava" aria-hidden="true">${esc(short(c["Business name"]).slice(0, 1))}</span><div><h5>${esc(short(c["Business name"]))}</h5><p class="muted small">${esc(c.Industry)} · ${esc(c.City)}</p></div>${chip(c.Status)}</div>
        <dl class="client-d"><div><dt>Contact</dt><dd>${esc(c["Contact name"])}</dd></div><div><dt>Paid to date</dt><dd class="mono">${usd(life)}</dd></div>
        ${plan ? `<div><dt>Care plan</dt><dd>${esc(plan.Tier)} · ${usd(plan.price)}/mo ${plan.active ? "" : `<span class="muted">(${esc(plan.Status)})</span>`}</dd></div>` : ""}
        <div><dt>Projects</dt><dd>${proj.map(p => esc(p.Stage)).join(", ") || "—"}</dd></div></dl>
        <p class="client-l">${c.Email ? `<a class="text-link" href="mailto:${esc(c.Email)}">Email</a>` : ""}${c.Phone ? `<a class="text-link" href="tel:${esc(c.Phone.replace(/[^0-9+]/g, ""))}">Call</a>` : ""}${ext(safeUrl(c["Drive folder"]), "Drive folder")}</p></article>`;
    };
    return groups.map(([key, label]) => { const cs = D.clients.filter(c => c["Service type"] === key); return `<section class="group"><div class="panel-h"><h3>${label}</h3><span class="count">${cs.length}</span>${key === "Care plan" ? `<span class="mono muted">${usd(D.k.mrr)}/mo active</span>` : ""}</div><div class="clients">${cs.map(card).join("") || empty("None yet.")}</div></section>`; }).join("");
  }

  function vContracts() {
    const order = { "Not sent": 0, "Sent": 1, "Signed": 2 };
    const list = [...D.projects].sort((a, b) => (order[a["Contract status"]] ?? 0) - (order[b["Contract status"]] ?? 0));
    const n = s => D.projects.filter(p => p["Contract status"] === s).length;
    return `
    <section class="kpis kpis-3">
      ${kpi("Waiting to be signed", n("Sent"), "sent from SignWell", { pre: "" })}
      ${kpi("Not sent yet", n("Not sent"), "send once scope is agreed", { pre: "" })}
      ${kpi("Signed", n("Signed"), "PDFs linked below", { pre: "" })}
    </section>
    <section class="panel rise"><div class="panel-h"><h3>Contracts</h3><span class="links">${ext(CFG.contractTemplate, "Template doc", "btn btn-ghost btn-sm")}${ext(CFG.signwell, "Open SignWell", "btn btn-primary btn-sm")}</span></div>
      <ul class="rows">${list.map(p => `<li><span class="r-main"><b>${esc(short(p["Business name"]))}</b><span class="muted">${esc(p.Package)} · ${usd(p.total)} · deposit ${esc(p["Deposit amount ($)"] || "—")}</span></span>${chip(p["Contract status"] || "Not sent")}${p.contractUrl ? ext(p.contractUrl, p["Contract status"] === "Signed" ? "Signed PDF" : "Open") : `<span class="muted small">no link</span>`}</li>`).join("")}</ul>
    </section>
    <section class="panel rise how"><h3>How a contract gets signed</h3>
      <ol><li>In SignWell, use your contract template and fill in the client, package and price.</li><li>Send it. The client opens the email link and signs on their phone. No account needed.</li><li>Paste the signed PDF link into <b>Contract link</b> and set <b>Contract status</b> to Signed. A free Zapier "Document Completed" zap can do this for you.</li></ol>
    </section>`;
  }

  function vTraffic() {
    if (!CFG.ga4PropertyId || mode !== "live") return `
      <section class="panel rise how"><h3>Connect your site traffic</h3>
        <p class="muted">Shows visitors, top pages and where they came from, using Google Analytics 4 (free).</p>
        <ol><li>In Google Analytics, create a property for builtbykristy.com and copy its tag ID (G-…) for me to add to the public site.</li><li>Copy the <b>property number</b> from Admin → Property details into <code>ga4PropertyId</code> in <code>admin/config.js</code>.</li><li>In Google Cloud, turn on the <b>Google Analytics Data API</b> for the same project as your sign-in.</li><li>Sign out and back in once to allow read-only access to Analytics.</li></ol>
        ${mode === "sample" ? `<p class="muted small">You're on sample data, so there's nothing to load here yet.</p>` : ""}
      </section>`;
    return `<section class="kpis kpis-3" id="ga-k"><div class="kpi"><p class="kpi-l">Loading…</p></div></section><div class="grid-2" id="ga-b"></div>`;
  }
  async function loadTraffic() {
    if (!CFG.ga4PropertyId || mode !== "live") return;
    const run = body => gapi(`https://analyticsdata.googleapis.com/v1beta/properties/${CFG.ga4PropertyId}:runReport`, { method: "POST", body: JSON.stringify({ dateRanges: [{ startDate: "28daysAgo", endDate: "today" }], ...body }) });
    try {
      const [tot, pages, src] = await Promise.all([
        run({ metrics: [{ name: "activeUsers" }, { name: "sessions" }, { name: "screenPageViews" }] }),
        run({ dimensions: [{ name: "pagePath" }], metrics: [{ name: "screenPageViews" }], limit: 6, orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }] }),
        run({ dimensions: [{ name: "sessionDefaultChannelGroup" }], metrics: [{ name: "sessions" }], limit: 6, orderBys: [{ metric: { metricName: "sessions" }, desc: true }] })
      ]);
      const v = (r, i) => +(r.rows?.[0]?.metricValues?.[i]?.value || 0);
      $("#ga-k").innerHTML = kpi("Visitors, 28 days", v(tot, 0), "unique people", { pre: "" }) + kpi("Visits", v(tot, 1), "sessions", { pre: "" }) + kpi("Page views", v(tot, 2), "all pages", { pre: "" });
      const list = (r, t) => { const rows = r.rows || [], max = Math.max(1, ...rows.map(x => +x.metricValues[0].value)); return `<section class="panel rise"><div class="panel-h"><h3>${t}</h3></div><ul class="hbars">${rows.map(x => `<li><span>${esc(x.dimensionValues[0].value)}</span><i style="--w:${(+x.metricValues[0].value / max) * 100}%"></i><b class="mono">${(+x.metricValues[0].value).toLocaleString()}</b></li>`).join("") || empty("No visits yet.")}</ul></section>`; };
      $("#ga-b").innerHTML = list(pages, "Top pages") + list(src, "Where visitors came from");
      animate($("#view"));
    } catch (e) { $("#ga-k").innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
  }

  /* ---------- events ---------- */
  $("#signin").addEventListener("click", signIn);
  $("#demo").addEventListener("click", () => { mode = "sample"; D = build(window.SAMPLE_SHEET); enter(); });
  $("#signout").addEventListener("click", signOut);
  $("#refresh").addEventListener("click", async () => {
    const b = $("#refresh"); b.classList.add("spin");
    try { if (mode === "live") await loadLive(); else D = build(window.SAMPLE_SHEET); route(); }
    catch (e) { if (/expired/.test(e.message)) signOut(); gateMsg(e.message); }
    finally { setTimeout(() => b.classList.remove("spin"), 600); }
  });
  $("#view").addEventListener("click", e => {
    const f = e.target.closest("[data-f]"); if (!f) return;
    history.replaceState(null, "", "?f=" + f.dataset.f + location.hash); route();
  });
  addEventListener("hashchange", () => { route(); $("#view").focus({ preventScroll: true }); scrollTo(0, 0); });
})();
