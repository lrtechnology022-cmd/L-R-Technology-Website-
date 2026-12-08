/* Admin layout: Dashboard home page, grouped menu with plain-language hints, and a "where am I" line.
   Loaded after index.html, crm.js and send.js; it replaces side() and wraps render(). */
(function () {
Object.assign(ICO, {
  pin: "M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  home: "M3 11l9-7 9 7M5 9.5V20h5v-6h4v6h5V9.5",
  money: "M3 6h18v12H3zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 9v.01M18 15v.01",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",
  menu: "M4 6h16M4 12h16M4 18h16",
  check: "M5 12l5 5 9-10",
  arrow: "M5 12h14M13 6l6 6-6 6",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
});

/* Menu: [key, icon, label, hint] grouped by what the work is about. */
const sch = (k) => [k, SCH[k].icon, SCH[k].label, SCH[k].desc];
const app = (k) => [k, APPS[k].icon, APPS[k].label, APPS[k].desc];
const MENU = [
  { g: "", items: [["home", "home", "Dashboard", "Today's summary: new leads, money due and what needs your attention."]] },
  { g: "Sales & customers", d: "Leads, messages, quotations, invoices and money received.", items: [
    ["crm", "users", "Customers & leads", "Every lead and customer in one place: pipeline, follow-ups, notes and WhatsApp / SMS history. Website, Facebook, Instagram and WhatsApp leads arrive here."],
    ["crminbox", "inbox", "Inbox", "New WhatsApp messages and website enquiries waiting for a reply."],
    ["quotes", "clipboard", "Quotations", "Create quotations, preview them and email them to the customer with a QR code."],
    ["invoices", "card", "Invoices", "GST invoices with a UPI payment QR and an online copy the customer can open."],
    ["payments", "money", "Payments received", "Online payments customers made through the website (Razorpay)."],
  ] },
  { g: "Applications", d: "People who contacted you or applied through the website.", items: [app("contact"), app("internship"), app("job")] },
  { g: "Certificates", d: "Internship and work experience certificates.", items: [
    ["certs", "award", "Certificates", "Create Internship and Experience certificates, preview them and email them. Anyone can verify them on the website."],
    ["certset", "award", "Certificate signature", "The signature, name and title printed on every certificate."],
  ] },
  { g: "Website content", d: "What visitors see on the website. Changes go live when you click Save and publish.", items: ["team", "vac", "logos", "products", "clients", "impact", "offices"].map(sch) },
  { g: "Settings", d: "Connections and company details. Set these up once.", items: [
    ["msgset", "gear", "WhatsApp, SMS & ads", "Connect WhatsApp Business, your SMS provider and Facebook / Instagram lead ads."],
    ["billset", "building", "Billing settings", "Company details, GSTIN, bank and UPI, price list, and the email account used to send documents."],
    ["paygw", "lock", "Payment gateway", "Razorpay keys for taking online payments on the website."],
    ["settings", "lock", "Change password", "Change the admin login password."],
  ] },
];
const FIND = {};
MENU.forEach((m) => m.items.forEach((it) => (FIND[it[0]] = { g: m.g, it })));

function count(k) {
  const nw = (n, cls) => (n ? ` <b class="nw"${cls || ""}>${n}</b>` : "");
  if (k === "crm") { const due = (CRM || []).filter(dueOf).length; return (CRM ? CRM.length : "") + (due ? ` <b class="nw" style="background:#f59e0b;color:#3a2600">${due} due</b>` : ""); }
  if (k === "crminbox") { const u = window.unreadAll ? unreadAll() : 0; return u ? `<b class="nw">${u} new</b>` : ""; }
  if (k === "msgset") return CMSG ? ((CMSG.wa.enabled ? "WA " : "") + (CMSG.sms.enabled ? "SMS " : "") + (CMSG.meta && CMSG.meta.enabled ? "Ads" : "")).trim() || "Off" : "";
  if (APPS[k]) { const n = AP[k] ? AP[k].filter((x) => x.status == "New").length : 0; return (AP[k] ? AP[k].length : "…") + nw(n ? n + " new" : 0); }
  if (SCH[k]) return DATA[k].length + (dirty(k) ? " •" : "");
  if (k === "quotes") return DOCS ? DOCS.filter((x) => x.type == "quotation").length : "";
  if (k === "invoices") { if (!DOCS) return ""; const inv = DOCS.filter((x) => x.type == "invoice"), un = inv.filter((x) => ["Unpaid", "Partially paid"].includes(x.status)).length; return inv.length + (un ? ` <b class="nw" style="background:#f59e0b;color:#3a2600">${un} unpaid</b>` : ""); }
  if (k === "payments") return PAYS ? PAYS.filter((x) => x.status == "Paid").length : "";
  return "";
}

window.side = function () {
  $("#side").innerHTML = MENU.map((m) =>
    (m.g ? `<div class="sg" title="${esc(m.d || "")}">${esc(m.g)}</div>` : "") +
    m.items.map(([k, ic, l, h]) => `<button type="button" data-k="${k}" class="${cur == k ? "on" : ""}" title="${esc(h || "")}">${si(ic)}<span class="lb">${esc(l)}</span><span class="ct">${count(k)}</span></button>`).join("")
  ).join("");
  $("#bar").classList.toggle("on", !!SCH[cur] && dirty(cur));
  crumb();
};

/* "Where am I" line above every page, with the menu button on phones. */
const lay = $(".lay"), pane = $("#pane"), wrap = document.createElement("div");
wrap.className = "mainc";
wrap.innerHTML = `<div class="crumb" id="crumb"></div>`;
lay.insertBefore(wrap, pane);
wrap.appendChild(pane);
function crumb() {
  const f = FIND[cur], el = $("#crumb");
  if (!el) return;
  const l = f ? f.it[2] : "", h = f ? f.it[3] : "";
  el.innerHTML = `<button type="button" class="mbtn" id="mbtn">${si("menu")} Menu</button>` +
    (cur == "home" ? `<span class="cb"><b>Dashboard</b></span>` : `<span class="cb"><a href="#" data-go="home">Dashboard</a>${f && f.g ? ` <i>›</i> ${esc(f.g)}` : ""} <i>›</i> <b>${esc(l)}</b></span>`) +
    (h && cur != "home" ? `<span class="ch">${esc(h)}</span>` : "");
  $("#mbtn").onclick = () => document.body.classList.toggle("mopen");
}
function go(k) { const b = $(`#side [data-k="${k}"]`); if (b) b.click(); }
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-go]");
  if (a) { e.preventDefault(); go(a.dataset.go); return; }
  if (e.target.closest("#side [data-k]")) document.body.classList.remove("mopen");
});

