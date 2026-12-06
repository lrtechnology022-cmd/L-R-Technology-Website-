/* L R Technology – automatic chat assistant (button in the floating stack, above WhatsApp).
   Answers from the site content in js/data.js (kept up to date by the admin panel) and the FAQ on the page.
   Call-back requests go to /api/apply as a "contact" enquiry, so they appear in admin → Contact enquiries and the CRM. */
(function () {
  if (window.__lrChat) return;
  window.__lrChat = true;

  const WA = "https://wa.me/919439498790?text=" + encodeURIComponent("Hello L R Technology, I would like to know more about your services.");
  const TEL = "+919439498790", MAIL = "info@lrtechnology.in", HOURS = "Monday to Friday, 10:00 AM to 9:00 PM";
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;

  // Site content (globals from js/data.js; read each time so admin edits loaded later are used)
  const svc = () => (typeof S === "object" && S ? S : {});
  const prd = () => (typeof PR === "object" && PR ? PR : []);
  const vac = () => (typeof VAC === "object" && VAC ? VAC : []);
  const intern = () => (typeof INTERN === "object" && INTERN ? INTERN : []);
  const els = () => (typeof ELS === "object" && ELS ? ELS.filter((e) => !e.hidden) : []);

  /* ---------- Styles ---------- */
  const css = `
.fl .lrcb-btn{background:linear-gradient(135deg,#2f5fc4,#7c3aed 55%,#03a84e);position:relative;overflow:visible}
.fl .lrcb-btn svg{width:28px;height:28px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.lrcb-dot{position:absolute;top:2px;right:2px;width:13px;height:13px;border-radius:50%;background:#ff4d4f;border:2px solid #fff}
.lrcb-tip{position:absolute;right:66px;top:50%;transform:translateY(-50%);background:#fff;color:#0b1a3a;font-weight:600;font-size:13.5px;line-height:1.3;font-family:inherit;padding:9px 13px;border-radius:14px 14px 4px 14px;white-space:nowrap;box-shadow:0 10px 28px #0a1a3b40;animation:lrcbIn .35s ease}
.lrcb-tip[hidden]{display:none}
#lrcb{position:fixed;right:86px;bottom:calc(18px + env(safe-area-inset-bottom,0px));width:380px;max-width:calc(100vw - 104px);height:min(580px,calc(100dvh - 110px));display:flex;flex-direction:column;background:var(--card,#fff);color:var(--text,#0b1a3a);border:1px solid var(--line,#e3e9f4);border-radius:22px;box-shadow:0 30px 70px -20px #0a1a3b80;z-index:60;overflow:hidden;animation:lrcbIn .25s ease;font-size:14.5px}
#lrcb[hidden]{display:none}
@keyframes lrcbIn{from{opacity:0;transform:translateY(10px)}}
.lrcb-hd{display:flex;align-items:center;gap:11px;padding:14px 14px 14px 16px;background:linear-gradient(120deg,#0a1a3b,#2f5fc4 70%,#03a84e);color:#fff}
.lrcb-av{width:40px;height:40px;border-radius:50%;background:#fff;display:grid;place-items:center;font-weight:800;font-size:14px;line-height:1;color:#2f5fc4;flex:none;position:relative}
.lrcb-av::after{content:"";position:absolute;right:0;bottom:1px;width:10px;height:10px;border-radius:50%;background:#22c55e;border:2px solid #fff}
.lrcb-hd b{display:block;font-size:15.5px}.lrcb-hd small{opacity:.85;font-size:12.5px}
.lrcb-hd div{flex:1;min-width:0}
.lrcb-x{background:#ffffff26;border:0;color:#fff;width:34px;height:34px;border-radius:50%;cursor:pointer;font-size:20px;line-height:1;display:grid;place-items:center}
.lrcb-x:hover{background:#ffffff40}
.lrcb-log{flex:1;overflow-y:auto;padding:16px 14px 8px;display:flex;flex-direction:column;gap:9px;background:var(--alt,#f5f8ff);overscroll-behavior:contain}
.lrcb-m{max-width:86%;padding:10px 13px;border-radius:16px;line-height:1.45;word-wrap:break-word;animation:lrcbIn .2s ease}
.lrcb-m.b{align-self:flex-start;background:var(--card,#fff);border:1px solid var(--line,#e3e9f4);border-bottom-left-radius:5px}
.lrcb-m.u{align-self:flex-end;background:linear-gradient(135deg,#2f5fc4,#4f46e5);color:#fff;border-bottom-right-radius:5px}
.lrcb-m a{color:#2f5fc4;font-weight:700}
.lrcb-m ul{margin:6px 0 0;padding-left:18px}.lrcb-m li{margin:3px 0}
.lrcb-m small{color:var(--muted,#55627f)}
.lrcb-typing{align-self:flex-start;display:flex;gap:4px;padding:13px 15px;background:var(--card,#fff);border:1px solid var(--line,#e3e9f4);border-radius:16px;border-bottom-left-radius:5px}
.lrcb-typing i{width:7px;height:7px;border-radius:50%;background:#94a3b8;animation:lrcbDot 1s infinite}
.lrcb-typing i:nth-child(2){animation-delay:.15s}.lrcb-typing i:nth-child(3){animation-delay:.3s}
@keyframes lrcbDot{0%,60%,100%{opacity:.35;transform:none}30%{opacity:1;transform:translateY(-3px)}}
.lrcb-chips{display:flex;flex-wrap:wrap;gap:7px;padding:2px 0 4px}
.lrcb-chips button,.lrcb-chips a{border:1.5px solid #2f5fc4;background:var(--card,#fff);color:#2f5fc4;border-radius:99px;padding:7px 12px;font-weight:600;font-size:13px;line-height:1.2;font-family:inherit;cursor:pointer;text-decoration:none}
.lrcb-chips button:hover,.lrcb-chips a:hover{background:#2f5fc4;color:#fff}
.lrcb-chips .wa{border-color:#16a34a;color:#16a34a}.lrcb-chips .wa:hover{background:#16a34a;color:#fff}
.lrcb-f{display:flex;gap:8px;padding:10px 12px;border-top:1px solid var(--line,#e3e9f4);background:var(--card,#fff)}
.lrcb-f input{flex:1;min-width:0;border:1.5px solid var(--line,#e3e9f4);background:var(--bg,#fff);color:inherit;border-radius:99px;padding:10px 15px;font:inherit}
.lrcb-f input:focus{outline:none;border-color:#2f5fc4}
.lrcb-f button{width:42px;height:42px;flex:none;border:0;border-radius:50%;background:linear-gradient(135deg,#2f5fc4,#03a84e);color:#fff;cursor:pointer;display:grid;place-items:center}
.lrcb-f button svg{width:19px;height:19px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.lrcb-ft{font-size:11px;text-align:center;color:var(--muted,#55627f);padding:0 0 8px;background:var(--card,#fff)}
[data-theme=dark] .lrcb-m a{color:#7aa7ff}
[data-theme=dark] .lrcb-chips button,[data-theme=dark] .lrcb-chips a{border-color:#7aa7ff;color:#7aa7ff}
[data-theme=dark] .lrcb-chips button:hover,[data-theme=dark] .lrcb-chips a:hover{background:#2f5fc4;color:#fff;border-color:#2f5fc4}
[data-theme=dark] .lrcb-chips .wa{border-color:#3fe08f;color:#3fe08f}
@media (max-width:560px){
 #lrcb{right:8px;left:8px;width:auto;max-width:none;bottom:calc(8px + env(safe-area-inset-bottom,0px));height:calc(100dvh - 16px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));border-radius:18px}
 body.lrcb-open .fl{display:none}
 .lrcb-tip{font-size:12.5px}
}
@media (prefers-reduced-motion:reduce){#lrcb,.lrcb-m,.lrcb-tip{animation:none}.lrcb-typing i{animation:none}}
@media print{#lrcb,.lrcb-btn{display:none!important}}`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- Button (in the same floating stack as WhatsApp) ---------- */
  const fl = document.querySelector(".fl");
  if (!fl) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "lrcb-btn";
  btn.setAttribute("aria-label", "Chat with the L R Technology assistant");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "lrcb");
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="7" width="16" height="12" rx="4"/><path d="M12 7V4M9 12h.01M15 12h.01M9.5 15.5h5M2 12v3M22 12v3"/><circle cx="12" cy="3.5" r=".8"/></svg><span class="lrcb-dot" aria-hidden="true"></span><span class="lrcb-tip" hidden>👋 Hi! Need help? Chat with us</span>';
  const waBtn = fl.querySelector(".wa");
  fl.insertBefore(btn, waBtn || null);
  const tip = btn.querySelector(".lrcb-tip"), dot = btn.querySelector(".lrcb-dot");

  /* ---------- Panel ---------- */
  const box = document.createElement("div");
  box.id = "lrcb";
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "L R Technology chat assistant");
  box.innerHTML = `<div class="lrcb-hd"><span class="lrcb-av" aria-hidden="true">LR</span><div><b>L R Assistant</b><small>Online · replies instantly</small></div><button type="button" class="lrcb-x" aria-label="Close chat">×</button></div>
<div class="lrcb-log" aria-live="polite"></div>
<form class="lrcb-f" autocomplete="off"><input type="text" maxlength="500" placeholder="Type your question…" aria-label="Your message"><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-6 16-3-7z"/></svg></button></form>
<div class="lrcb-ft">Automatic assistant · for a person, choose “Talk to our team”</div>`;
  document.body.appendChild(box);
  const log = box.querySelector(".lrcb-log"), form = box.querySelector("form"), inp = form.querySelector("input");

  let started = false;
  const open = () => {
    box.hidden = false;
    document.body.classList.add("lrcb-open");
    btn.setAttribute("aria-expanded", "true");
    tip.hidden = true;
    dot.remove();
    sessionStorage.setItem("lrcb-seen", "1");
    if (!started) { started = true; welcome(); }
    setTimeout(() => inp.focus({ preventScroll: true }), 50);
  };
  const close = () => {
    box.hidden = true;
    document.body.classList.remove("lrcb-open");
    btn.setAttribute("aria-expanded", "false");
    btn.focus({ preventScroll: true });
  };
  btn.onclick = () => (box.hidden ? open() : close());
  box.querySelector(".lrcb-x").onclick = close;
  box.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  // Links that move to a page section close the panel on phones so the section is visible.
  box.addEventListener("click", (e) => {
    const a = e.target.closest("a[href^='#'],a[href^='/?']");
    if (a && matchMedia("(max-width:560px)").matches) close();
  });

  // Friendly greeting bubble once per visit
  if (!sessionStorage.getItem("lrcb-seen")) {
    setTimeout(() => { if (box.hidden) tip.hidden = false; }, 5000);
    setTimeout(() => { tip.hidden = true; }, 16000);
  } else dot.remove();

  /* ---------- Messages ---------- */
  const scroll = () => { log.scrollTop = log.scrollHeight; };
  const clearChips = () => log.querySelectorAll(".lrcb-chips").forEach((c) => c.remove());
  const addUser = (t) => { clearChips(); const d = document.createElement("div"); d.className = "lrcb-m u"; d.textContent = t; log.appendChild(d); scroll(); };
  let queue = Promise.resolve();
  // Bot reply with a short "typing" pause. chips: [label, action] where action is a function, or {href, cls}
  const say = (html, chips) => {
    queue = queue.then(() => new Promise((res) => {
      const ty = document.createElement("div");
      ty.className = "lrcb-typing";
      ty.innerHTML = "<i></i><i></i><i></i>";
      log.appendChild(ty); scroll();
      setTimeout(() => {
        ty.remove();
        const d = document.createElement("div");
        d.className = "lrcb-m b";
        d.innerHTML = html;
        log.appendChild(d);
        if (chips && chips.length) {
          const c = document.createElement("div");
          c.className = "lrcb-chips";
          chips.forEach(([label, act]) => {
            let el;
            if (typeof act === "function") {
              el = document.createElement("button");
              el.type = "button";
              el.onclick = () => { addUser(label); act(); };
            } else {
              el = document.createElement("a");
              el.href = act.href;
              if (/^https?:|^tel:|^mailto:/.test(act.href)) { el.target = "_blank"; el.rel = "noopener"; }
              if (act.cls) el.className = act.cls;
            }
            el.textContent = label;
            c.appendChild(el);
          });
          log.appendChild(c);
        }
        scroll(); res();
      }, RM ? 150 : Math.min(1100, 380 + html.length * 2));
    }));
    return queue;
  };

  /* ---------- Menus and answers ---------- */
  const human = ["Talk to our team", () => talk()];
  const menuChip = ["Main menu", () => menu()];
  const quoteChip = (service) => ["Get a free quote", () => lead(service)];

  function welcome() {
    const h = new Date().getHours();
    const g = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    say(`${g}! 👋 I'm the <b>L R Technology</b> assistant.`);
    menu("I can tell you about our services, prices, jobs and more. What would you like to know?");
  }
  function menu(text) {
    say(text || "What else can I help you with?", [
      ["Our services", () => services()],
      ["Prices and quote", () => lead()],
      ["Products", () => products()],
      ["Election services", () => election()],
      ["Jobs and internship", () => career()],
      ["Verify a certificate", () => verify()],
      ["Pay online", () => pay()],
      human,
    ]);
  }
  function services() {
    const cats = Object.keys(svc());
    if (!cats.length) return say(`Please see <a href="#services">our services</a>.`, [quoteChip(), menuChip]);
    say("We work in these areas. Choose one to see the services:", [...cats.map((c) => [c, () => category(c)]), menuChip]);
  }
  function category(c) {
    const list = (svc()[c] || [])[1] || [];
    say(`<b>${esc(c)}</b><ul>${list.map((s) => `<li><b>${esc(s[1])}</b>: ${esc(s[2])}</li>`).join("")}</ul>`,
      [quoteChip(c), ["Other services", () => services()], ["See on the page", { href: "#services" }], menuChip]);
  }
  function products() {
    const p = prd();
    say(p.length ? `Our products:<ul>${p.map((x) => `<li><b>${esc(x[1])}</b>: ${esc(x[2])}${x[3] ? ` <a href="${esc(x[3])}" target="_blank" rel="noopener">${esc(x[4] || "Visit")}</a>` : ""}</li>`).join("")}</ul>` : `Please see <a href="#products">our products</a>.`,
      [["Ask for a demo", () => lead("Products demo")], menuChip]);
  }
  function election() {
    const e = els();
    say(`We provide complete election management and operations support${e.length ? ":<ul>" + e.map((x) => `<li>${esc(x.title)}</li>`).join("") + "</ul>" : "."}`,
      [["Open election services", { href: "#election" }], ["Enquire now", () => lead("Election services")], menuChip]);
  }
  function career() {
    const v = vac(), open = intern().filter((d) => d.open !== false);
    say(`${v.length ? `<b>Current openings</b><ul>${v.map((j) => `<li>${esc(j.t)}${j.l ? ` · ${esc(j.l)}` : ""}${j.y ? ` · ${esc(j.y)}` : ""}</li>`).join("")}</ul>` : "We have no job openings right now, but you can still send your details."}
${open.length ? `<br><b>Internships open</b><ul>${open.map((d) => `<li>${esc(d.t)}</li>`).join("")}</ul>` : ""}`,
      [["See openings", { href: "#openings" }], ["Apply for internship", { href: "#apply" }], ["Verify a certificate", () => verify()], menuChip]);
  }
  let state = null; // current form step for multi-step questions
  function verify() {
    state = { step: "cert" };
    say(`Please type the <b>certificate number</b> printed on the certificate (for example LRT-INT-2026-0001).`, [["Cancel", () => { state = null; menu(); }]]);
  }
  function pay() {
    say(`You can pay L R Technology online securely through Razorpay (UPI, cards, net banking).`, [["Pay now", { href: "#pay" }], menuChip]);
  }
  function talk() {
    say(`Our team is available <b>${HOURS}</b>.<br>📞 <a href="tel:${TEL}">Call us</a><br>✉️ <a href="mailto:${MAIL}">${MAIL}</a><br>Or leave your number and we'll call you back.`,
      [["Chat on WhatsApp", { href: WA, cls: "wa" }], ["Request a call back", () => lead()], menuChip]);
  }

  /* ---------- Call-back / quote request (saved like the contact form) ---------- */
  function lead(service) {
    state = { step: "name", service: service || "", msg: "" };
    say(`${service ? `Happy to help with <b>${esc(service)}</b>. ` : "Prices depend on what you need and the volume, so our team will send you the best quote. "}May I have your <b>name</b>?`,
      [["Cancel", () => { state = null; menu(); }]]);
  }
  async function leadStep(t) {
    const s = state;
    if (s.step === "name") {
      if (t.length < 2) return say("Please type your full name.");
      s.name = t; s.step = "phone";
      return say(`Thanks, ${esc(t.split(" ")[0])}! What is your <b>mobile number</b>?`);
    }
    if (s.step === "phone") {
      const d = t.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
      if (!/^[6-9]\d{9}$/.test(d)) return say("Please enter a valid 10-digit mobile number.");
      s.phone = d;
      if (!s.service) {
        s.step = "service";
        return say("Which service are you interested in?", [...Object.keys(svc()).map((c) => [c, () => leadStep(c)]), ["Election services", () => leadStep("Election services")], ["Something else", () => leadStep("Other")]]);
      }
      s.step = "msg";
      return say("Anything you would like to tell us? (Type it, or tap Skip.)", [["Skip", () => leadStep("")]]);
    }
    if (s.step === "service") {
      s.service = t; s.step = "msg";
      return say("Anything you would like to tell us? (Type it, or tap Skip.)", [["Skip", () => leadStep("")]]);
    }
    if (s.step === "msg") {
      s.msg = t; state = null;
      await say("Sending your request…");
      try {
        const r = await fetch("/api/apply", { method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ type: "contact", data: { name: s.name, phone: s.phone, email: "", service: s.service, msg: "[Chat assistant] " + (s.msg || "Please call me back."), hp: "" } }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "Could not send");
        say(`✅ Thank you, ${esc(s.name.split(" ")[0])}! Our team will call you on <b>${esc(s.phone)}</b> soon (${HOURS}).`, [["Chat on WhatsApp now", { href: WA, cls: "wa" }], menuChip]);
      } catch (e) {
        say(`Sorry, I couldn't send that (${esc(e.message)}). Please message us on WhatsApp or call us.`, [["Chat on WhatsApp", { href: WA, cls: "wa" }], ["Call us", { href: "tel:" + TEL }], menuChip]);
      }
    }
  }

  /* ---------- Understanding typed questions ---------- */
  const STOP = new Set("the and for you your are can how what which who does with have has want need about from this that please tell give more any our get some i me my is it to of in on a an do we us".split(" "));
  const words = (t) => t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
  const stem = (w) => w.replace(/(ing|es|s)$/, "");
  function best(q, items) { // items: [{t, d, ...}] → best matches by shared words (title counts double)
    const qw = words(q).map(stem);
    if (!qw.length) return [];
    return items.map((it) => {
      const tw = new Set(words(it.t).map(stem)), dw = new Set(words(it.d || "").map(stem));
      let sc = 0;
      qw.forEach((w) => { if (tw.has(w)) sc += 2; else if (dw.has(w)) sc += 1; });
      return { ...it, sc };
    }).filter((x) => x.sc >= 2).sort((a, b) => b.sc - a.sc);
  }
  const allServices = () => Object.entries(svc()).flatMap(([c, v]) => (v[1] || []).map((s) => ({ t: s[1], d: s[2] + " " + c, c })));
  const pageFaq = () => [...document.querySelectorAll("details")].map((d) => ({ t: d.querySelector("summary")?.textContent || "", d: d.querySelector("p")?.textContent || "" })).filter((x) => x.t && x.d);

  function answer(q) {
    const t = q.toLowerCase();
    if (state?.step === "cert") {
      const no = q.trim().toUpperCase().replace(/\s+/g, "");
      if (no.length < 4) return say("Please type the full certificate number.");
      state = null;
      return say(`Checking certificate <b>${esc(no)}</b>…`, [["Open the result", { href: "/?cert=" + encodeURIComponent(no) + "#verify" }], menuChip])
        .then(() => { location.href = "/?cert=" + encodeURIComponent(no) + "#verify"; });
    }
    if (state) return leadStep(q.trim());

    if (/^(hi+|hello+|hey+|hii+|namaste|namaskar|good (morning|afternoon|evening))\b/.test(t)) return menu("Hello! 😊 How can I help you today?");
    if (/\b(thank|thanks|thx|thankyou|dhanyavad|dhanyabad)\b/.test(t)) return say("You're welcome! 😊 Anything else?", [menuChip, human]);
    if (/\b(bye|goodbye|see you)\b/.test(t)) return say("Thank you for visiting L R Technology. Have a great day! 👋", [menuChip]);
    if (/\b(price|pricing|cost|rate|rates|charge|charges|quote|quotation|budget|how much|package|plans?|tariff)\b/.test(t)) {
      const m = best(q, allServices())[0];
      return lead(m ? m.t : "");
    }
    if (/\b(call ?back|callback|call me|contact me)\b/.test(t)) return lead();
    if (/\b(human|person|agent|executive|staff|someone|talk|speak|contact|phone|mobile|number|email|mail|address|office|location|where)\b/.test(t) && !/\b(api|bulk|business|campaign)\b/.test(t)) return talk();
    if (/\b(time|timing|timings|hours|open|working days)\b/.test(t)) return say(`We are available <b>${HOURS}</b>.`, [human, menuChip]);
    if (/\b(verify|verification|certificate|cert)\b/.test(t)) return verify();
    if (/\bintern/.test(t) || /\b(job|jobs|career|vacanc|opening|openings|hiring|recruit|salary|apply)\b/.test(t)) return career();
    if (/\b(election|campaign|voter|survey|booth|candidate|poll)\b/.test(t) && !/\bsms\b/.test(t)) return election();
    if (/\b(pay|payment|invoice|razorpay|upi|bill)\b/.test(t)) return pay();
    if (/\b(products?|hrms|payroll|truehr)\b/.test(t)) return products();
    if (/^(services?|what (do|can) you (do|offer)|offer(ings)?)\??$/.test(t.trim()) || /\b(all services|your services)\b/.test(t)) return services();

    const cat = Object.keys(svc()).find((c) => t.includes(c.toLowerCase()));
    if (cat) return category(cat);
    const faq = best(q, pageFaq())[0];
    const ms = best(q, allServices()).slice(0, 3);
    if (faq && (!ms.length || faq.sc >= ms[0].sc)) return say(`<b>${esc(faq.t)}</b><br>${esc(faq.d)}`, [human, menuChip]);
    if (ms.length) {
      return say(`Yes, we can help with that:<ul>${ms.map((m) => `<li><b>${esc(m.t)}</b>: ${esc(m.d.replace(" " + m.c, ""))}</li>`).join("")}</ul>`,
        [quoteChip(ms[0].t), ["See all services", () => services()], human]);
    }
    say("Sorry, I didn't quite get that. 🤔 You can choose an option below, or our team can answer you directly.",
      [["Our services", () => services()], ["Request a call back", () => lead()], ["Chat on WhatsApp", { href: WA, cls: "wa" }], menuChip]);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = inp.value.trim();
    if (!q) return;
    inp.value = "";
    addUser(q);
    answer(q);
  });
})();