const _render = window.render;
window.render = function () {
  if (cur === "home") { renderHome(); side(); return; }
  _render();
};
if (typeof cur !== "undefined" && cur === "crm") cur = "home";

/* ---------- Dashboard ---------- */
const rs = (n) => "₹" + (Math.round(n || 0)).toLocaleString("en-IN");
function hello() { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; }
let MAILCFG = null;

async function renderHome() {
  const p = $("#pane");
  draw();
  const jobs = [
    loadDocs().catch(() => {}),
    PAYS ? null : api("payments").then((r) => (PAYS = r.items || [])).catch(() => {}),
    window.crmLoad ? crmLoad() : null,
    typeof loadBill === "function" ? loadBill().catch(() => {}) : null,
    MAILCFG ? null : api("mail").then((r) => (MAILCFG = r)).catch(() => {}),
  ];
  await Promise.all(jobs);
  if (cur === "home") { draw(); side(); }

  function draw() {
    const crm = CRM || [], docs = DOCS || [], pays = PAYS || [];
    const leads = crm.filter((c) => c.stage == "Lead").length, due = crm.filter(dueOf).length, unread = window.unreadAll ? unreadAll() : 0;
    const openQ = docs.filter((d) => d.type == "quotation" && ["Draft", "Sent"].includes(d.status));
    const unpaid = docs.filter((d) => d.type == "invoice" && ["Unpaid", "Partially paid"].includes(d.status));
    const ym = new Date().toISOString().slice(0, 7);
    const month = pays.filter((x) => x.status == "Paid" && x.mode != "test" && String(x.paidAt || x.created || "").slice(0, 7) == ym);
    const newApps = Object.keys(APPS).reduce((s, k) => s + (AP[k] ? AP[k].filter((x) => x.status == "New").length : 0), 0);
    const sum = (a) => a.reduce((s, d) => s + (Number(d.total) || 0), 0);
    const ready = !!(CRM && DOCS);
    const tile = (k, ic, n, l, sub, tone) => `<button type="button" class="dt ${tone || ""}" data-go="${k}"><span class="di">${si(ic)}</span><b>${ready || n ? n : "…"}</b><span>${l}</span>${sub ? `<small>${sub}</small>` : ""}</button>`;
    const b = BILL || {}, cm = CMSG || { wa: {}, sms: {}, meta: {} };
    const steps = [
      [!!(b.gstin || b.bankAcc || b.upi), "Add company, bank and UPI details", "billset"],
      [!!(MAILCFG && MAILCFG.enabled), "Connect your email to send quotations, invoices and certificates", "billset"],
      [!!cm.wa.enabled, "Connect WhatsApp Business", "msgset"],
      [!!(cm.meta && cm.meta.enabled), "Connect Facebook & Instagram lead ads", "msgset"],
      [!!(CERT_SETTINGS && CERT_SETTINGS.sigName), "Set the certificate signature", "certset"],
    ];
    const done = steps.filter((s) => s[0]).length;
    const recent = crm.slice(0, 6), rdocs = docs.slice().sort((a, b) => String(b.created).localeCompare(String(a.created))).slice(0, 6);
    p.innerHTML = `<div class="hh"><div><h2>${hello()}!</h2><p>${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · Here is what needs your attention.</p></div>
    <div class="qa"><button class="btn b3 sm" type="button" data-qa="quote">${si("plus")} New quotation</button><button class="btn b3 sm" type="button" data-qa="invoice">${si("plus")} New invoice</button><button class="btn b4 sm" type="button" data-qa="cert">${si("award")} New certificate</button><button class="btn b4 sm" type="button" data-qa="lead">${si("users")} Add lead</button></div></div>
    <div class="dts">
      ${tile("crm", "users", leads, "New leads", due ? `<em>${due} follow-up${due > 1 ? "s" : ""} due today</em>` : "Waiting for first contact", "bl")}
      ${tile("crminbox", "inbox", unread, "Unread messages", "WhatsApp and website", unread ? "or" : "")}
      ${tile("quotes", "clipboard", openQ.length, "Open quotations", openQ.length ? rs(sum(openQ)) + " in progress" : "Draft or sent", "pu")}
      ${tile("invoices", "card", unpaid.length, "Unpaid invoices", unpaid.length ? rs(sum(unpaid)) + " to collect" : "All paid", unpaid.length ? "or" : "gr")}
      ${tile("payments", "money", rs(month.reduce((s, x) => s + (x.amount || 0) / 100, 0)), "Received this month", month.length + " online payment" + (month.length == 1 ? "" : "s"), "gr")}
      ${tile("contact", "mail", newApps, "New applications", "Enquiries, interns and job applicants", "bl")}
    </div>
    <div class="hg">
      <section class="card2 hc"><div class="hct"><h3>Latest leads & customers</h3><a href="#" data-go="crm">Open all ${si("arrow")}</a></div>
        ${recent.length ? `<ul class="hl">${recent.map((c) => `<li><a href="#" data-crm="${esc(c.id)}"><b>${esc(c.name || c.phone)}</b><span>${esc([c.company, c.source].filter(Boolean).join(" · "))}</span></a><em class="stg">${esc(c.stage)}</em>${c.unread ? `<b class="nw">${c.unread} new</b>` : ""}</li>`).join("")}</ul>` : `<p class="hm">No leads yet. They appear here when someone enquires on the website, messages you on WhatsApp or fills your Facebook / Instagram lead form.</p>`}</section>
      <section class="card2 hc"><div class="hct"><h3>Latest quotations & invoices</h3><a href="#" data-go="quotes">Quotations ${si("arrow")}</a></div>
        ${rdocs.length ? `<ul class="hl">${rdocs.map((d) => `<li><a href="#" data-doc="${esc(d.id)}"><b>${esc(d.no)}</b><span>${esc(d.client.company || d.client.name || "")} · ${d.type == "invoice" ? "Invoice" : "Quotation"}</span></a><em class="stg">${esc(d.status)}</em><strong>${rs(d.total)}</strong></li>`).join("")}</ul>` : `<p class="hm">No documents yet. Click <b>New quotation</b> above to create your first one.</p>`}</section>
      <section class="card2 hc"><div class="hct"><h3>Setup checklist</h3><span class="hm">${done} of ${steps.length} done</span></div>
        <div class="pbar"><i style="width:${(done / steps.length) * 100}%"></i></div>
        <ul class="chk2">${steps.map(([ok, t, k]) => `<li class="${ok ? "ok" : ""}"><a href="#" data-go="${k}">${si(ok ? "check" : "arrow")}<span>${t}</span></a></li>`).join("")}<li><a href="#" data-go="settings">${si("lock")}<span>Change the default admin password before going live</span></a></li></ul></section>
    </div>
    <h3 class="hsec">Where to find things</h3>
    <div class="guide">${MENU.filter((m) => m.g).map((m) => `<section class="card2 gd"><h4>${esc(m.g)}</h4><p>${esc(m.d)}</p><ul>${m.items.map(([k, ic, l, h]) => `<li><a href="#" data-go="${k}">${si(ic)}<span><b>${esc(l)}</b><small>${esc(h || "")}</small></span></a></li>`).join("")}</ul></section>`).join("")}</div>`;
    p.querySelectorAll("[data-qa]").forEach((x) => (x.onclick = () => quick(x.dataset.qa)));
    p.querySelectorAll("[data-crm]").forEach((x) => (x.onclick = (e) => { e.preventDefault(); openContact(x.dataset.crm); }));
    p.querySelectorAll("[data-doc]").forEach((x) => (x.onclick = (e) => { e.preventDefault(); const d = DOCS.find((y) => y.id == x.dataset.doc); if (!d) return; cur = d.type == "invoice" ? "invoices" : "quotes"; DED = JSON.parse(JSON.stringify(d)); side(); renderDocEditor(); scrollTo(0, 0); }));
  }
}

async function quick(k) {
  if (k === "quote" || k === "invoice") { await loadBill().catch(() => {}); cur = k === "invoice" ? "invoices" : "quotes"; DED = blankDoc(k === "invoice" ? "invoice" : "quotation"); side(); renderDocEditor(); scrollTo(0, 0); return; }
  if (k === "cert") { go("certs"); setTimeout(() => { const a = $("#add"); if (a) a.click(); }, 50); return; }
  if (k === "lead") { go("crm"); setTimeout(() => contactDialog(), 50); }
}

/* ---------- Styles ---------- */
const css = document.createElement("style");
css.textContent = `
.lay{grid-template-columns:260px minmax(0,1fr)}
.mainc{min-width:0}
.side{gap:2px;padding:12px;max-height:calc(100vh - 100px);overflow-y:auto;overflow-x:hidden}
.side .sg{margin:12px 8px 4px;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);opacity:.8;cursor:help}
.side button{padding:9px 11px;font-size:14px}
.side button .lb{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.side button[data-k=home]{font-weight:800;color:var(--text);background:var(--soft)}
.side button[data-k=home].on{background:var(--blue);color:#fff}
.crumb{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:-4px 0 14px;font-size:13px;color:var(--muted)}
.crumb .cb a{color:var(--blue);font-weight:700;text-decoration:none}.crumb .cb i{font-style:normal;opacity:.6;margin:0 3px}.crumb .cb b{color:var(--text)}
.crumb .ch{flex-basis:100%;display:none}
.crumb .mbtn{display:none;align-items:center;gap:6px;padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--text);font:700 14px inherit;font-family:inherit;cursor:pointer}
.hh{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:20px}
.hh h2{font-size:30px;margin:0}.hh p{margin:4px 0 0;color:var(--muted)}
.qa{display:flex;gap:8px;flex-wrap:wrap}
.dts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:18px}
.dt{display:grid;grid-template-columns:auto 1fr;grid-template-areas:"i n" "i l" "i s";column-gap:14px;align-items:center;text-align:left;padding:18px;border-radius:18px;border:1px solid var(--line);background:var(--card);box-shadow:var(--sh);color:var(--text);font-family:inherit;cursor:pointer;transition:transform .15s,border-color .15s}
.dt:hover{transform:translateY(-2px);border-color:var(--blue)}
.dt .di{grid-area:i;display:grid;place-items:center;width:48px;height:48px;border-radius:14px;background:#2563eb1f;color:#2563eb}
.dt .di .si,.dt .di svg{width:24px;height:24px}
.dt b{grid-area:n;font-size:26px;line-height:1.1}.dt>span:not(.di){grid-area:l;font-weight:700;font-size:14px}.dt small{grid-area:s;color:var(--muted);font-size:12.5px;margin-top:2px}.dt small em{font-style:normal;color:#d97706;font-weight:700}
.dt.gr .di{background:#16a34a1f;color:#16a34a}.dt.or .di{background:#f59e0b24;color:#d97706}.dt.pu .di{background:#7c3aed1f;color:#7c3aed}
.hg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-items:start}
.hc{max-width:none;padding:18px}
.hct{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}.hct h3{margin:0;font-size:16px}
.hct a{display:inline-flex;align-items:center;gap:4px;color:var(--blue);font-weight:700;font-size:13px;text-decoration:none}.hct a .si svg{width:14px;height:14px}
.hm{color:var(--muted);font-size:13.5px;margin:0}
.hl{list-style:none;margin:0;padding:0;display:grid}
.hl li{display:flex;align-items:center;gap:8px;padding:9px 0;border-top:1px solid var(--line)}.hl li:first-child{border-top:0}
.hl li a{flex:1;min-width:0;display:grid;color:var(--text);text-decoration:none}.hl li a b{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hl li a span{font-size:12.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hl li a:hover b{color:var(--blue)}
.hl .stg{font-style:normal;font-size:11.5px;font-weight:700;padding:3px 8px;border-radius:99px;background:var(--soft);color:var(--muted);white-space:nowrap}
.hl strong{font-size:13.5px;white-space:nowrap}
.pbar{height:8px;border-radius:99px;background:var(--soft);overflow:hidden;margin-bottom:10px}.pbar i{display:block;height:100%;background:linear-gradient(90deg,#2563eb,#16a34a)}
.chk2{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.chk2 a{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;color:var(--text);text-decoration:none;font-size:13.5px}
.chk2 a:hover{background:var(--soft)}
.chk2 .si{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--soft);color:var(--muted);flex:none}.chk2 .si svg{width:14px;height:14px}
.chk2 li.ok a{color:var(--muted);text-decoration:line-through}.chk2 li.ok .si{background:#16a34a;color:#fff}
.hsec{margin:26px 0 12px;font-size:18px}
.guide{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.gd{max-width:none;padding:18px}.gd h4{margin:0 0 2px;font-size:15px}.gd>p{margin:0 0 8px;color:var(--muted);font-size:13px}
.gd ul{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.gd li a{display:flex;gap:10px;align-items:flex-start;padding:8px;border-radius:10px;color:var(--text);text-decoration:none}
.gd li a:hover{background:var(--soft)}
.gd li a .si{color:var(--blue);margin-top:2px;flex:none}
.gd li a span{display:grid}.gd li a b{font-size:13.5px}.gd li a small{color:var(--muted);font-size:12.5px;line-height:1.45}
@media(max-width:1150px){.dts,.hg{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:860px){
 .lay{grid-template-columns:1fr}
 .side{display:none;position:static;grid-template-columns:1fr;max-height:none}
 body.mopen .side{display:grid}
 .side .sg{grid-column:auto}
 .crumb .mbtn{display:inline-flex}
 .dts,.hg{grid-template-columns:1fr}
}`;
document.head.appendChild(css);
})();
