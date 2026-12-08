/* L R Technology – page behaviour. Content lives in js/data.js. */
const P={card:"M3 6h18v12H3zM3 10h18M7 15h4",msg:"M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z",sms:"M4 5h16v11H9l-5 4z",mail:"M3 6h18v12H3zM3 7l9 7 9-7",phone:"M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",headset:"M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3z",bell:"M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",globe:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",search:"M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5",share:"M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4",target:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",code:"M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14",web:"M3 4h18v16H3zM3 9h18",cart:"M3 4h2l2 11h11l2-8H6M9 20h.01M17 20h.01",app:"M7 2h10v20H7zM11 18h2",cpu:"M6 6h12v12H6zM9 9h6v6H9zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4",cap:"M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5",mega:"M3 11v3l12 5V6zM15 8a4 4 0 0 1 0 8M6 14l1 6h3",video:"M3 6h12v12H3zM15 10l6-3v10l-6-3",check:"M5 12l5 5 9-10",tool:"M14 7a4 4 0 0 0 5 5l-9 9a2 2 0 0 1-3-3l9-9a4 4 0 0 1-2-2z",shield:"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",zap:"M13 2L4 14h7l-1 8 9-12h-7z",users:"M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 7M22 21a6 6 0 0 0-4-5.6",layers:"M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",clock:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",chart:"M4 20V4M4 20h16M8 16v-5M13 16V8M18 16v-9",arrow:"M5 12h14M13 6l6 6-6 6",back:"M19 12H5M11 6l-6 6 6 6",up:"M12 19V5M6 11l6-6 6 6",lock:"M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",server:"M3 4h18v6H3zM3 14h18v6H3zM7 7h.01M7 17h.01",tick:"M12 2l2.4 2 3.1-.2 1 3 2.7 1.6-.9 3 .9 3-2.7 1.6-1 3-3.1-.2L12 22l-2.4-2-3.1.2-1-3L2.8 15.6l.9-3-.9-3 2.7-1.6 1-3 3.1.2zM8.5 12l2.5 2.5 4.5-5",user:"M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",clipboard:"M9 3h6v4H9zM7 5H5v16h14V5h-2M9 12h6M9 16h4",building:"M5 21V4h9v17M14 9h5v12M8 8h2M8 12h2M8 16h2M3 21h18",pin:"M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",calendar:"M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",dash:"M3 3h8v10H3zM13 3h8v6h-8zM13 11h8v10h-8zM3 15h8v6H3z",db:"M4 6c0-2 16-2 16 0s-16 2-16 0v12c0 2 16 2 16 0V6M4 12c0 2 16 2 16 0",camera:"M3 8h4l2-3h6l2 3h4v12H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",truck:"M2 6h12v10H2zM14 10h4l3 3v3h-7M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",file:"M6 3h8l4 4v14H6zM9 14l2 2 4-4",brief:"M3 8h18v12H3zM9 8V5h6v3M3 13h18",palette:"M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.3-.5-1.4.3-2.7 1.8-2.7H18a3 3 0 0 0 3-3c0-5-4-10-9-10zM7.5 11h.01M10 7.5h.01M15 8h.01",trend:"M3 17l6-6 4 4 8-8M15 7h6v6",hand:"M3 12l4-4 5 2 5-2 4 4-8 8zM12 10l-3 4",award:"M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.5 14L7 21l5-3 5 3-1.5-7",book:"M4 4h7a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H4zM20 4h-6M20 4v13h-6",laptop:"M5 5h14v10H5zM2 19h20",calendarcheck:"M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4",workflow:"M3 3h7v7H3zM14 14h7v7h-7zM6.5 10v4a3 3 0 0 0 3 3H14",sun:"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",moon:"M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"};
const I=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const $=s=>document.querySelector(s);
const esc=t=>String(t??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const RM=matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- Theme toggle ---------- */
const root=document.documentElement,tt=$("#tt");
function paintTheme(){const d=root.dataset.theme=="dark";tt.innerHTML=I(d?"sun":"moon");tt.setAttribute("aria-label",d?"Switch to light theme":"Switch to dark theme")}
tt.onclick=()=>{root.dataset.theme=root.dataset.theme=="dark"?"light":"dark";localStorage.setItem("lrt-theme",root.dataset.theme);paintTheme()};
paintTheme();

/* ---------- Hero stats (counted from the content, not invented) ---------- */
const nSvc=Object.values(S).reduce((a,c)=>a+c[1].length,0);
$("#stats").innerHTML=[[nSvc+"+","Services across "+Object.keys(S).length+" categories"],[PR.length,"Products and initiatives"],[ELS.filter(e=>!e.hidden).length,"Election service lines"],["24/7","Support for your campaigns"]].map(s=>`<div class="stat"><b data-n="${s[0]}">${s[0]}</b><span>${s[1]}</span></div>`).join("");

/* ---------- Services tabs ---------- */
const tabs=$("#tabs"),sg=$("#sg");
function showTab(k){tabs.innerHTML=Object.keys(S).map(t=>`<button class="tab" role="tab" aria-selected="${t==k}" data-t="${t}">${I(S[t][0])}${t}</button>`).join("");
sg.innerHTML=S[k][1].map(c=>`<div class="card"><div class="ic">${I(c[0])}</div><h3>${c[1]}</h3><p>${c[2]}</p><a href="#contact" data-svc="${c[1]}">Get a quote ${I("arrow")}</a></div>`).join("")}
tabs.addEventListener("click",e=>{const b=e.target.closest(".tab");if(b)showTab(b.dataset.t)});
showTab(Object.keys(S)[0]);

/* ---------- About ---------- */
$("#steps").innerHTML=[["Objective","We start with your business goal, audience and budget."],["Strategy","We pick the right channels and plan the rollout."],["Technology","We build, integrate and launch with clean, secure code."],["Analytics","We track delivery and results, then improve them."]].map((s,i)=>`<div class="step rv"><span class="n">0${i+1}</span><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join("");
$("#why").innerHTML=[["layers","One platform","Messaging, calls, web, apps and marketing from a single partner."],["shield","Secure and scalable","Built to handle growth without losing speed or safety."],["users","Dedicated account manager","One person who knows your account and answers quickly."],["zap","Instant activation","Start sending soon after sign-up, with no hidden setup cost."],["headset","24/7 support","Help when your campaigns and systems need it."],["chart","Clear reports","Delivery reports and analytics you can act on."]].map(c=>`<div class="card rv"><div class="ic">${I(c[0])}</div><h3>${c[1]}</h3><p>${c[2]}</p></div>`).join("");

/* ---------- Products ---------- */
$("#prd").innerHTML=PR.map(p=>`<div class="card rv"><div class="ic">${I(P[p[0]]?p[0]:"layers")}</div><h3>${esc(p[1])}</h3><p>${esc(p[2])}</p>${p[3]?`<a href="${esc(p[3])}" target="_blank" rel="noopener">${esc(p[4]||p[3])} ${I("arrow")}</a>`:`<a href="#contact" data-svc="Software Development">Request a demo ${I("arrow")}</a>`}</div>`).join("");

/* ---------- Training (career page) ---------- */
$("#cg").innerHTML=[["mega","Digital Marketing Course","SEO, social media and ads, taught with live projects."],["code","Web Development Courses","Build and launch real websites from the ground up."],["user","Internship Program","Work on client projects alongside our team."],["cap","Industrial Training","Hands-on training for college students and fresh graduates."]].map(c=>`<div class="card"><div class="ic">${I(c[0])}</div><h3>${c[1]}</h3><p>${c[2]}</p><a href="#contact" data-svc="">Enquire ${I("arrow")}</a></div>`).join("");

/* ---------- FAQ helpers ---------- */
const faq=(id,a)=>$(id).innerHTML=a.map(f=>`<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join("");
faq("#fq",[["Do SMS credits expire?","No. Credits stay in your account for as long as you need them."],["Is there a cap on how many SMS I can send?","No. Send as many or as few as you need."],["Will I be alerted when my balance is low?","Yes, we send an alert so campaigns never stop unexpectedly."],["Can I save message drafts?","Yes. Save content in the panel and reuse it any time."],["Can I send SMS in regional languages?","Yes. Unicode support lets you message people in their own language."],["How do I get the WhatsApp Business API?","Contact us with your business details. We handle registration, setup and integration."],["Do you offer website maintenance?","Yes. Our annual maintenance plan covers updates, backups, security and support."]]);

/* ---------- Team ---------- */
const ini=n=>n.split(" ").map(w=>w[0]).slice(0,2).join("").toUpperCase();
{const pic=m=>m.ph?`<img src="${esc(m.ph)}" alt="${esc(m.n)}" loading="lazy" onload="if(this.naturalHeight>this.naturalWidth*1.15)this.classList.add(&quot;tall&quot;)" onerror="this.outerHTML='<div class=&quot;av&quot; aria-hidden=&quot;true&quot;>${esc(ini(m.n))}</div>'">`:`<div class="av" aria-hidden="true">${esc(ini(m.n))}</div>`;
 const LEAD=/director|founder|ceo|chair|managing|proprietor/i,leads=TEAM.filter(m=>LEAD.test(m.r||"")),rest=TEAM.filter(m=>!LEAD.test(m.r||""));
 const card=(m,L)=>`<article class="tm rv tmL"><div class="ph">${pic(m)}<span class="tmlb">${L?`${I("award")} Leadership`:`${I("users")} Team`}</span></div><div class="tb"><h3>${esc(m.n)}</h3><b>${esc(m.r)}</b>${m.b?`<p>${esc(m.b)}</p>`:""}<div class="sl">${m.li?`<a href="${esc(m.li)}" target="_blank" rel="noopener" aria-label="LinkedIn profile of ${esc(m.n)}">${I("share")}</a>`:""}${m.em?`<a href="mailto:${esc(m.em)}" aria-label="Email ${esc(m.n)}">${I("mail")}</a>`:""}</div></div></article>`;
 $("#tmg").innerHTML=`<div class="tmg2">${leads.map(m=>card(m,1)).join("")}${rest.map(m=>card(m)).join("")}</div>`}

/* ---------- Client logos marquee ---------- */
(function(){let L=CLIENT_LOGOS.length?CLIENT_LOGOS:Array.from({length:8},()=>({n:"Your client"}));const B=L;while(L.length<8)L=L.concat(B);
const it=L.map(c=>`<div class="mi${c.logo?" lgc":""}" title="${esc(c.n)}">${c.logo?`<img src="${esc(c.logo)}" alt="${esc(c.n)}" onerror="this.nextElementSibling.hidden=false;this.remove()"><span hidden>${esc(c.n)}</span>`:`${I("building")}<span>${esc(c.n)}</span>`}</div>`).join("");
$("#mqt").innerHTML=it+it;
/* Many uploaded logos have wide empty margins, which makes the logo look tiny. Crop them away (once per image). */
const cache={};
function trim(src){return cache[src]||(cache[src]=new Promise(res=>{const im=new Image();im.onload=()=>{try{
 const sc=Math.min(1,600/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*sc)),h=Math.max(1,Math.round(im.naturalHeight*sc)),cv=document.createElement("canvas");cv.width=w;cv.height=h;
 const x=cv.getContext("2d");x.drawImage(im,0,0,w,h);const px=x.getImageData(0,0,w,h).data,bg=[px[0],px[1],px[2],px[3]];
 let a=w,b=h,c=-1,d=-1;for(let y=0;y<h;y++)for(let X=0;X<w;X++){const k=(y*w+X)*4,al=px[k+3];
  const diff=bg[3]<20?al:(al<20?0:Math.abs(px[k]-bg[0])+Math.abs(px[k+1]-bg[1])+Math.abs(px[k+2]-bg[2]));
  if(diff>48){if(X<a)a=X;if(X>c)c=X;if(y<b)b=y;if(y>d)d=y}}
 if(c<0||(c-a+1)*(d-b+1)>w*h*.85)return res(src);
 const p=Math.round(Math.max(c-a,d-b)*.04),sx=Math.max(0,a-p),sy=Math.max(0,b-p),sw=Math.min(w,c+p+1)-sx,sh=Math.min(h,d+p+1)-sy,o=document.createElement("canvas");
 const s2=Math.min(3,1/sc);o.width=Math.round(sw*s2);o.height=Math.round(sh*s2);const ox=o.getContext("2d");
 if(bg[3]>=20){ox.fillStyle="#fff";ox.fillRect(0,0,o.width,o.height)}
 ox.drawImage(im,sx/sc,sy/sc,sw/sc,sh/sc,0,0,o.width,o.height);res(o.toDataURL("image/png"))}catch(e){res(src)}};im.onerror=()=>res(src);im.src=src}))}
document.querySelectorAll("#mqt .lgc img").forEach(img=>{const s=img.getAttribute("src");if(s&&s.startsWith("/"))trim(s).then(u=>{if(u!=s)img.src=u})})})();

/* ---------- Icons from data-i attributes ---------- */
document.querySelectorAll("[data-i]").forEach(el=>{const v=el.dataset.i;if(v.includes(":"))el.innerHTML=v.split("|").map(x=>{const[a,b]=x.split(":");return `<span>${I(a)}${b}</span>`}).join("");else el.innerHTML=I(v)});

/* ---------- Live delivery feed (sample) ---------- */
const F=[["sms","OTP 482916","Delivered","to +91 98•••• 4210"],["msg","Order shipped alert","Read","WhatsApp Business API"],["phone","Payment reminder call","Answered","Voice broadcast"],["bell","Missed call enquiry","Lead captured","Sent to CRM"],["sms","Appointment reminder","Delivered","Transactional SMS"],["headset","Support IVR menu","Routed","Toll-free line"]];
let fi=0;const fd=$("#feed");
function add(){const f=F[fi++%F.length];fd.insertAdjacentHTML("beforeend",`<div class="row">${I(f[0])}<div>${f[1]}<small>${f[3]}</small></div><u>${f[2]}</u></div>`);if(fd.children.length>5)fd.firstElementChild.remove()}
for(let k=0;k<5;k++)add();
if(!RM)setInterval(()=>{if(!document.hidden)add()},2400);

/* ---------- Election operations dashboard (sample, animated like the home console) ---------- */
(function(){const box=$("#eops");if(!box)return;
 const EF=[["users","Field team A checked in","Done","Ward 12 · 24 staff"],["truck","Polling material dispatched","In transit","Zone 3 · Vehicle 07"],["calendarcheck","Rally venue set up","Ready","Event · Stage and sound"],["clipboard","Daily field report submitted","Received","Field team B"],["headset","Helpdesk call resolved","Closed","Office team"],["pin","Booth survey completed","Updated","Block 5 · 18 booths"],["mega","Door-to-door campaign started","Active","Ward 7 · 40 volunteers"],["chart","Coverage report synced","Synced","Operations dashboard"]];
 const fd=box.querySelector(".efeed"),ks=box.querySelectorAll(".mkk b"),rows=box.querySelectorAll(".mkr"),bars=box.querySelectorAll(".mkc i");
 let n=0,staff=1248,rep=86,ev=14;
 const r=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 function push(){const f=EF[n++%EF.length];fd.insertAdjacentHTML("beforeend",`<div class="row">${I(f[0])}<div>${f[1]}<small>${f[3]}</small></div><u>${f[2]}</u></div>`);while(fd.children.length>3)fd.firstElementChild.remove()}
 function tick(){
  staff=Math.round(cl(staff+r(-6,14),1180,1390));rep=Math.round(cl(rep+r(-1,2),78,99));if(Math.random()<.25)ev=Math.round(cl(ev+r(-1,2),10,22));
  ks[0].textContent=staff.toLocaleString("en-IN");ks[1].textContent=rep+"%";ks[2].textContent=ev;
  rows.forEach(x=>{const e=x.querySelector("em"),b=x.querySelector("b"),v=Math.round(cl(parseFloat(e.style.getPropertyValue("--w"))+r(-8,8),30,96));e.style.setProperty("--w",v+"%");b.textContent=v+"%"});
  bars.forEach((x,i)=>{if(i<bars.length-1)x.style.height=bars[i+1].style.height;else x.style.height=Math.round(r(35,95))+"%"});
  push()}
 for(let k=0;k<3;k++)push();
 if(!RM)setInterval(()=>{if(!document.hidden&&box.offsetParent)tick()},2400)})();

/* ---------- Header, menu, back to top ---------- */
const nv=$("#nv"),mb=$("#mb"),hdr=$("#hdr"),tb=$("#top-btn");
/* Sliding highlight that follows the mouse across the main menu links */
{const g=document.querySelector("#nv .nvl");if(g){const hl=document.createElement("span");hl.className="nvh";hl.setAttribute("aria-hidden","true");g.prepend(hl);let over=false;
 const place=a=>{if(!a||innerWidth<=960){hl.style.opacity=0;return}hl.style.width=a.offsetWidth+"px";hl.style.transform="translateX("+a.offsetLeft+"px)";hl.style.opacity=1};
 const rest=()=>place(g.querySelector("a.act"));
 g.addEventListener("mouseover",e=>{const a=e.target.closest("a");if(a){over=true;place(a)}});
 g.addEventListener("mouseleave",()=>{over=false;rest()});
 g.addEventListener("focusin",e=>{const a=e.target.closest("a");if(a)place(a)});g.addEventListener("focusout",()=>{if(!over)rest()});
 new MutationObserver(()=>{if(!over)rest()}).observe(g,{subtree:true,attributes:true,attributeFilter:["class"]});
 addEventListener("resize",()=>{if(!over)rest()});document.fonts&&document.fonts.ready.then(rest)}}
mb.onclick=()=>{const o=nv.classList.toggle("o");mb.setAttribute("aria-expanded",o)};
nv.addEventListener("click",e=>{if(e.target.closest("a")){nv.classList.remove("o");mb.setAttribute("aria-expanded",false)}});
tb.onclick=()=>scrollTo({top:0,behavior:RM?"auto":"smooth"});
function onScroll(){const y=scrollY;hdr.classList.toggle("sc",y>10);tb.classList.toggle("on",y>700);spy()}
addEventListener("scroll",onScroll,{passive:true});
$("#yr").textContent=new Date().getFullYear();

/* ---------- Main contact form ---------- */
const svc=["Bulk Text SMS/API","Email Marketing","Bulk Voice Calls","Bulk WhatsApp Marketing/API","WhatsApp Blue Tick","Social Media Marketing","Election Marketing","2D Video Animation","Website Development","Sports App Development","Mobile App Development","Software Development","SEO","IVR Number","Missed Call Number","Toll Free Number","Election Management","Partner program","Other"];
$("#s").innerHTML=svc.map(s=>`<option>${s}</option>`).join("");
document.addEventListener("click",e=>{const a=e.target.closest("[data-svc]");if(!a)return;const t=a.dataset.svc,s=$("#s");if(t){const o=[...s.options].find(o=>o.text==t);s.value=o?t:"Other"}});
function body(){return`Name: ${$("#n").value}\nPhone: ${$("#p").value}\nEmail: ${$("#e").value}\nService: ${$("#s").value}\nMessage: ${$("#m").value}`}
function ok(){let g=true;const m=$("#ok");m.style.display="none";[["#n","Please enter your name."],["#p","Please enter a phone number we can call."]].forEach(([s,t])=>{const el=$(s),bad=el.value.trim().length<(s=="#p"?7:2);el.nextElementSibling.textContent=bad?t:"";if(bad)g=false});
const e=$("#e");const be=e.value&&!/^\S+@\S+\.\S+$/.test(e.value);e.nextElementSibling.textContent=be?"Enter a valid email address.":"";if(be)g=false;
if(g&&!$("#c").checked){g=false;m.style.display="block";m.style.color="#ef4444";m.style.background="#ef44441a";m.textContent="Please tick the consent box to continue."}return g}
$("#fm").addEventListener("submit",async e=>{e.preventDefault();if(!ok())return;const f=$("#fm"),m=$("#ok"),btn=f.querySelector("[type=submit]"),label=btn.innerHTML;
 btn.disabled=true;btn.textContent="Sending…";
 try{const r=await fetch("/api/apply",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({type:"contact",data:{name:$("#n").value.trim(),phone:$("#p").value.trim(),email:$("#e").value.trim(),service:$("#s").value,msg:$("#m").value.trim(),hp:(f.querySelector("[name=hp]")||{}).value||""}})});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Could not send your message.");
  const first=$("#n").value.trim().split(" ")[0];
  f.innerHTML=`<div class="thx f"><span class="thx-i">${I("check")}</span><h3>Thank you${first?", "+esc(first):""}!</h3><p>We have received your enquiry${$("#s").value?` about <b>${esc($("#s").value)}</b>`:""}. Our team will contact you shortly, usually within one working day.</p><p class="thx-s">For anything urgent, call <a href="tel:+919439498790">+91 94394 98790</a> or <a href="https://wa.me/919439498790" target="_blank" rel="noopener">message us on WhatsApp</a>.</p></div>`;
  f.scrollIntoView({block:"center",behavior:"smooth"})}
 catch(err){m.style.display="block";m.style.color="#ef4444";m.style.background="#ef44441a";m.innerHTML=esc(err.message)+' Please try again, or <a href="https://wa.me/919439498790" target="_blank" rel="noopener" style="text-decoration:underline">send it on WhatsApp</a>.';btn.disabled=false;btn.innerHTML=label}});
$("#wa").onclick=()=>{if(ok())window.open("https://wa.me/919439498790?text="+encodeURIComponent("Hello L R Technology,\n"+body()),"_blank")};

/* ---------- Generic form builder (career, partner, election) ---------- */
const stp=(id,a)=>$(id).innerHTML=a.map((s,i)=>`<div class="step"><span class="n">${String(i+1).padStart(2,"0")}</span><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join("");
const ul=(id,a)=>$(id).innerHTML=a.map(x=>`<li>${x}</li>`).join("");
const fld=([n,l,t,r,full])=>`<label class="${full?"f":""}">${l}${Array.isArray(t)?`<select name="${n}" data-l="${l}">${t.map(o=>`<option>${o}</option>`).join("")}</select>`:t=="area"?`<textarea name="${n}" data-l="${l}" rows="3"${r?" required":""}></textarea>`:`<input name="${n}" data-l="${l}" type="${t}"${r?" required":""}>`}</label>`;
const cons=t=>`<label class="f chk"><input type="checkbox" name="consent" data-l="Consent" required>${t}</label>`;
function wire(id,subj){const f=$(id);f.addEventListener("submit",e=>{e.preventDefault();const m=f.querySelector(".ok"),ids=[...f.querySelectorAll("[name]")],bad=ids.find(x=>x.required&&!(x.type=="checkbox"?x.checked:x.value.trim()));m.style.display="block";
if(bad){m.style.color="#ef4444";m.style.background="#ef44441a";m.textContent="Please complete: "+bad.dataset.l+".";bad.focus();return}
m.style.color="";m.style.background="";m.textContent="Your email app should open with the details. Nothing is stored on this page.";location.href=`mailto:info@lrtechnology.in?subject=${encodeURIComponent(subj(f))}&body=${encodeURIComponent(ids.filter(x=>x.type!="checkbox").map(x=>x.dataset.l+": "+x.value).join("\n"))}`})}
const submitRow=t=>`<div class="f cta"><button class="btn b3" type="submit">${t}</button></div><div class="ok"></div>`;
const HP='<input name="hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">';
/* Applications (internship, job) are saved to the website and appear in the admin panel. */
function wireApply(id,type){const f=$(id);f.style.position="relative";f.addEventListener("submit",async e=>{e.preventDefault();const m=f.querySelector(".ok"),ids=[...f.querySelectorAll("[name]")],bad=ids.find(x=>x.required&&!(x.type=="checkbox"?x.checked:x.value.trim()));m.style.display="block";
const fail=t=>{m.style.color="#ef4444";m.style.background="#ef44441a";m.innerHTML=t};
if(bad){fail("Please complete: "+esc(bad.dataset.l)+".");bad.focus();return}
const em=f.querySelector("[name=email]");if(em&&em.value.trim()&&!/^\S+@\S+\.\S+$/.test(em.value.trim())){fail("Please enter a valid email address.");em.focus();return}
const data={};ids.forEach(x=>{if(x.type!="checkbox")data[x.name]=x.value.trim()});
const btn=f.querySelector("[type=submit]"),label=btn.textContent;btn.disabled=true;btn.textContent="Submitting…";
try{const r=await fetch("/api/apply",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({type,data})});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"We could not submit your application.");
f.reset();m.style.color="";m.style.background="";m.textContent="Thank you! Your application has been received. Our team will review it and contact you soon."}
catch(err){fail(esc(err.message)+' You can also email it to <a href="mailto:info@lrtechnology.in" style="text-decoration:underline">info@lrtechnology.in</a>.')}
finally{btn.disabled=false;btn.textContent=label}})}

/* ---------- Internship ---------- */
$("#ifacts").innerHTML=[["clock","Duration","4–12 weeks, depending on the program"],["globe","Work mode","On-site, remote or hybrid"],["cap","Eligibility","Students, freshers and aspiring professionals"],["award","Certificate","On completion and evaluation"]].map(f=>`<div class="card"><div class="ic">${I(f[0])}</div><h3>${f[1]}</h3><p>${f[2]}</p></div>`).join("");
$("#ig").innerHTML=INTERN.map(x=>`<div class="card"><div class="ic">${I(x.icon)}</div><h3>${x.t} Intern</h3><p><b>Learn:</b> ${x.l}.</p><p style="margin-top:8px"><b>Projects:</b> ${x.p}.</p>${x.open?`<a href="#iform" data-dom="${x.t}">Apply ${I("arrow")}</a>`:`<p style="margin-top:14px;font-weight:700">Currently closed</p>`}</div>`).join("");
ul("#igain",["Practical, project-based experience","Industry exposure","Mentor guidance where available","Professional communication and teamwork","Portfolio-ready work","Understanding of workplace processes"]);
ul("#iexp",["Attend orientation and follow the schedule","Complete modules and assignments on time","Join review sessions","Keep professional conduct","Follow data security and client confidentiality","Complete the final project and assessment"]);
ul("#ielig",["College, diploma and postgraduate students","Recent graduates and career starters","Anyone interested in technology, marketing, design, data or operations","Candidates willing to learn and finish assigned projects"]);
stp("#isteps",[["Apply online","Submit your details and preferred domain."],["Application review","We check eligibility, interest and availability."],["Interview","Selected candidates may get a discussion or assessment."],["Orientation","Program overview, mentor, schedule and tools."],["Learning and projects","Practical assignments and project work."],["Evaluation","Final review, assessment and certificate process."]]);
faq("#ifq",[["Who can apply?","College and diploma students, graduates, freshers and aspiring professionals."],["Which domains are available?","Web development, app development, software development, digital marketing, graphic design, election management, HR and operations, project management and business development. Availability changes by opening."],["How long is it and is it online?","Usually 4 to 12 weeks, on-site, remote or hybrid depending on the program."],["Is it paid or unpaid?","Stipend, if applicable, depends on the specific internship opening and its terms. Details will be communicated before joining."],["Will I get a certificate?","Certificates are provided according to the program’s completion and evaluation requirements."],["Do I need prior experience?","No. Willingness to learn and finish assignments matters most."],["Will I work on practical projects?","Yes. Each domain includes structured assignments and a final project."],["Can I apply for more than one domain?","Yes. Submit one application per domain."],["Will I get a job afterwards?","An internship does not guarantee employment. Candidates may be considered for future opportunities based on business requirements and performance."],["What is the selection process?","Application review, then an interview or discussion for selected candidates."]]);
$("#ifm").innerHTML=[["name","Full name","text",1],["email","Email address","email",1],["phone","Mobile number","tel",1],["college","College / institution","text",1],["course","Course / qualification","text",1],["domain","Internship domain",INTERN.map(x=>x.t)],["resume","Resume link (Google Drive, Dropbox or LinkedIn)","url",0,1],["intro","Short introduction","area",1,1]].map(fld).join("")+HP+cons("I agree to L R Technology using these details to review my application and contact me.")+submitRow("Submit Application");
wireApply("#ifm","internship");
document.addEventListener("click",e=>{const a=e.target.closest("[data-dom]");if(a)$("#ifm [name=domain]").value=a.dataset.dom});
$("#iexp2").innerHTML=[["book","Learning","Structured modules and guidance from people who do this work daily."],["layers","Project work","Real assignments that build a portfolio you can show."],["chart","Skill development","Technical and professional skills, reviewed and improved week by week."],["users","Teamwork","Work alongside our team and learn how projects run end to end."],["trend","Career growth","A solid base for your next step, with mentor feedback."]].map(c=>`<div class="card"><div class="ic">${I(c[0])}</div><h3>${c[1]}</h3><p>${c[2]}</p></div>`).join("");

/* ---------- Vacancies ---------- */
{const wa=(document.querySelector(".fl .wa")||{}).href||"https://wa.me/919439498790";
 const meta=v=>`<div class="jm">${v.d?`<span>${I("layers")} ${esc(v.d)}</span>`:""}${v.l?`<span>${I("pin")} ${esc(v.l)}</span>`:""}${v.y?`<span>${I("clock")} ${esc(v.y)}</span>`:""}</div>`;
 $("#vac").innerHTML=`<div class="jsteps"><div><b>1</b><span>Choose a role</span></div><i></i><div><b>2</b><span>Fill a 1-minute form</span></div><i></i><div><b>3</b><span>Our team contacts you</span></div></div>`+
 (VAC.length?VAC.map((v,i)=>`<article class="job"><div class="jt"><span class="jic">${I("brief")}</span><div><h3>${esc(v.t)}</h3>${meta(v)}</div></div>
  ${v.b?`<p class="jd">${esc(v.b)}</p>`:""}
  ${v.q||v.k?`<details class="jr"><summary>View requirements</summary><ul>${v.q?`<li><b>Qualifications</b>${esc(v.q)}</li>`:""}${v.k?`<li><b>Skills</b>${esc(v.k)}</li>`:""}</ul></details>`:""}
  <div class="ja"><button class="btn b1" type="button" data-apply="${i}">Apply now ${I("arrow")}</button><a class="btn b4" href="${wa}?text=${encodeURIComponent(`Hello L R Technology, I would like to apply for the ${v.t} position${v.l?` (${v.l})`:""}.`)}" target="_blank" rel="noopener">${I("msg")} Apply on WhatsApp</a></div></article>`).join("")
 :`<article class="job jnone"><span class="jic">${I("brief")}</span><h3>There are no openings right now</h3><p class="jd">We are always glad to meet talented people. Send a general application and we will contact you when a suitable role opens.</p></article>`);
 window.__vacMeta=meta}
$("#vfm").innerHTML=[["name","Full name","text",1],["email","Email address","email",1],["phone","Mobile number","tel",1],["pos","Position",VAC.map(v=>esc(v.t)).concat("General application (future opportunities)")],["resume","Resume link (Google Drive, Dropbox or LinkedIn)","url",0,1],["msg","Short introduction","area",0,1]].map(fld).join("")+HP+cons("I agree to L R Technology using these details to review my application and contact me.")+submitRow("Submit Application");
wireApply("#vfm","job");


/* ---------- Partners ---------- */
const PT=[["hand","Business Partner"],["cpu","Technology Partner"],["target","Digital Marketing Partner"],["building","Corporate Partner"],["cap","Educational Institution Partner"],["clipboard","Project Implementation Partner"],["check","Election Management Partner"],["users","Recruitment & HR Partner"],["share","Channel Partner"],["layers","Strategic Partner"]];
$("#pcat").innerHTML=PT.map(c=>`<a class="job pc" href="#pform" data-pt="${c[1]}"><div class="jt"><span class="jic">${I(c[0])}</span><div><h3>${c[1]}</h3><span class="pgo">Send inquiry ${I("arrow")}</span></div></div></a>`).join("");
$("#pfm").innerHTML=[["name","Full name","text",1],["org","Company / organization","text",1],["email","Email address","email",1],["phone","Mobile number","tel",1],["type","Partnership type",PT.map(c=>c[1])],["loc","Location","text",1],["web","Website (optional)","url",0,1],["msg","Message / proposal","area",1,1]].map(fld).join("")+cons("I agree to L R Technology contacting me about this partnership inquiry.")+submitRow("Submit Partnership Inquiry");
wire("#pfm",f=>"Partnership inquiry: "+f.querySelector("[name=type]").value);
document.addEventListener("click",e=>{const a=e.target.closest("[data-pt]");if(a)$("#pfm [name=type]").value=a.dataset.pt});

/* ---------- Certificate verification ---------- */
$("#vcf").addEventListener("submit",e=>{e.preventDefault();const n=$("#vcn").value.trim().toUpperCase(),r=$("#vres");
if(!n){r.innerHTML='<div class="vr bad"><b>Please enter a certificate number.</b></div>';return}
const c=CERTS.find(x=>String(x.no).toUpperCase()==n);
if(!c||c.status!="Valid"){r.innerHTML='<div class="vr bad"><h3>Verification result</h3><p style="margin:0">Certificate not found or invalid. Please check your certificate number.</p></div>';return}
r.innerHTML=`<div class="vr ok2"><h3>Certificate verified</h3><dl><dt>Candidate Name</dt><dd>${esc(c.name)}</dd><dt>Certificate Number</dt><dd>${esc(c.no)}</dd>${c.domain=="Work Experience"?`<dt>Certificate Type</dt><dd>Work Experience</dd>`:`<dt>Certificate Type</dt><dd>Internship</dd><dt>Internship Domain</dt><dd>${esc(c.domain)}</dd>`}${c.desg?`<dt>Designation</dt><dd>${esc(c.desg)}</dd>`:""}${c.dept?`<dt>Department</dt><dd>${esc(c.dept)}</dd>`:""}<dt>Organization Name</dt><dd>${esc(c.org)}</dd>${c.start?`<dt>Start Date</dt><dd>${esc(fmtLongDate(c.start))}</dd>`:""}${c.end?`<dt>End Date</dt><dd>${esc(fmtLongDate(c.end))}</dd>`:""}<dt>${c.domain=="Work Experience"?"Duration":"Internship Duration"}</dt><dd>${esc(c.duration||certDuration(c.start,c.end))}</dd><dt>Certificate Issue Date</dt><dd>${esc(fmtLongDate(c.date))}</dd><dt>Verification Status</dt><dd style="color:#059669">Valid</dd></dl></div>`});

/* ---------- Election page ---------- */
faq("#efq",[["What is election management?","Coordinating the offices, teams, events, logistics, communication and reporting that an election project needs to run in an organized way."],["Can you deploy field teams and manage offices?","Yes. We can provide coordinators, supervisors and data operators, and set up and run campaign offices, based on project scope."],["Do you manage public meetings and events?","Yes: venue, stage, sound, screens, staffing and vendors. Security, crowd safety and statutory permissions must be handled by qualified authorized parties."],["Do you provide reporting dashboards and communication systems?","Yes. We build dashboards and run SMS, WhatsApp, voice and IVR systems for authorized, consent-based communication."],["How is a project scoped?","By staff numbers, project days, locations, offices, vehicles, accommodation, equipment, events, communication volume and software needs. We share a clear proposal once we understand your requirements."],["What do you need to start?","Your project type, locations, timeline, estimated manpower, required services and budget range. Use the form above."]]);
const ART=[()=>{let o='<rect width="320" height="200" fill="#dbe7ff"/><rect y="150" width="320" height="50" fill="#c3d3f5"/>';[28,126,224].forEach(x=>o+=`<rect x="${x}" y="112" width="68" height="8" rx="3" fill="#1e3a8a"/><rect x="${x+11}" y="76" width="46" height="32" rx="4" fill="#0a1a3b"/><rect x="${x+15}" y="80" width="38" height="24" fill="#38bdf8" opacity=".65"/><circle cx="${x+34}" cy="58" r="11" fill="#f3c9a0"/><rect x="${x+21}" y="68" width="26" height="10" rx="5" fill="#2563eb"/>`);return o+'<rect x="14" y="20" width="60" height="40" rx="4" fill="#fff"/><path d="M22 32h44M22 42h30" stroke="#93a8d4" stroke-width="3"/>'},
()=>'<rect width="320" height="200" fill="#d1fae5"/><path d="M0 150C70 120 110 160 170 110S270 90 320 60M60 0C80 60 40 100 90 200M230 0C210 70 260 120 240 200" stroke="#fff" stroke-width="10" fill="none"/><path d="M40 170C90 120 150 150 200 100S260 60 290 40" stroke="#059669" stroke-width="3" stroke-dasharray="7 6" fill="none"/>'+[[60,130],[150,128],[205,98],[285,44]].map(([x,y])=>`<path d="M${x} ${y}c-10 0-16 7-16 15 0 11 16 25 16 25s16-14 16-25c0-8-6-15-16-15z" fill="#f59e0b"/><circle cx="${x}" cy="${y+14}" r="5" fill="#0a1a3b"/>`).join("")+'<rect x="236" y="120" width="52" height="76" rx="8" fill="#0a1a3b"/><rect x="241" y="128" width="42" height="56" rx="3" fill="#38bdf8" opacity=".7"/>',
()=>{let o='<rect width="320" height="200" fill="#1e1b4b"/><polygon points="70,0 40,110 110,110" fill="#fde68a" opacity=".25"/><polygon points="250,0 210,110 280,110" fill="#a5f3fc" opacity=".25"/><rect x="60" y="96" width="200" height="14" rx="3" fill="#4338ca"/><rect x="90" y="40" width="140" height="56" rx="5" fill="#312e81"/><path d="M110 60h100M110 76h70" stroke="#c7d2fe" stroke-width="5"/>';for(let r=0;r<3;r++)for(let c=0;c<12;c++)o+=`<circle cx="${28+c*24+(r%2)*10}" cy="${138+r*20}" r="8" fill="${["#f3c9a0","#e8b98a","#c68642"][(c+r)%3]}" opacity=".9"/>`;return o},
()=>{let o='<rect width="320" height="200" fill="#0a1a3b"/>';for(let r=0;r<2;r++)for(let c=0;c<3;c++){const x=18+c*100,y=16+r*66;o+=`<rect x="${x}" y="${y}" width="92" height="58" rx="5" fill="#12295c" stroke="#2a4380"/><path d="M${x+8} ${y+44}l16-14 14 8 18-20 16 10 12-16" stroke="#22d3ee" stroke-width="3" fill="none"/>`}return o+[60,140,220].map(x=>`<circle cx="${x}" cy="170" r="10" fill="#f3c9a0"/><rect x="${x-14}" y="180" width="28" height="20" rx="9" fill="#2563eb"/>`).join("")},
()=>'<rect width="320" height="200" fill="#fef3c7"/><ellipse cx="160" cy="150" rx="130" ry="34" fill="#92400e" opacity=".85"/><rect x="40" y="18" width="130" height="86" rx="5" fill="#fff" stroke="#d6d3d1"/><path d="M52 40h80M52 58h100M52 76h60" stroke="#94a3b8" stroke-width="4"/><path d="M60 92l8 8 14-16" stroke="#16a34a" stroke-width="4" fill="none"/><rect x="190" y="30" width="90" height="62" rx="5" fill="#e0e7ff"/><path d="M200 78h14V58h14V68h14V46h14V62h14" stroke="#2563eb" stroke-width="4" fill="none"/>'+[70,130,190,250].map(x=>`<rect x="${x-14}" y="124" width="28" height="22" rx="4" fill="#fff" opacity=".9"/>`).join(""),
()=>'<rect width="320" height="200" fill="#e0f2fe"/><rect x="40" y="26" width="110" height="148" rx="8" fill="#fff" stroke="#bae6fd" stroke-width="3"/>'+[52,84,116,148].map(y=>`<rect x="56" y="${y-14}" width="14" height="14" rx="3" fill="none" stroke="#0284c7" stroke-width="3"/><path d="M80 ${y-7}h56" stroke="#94a3b8" stroke-width="4"/>`).join("")+'<path d="M58 44l5 5 9-10" stroke="#16a34a" stroke-width="4" fill="none"/><circle cx="232" cy="62" r="18" fill="#f3c9a0"/><rect x="204" y="82" width="56" height="62" rx="20" fill="#0284c7"/><rect x="236" y="100" width="40" height="52" rx="6" fill="#0a1a3b" transform="rotate(12 256 126)"/><rect x="241" y="106" width="30" height="38" fill="#38bdf8" opacity=".7" transform="rotate(12 256 126)"/>',
()=>{let o='<rect width="320" height="200" fill="#ede9fe"/><rect y="156" width="320" height="44" fill="#ddd6fe"/>';[24,116,208].forEach(x=>o+=`<rect x="${x}" y="116" width="88" height="10" rx="3" fill="#4c1d95"/><rect x="${x+16}" y="76" width="56" height="36" rx="4" fill="#0a1a3b"/><rect x="${x+20}" y="80" width="48" height="28" fill="#a78bfa" opacity=".7"/><circle cx="${x+44}" cy="52" r="12" fill="#f3c9a0"/><path d="M${x+30} 52a14 14 0 0 1 28 0" stroke="#0a1a3b" stroke-width="3" fill="none"/><rect x="${x+27}" y="50" width="6" height="12" rx="3" fill="#0a1a3b"/><rect x="${x+55}" y="50" width="6" height="12" rx="3" fill="#0a1a3b"/>`);return o},
()=>'<rect width="320" height="200" fill="#fee2e2"/><rect y="150" width="320" height="50" fill="#475569"/><path d="M0 176h320" stroke="#fff" stroke-width="3" stroke-dasharray="18 14"/><rect x="50" y="62" width="190" height="82" rx="8" fill="#0a1a3b"/><rect x="62" y="72" width="130" height="58" rx="4" fill="#1e3a8a"/><polygon points="108,86 108,116 138,101" fill="#fff"/><path d="M246 90h22l14 22v32h-36z" fill="#0f172a"/><circle cx="92" cy="148" r="14" fill="#111827"/><circle cx="92" cy="148" r="6" fill="#9ca3af"/><circle cx="236" cy="148" r="14" fill="#111827"/><circle cx="236" cy="148" r="6" fill="#9ca3af"/>'];
const eph=(e,i)=>e.photo?`<img src="${e.photo}" alt="${esc(e.title)}" loading="lazy">`:`<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[i%ART.length]()}</svg>`;
$("#esgrid").innerHTML=ELS.map((e,i)=>e.hidden?"":`<article class="es"><div class="ep">${eph(e,i)}<span class="ic">${I(e.icon)}</span></div><div class="eb"><h3>${e.title}</h3><p>${e.short}</p><ul class="lst">${e.benefits.slice(0,4).map(b=>`<li>${b}</li>`).join("")}</ul><div class="ebt"><button class="btn b3" data-ex="${i}">${e.ex}</button><a class="btn b1" href="#ef" data-en="${i}">${e.b2}</a></div></div></article>`).join("");
let lastFocus=null;
function esOpen(i){const e=ELS[i],md=$("#emd");lastFocus=document.activeElement;md.innerHTML=`<div class="bx" role="dialog" aria-modal="true" aria-label="${esc(e.title)}"><button id="emc" type="button">Close</button><h3 style="margin:0;font-size:22px">${e.title}</h3><div class="ep">${eph(e,i)}</div>${e.desc.split("\n\n").map(t=>`<p style="color:var(--muted)">${t}</p>`).join("")}${e.includes.length?`<h4>Our services include</h4><ol>${e.includes.map(t=>`<li>${t}</li>`).join("")}</ol>`:""}${e.packages.length?`<h4>Available packages</h4>${e.packages.map(t=>{const[a,b]=t.split("|");return `<div class="pk"><b>${a}</b><ul class="lst" style="margin-top:6px">${(b||"").split(";").map(x=>`<li>${x.trim()}</li>`).join("")}</ul></div>`}).join("")}`:`<h4>Key benefits</h4><ul class="lst">${e.benefits.map(t=>`<li>${t}</li>`).join("")}</ul>`}<div style="margin-top:18px"><a class="btn b1" href="#ef" data-en="${i}">${e.b2}</a></div></div>`;md.hidden=false;document.body.style.overflow="hidden";$("#emc").focus()}
function esClose(){const md=$("#emd");if(md.hidden)return;md.hidden=true;document.body.style.overflow="";lastFocus&&lastFocus.focus&&lastFocus.focus()}
document.addEventListener("click",e=>{const x=e.target.closest("[data-ex]");if(x){esOpen(+x.dataset.ex);return}const n=e.target.closest("[data-en]");if(n){const sel=$("#efm [name=service]");if(sel)sel.value=ESEL[+n.dataset.en];esClose()}if(e.target.id=="emc"||e.target.id=="emd")esClose()});
addEventListener("keydown",e=>{if(e.key=="Escape")esClose()});
$("#eprocs").innerHTML=[["clipboard","Requirement Assessment","Understand client requirements, project scope, location, and operational objectives."],["calendar","Project Planning","Prepare an operational plan, manpower structure, resource requirements, and implementation schedule."],["users","Team Deployment","Recruit, onboard, train, and deploy the required operational teams."],["zap","Execution","Coordinate office activities, field operations, logistics, and authorized events."],["chart","Monitoring & Reporting","Track operational progress, attendance, activities, and performance through reports."],["check","Project Review","Review deliverables, documentation, completion status, and operational outcomes."]].map((c,i)=>`<div class="epr"><b>${i+1}</b><div class="ic">${I(c[0])}</div><h4>${c[1]}</h4><p>${c[2]}</p></div>`).join("");
$("#estr").innerHTML=[["layers","Centralized Project Management"],["users","Professional Manpower Deployment"],["building","Office and Field Operations Support"],["dash","Technology-Enabled Reporting"],["headset","Dedicated Coordination Teams"],["calendar","Operational Planning and Execution"],["file","Documentation and MIS Management"],["workflow","Flexible Project-Based Solutions"]].map(c=>`<div>${I(c[0])}${c[1]}</div>`).join("");
$("#etech").innerHTML=[["clock","Digital Attendance Management"],["pin","Field Staff Reporting"],["dash","Centralized MIS Dashboard"],["chart","Daily Progress Reports"],["check","Task and Activity Tracking"],["truck","Resource Management"],["file","Document Management"],["trend","Operational Performance Reports"]].map(c=>`<div>${I(c[0])}${c[1]}</div>`).join("");
$("#eimp").innerHTML=IMPACT.map(k=>`<div class="kp"><b>${esc(k[0])}</b><small>${esc(k[1])}</small></div>`).join("");
(()=>{const sec=$("#presence");if(!sec)return;const head=o=>/head/i.test(o.type||"");
const of=(typeof OFFICES!="undefined"?OFFICES:[]).filter(o=>o&&(o.addr||o.city||o.state)).map((o,n)=>[o,n]).sort((a,b)=>(head(b[0])-head(a[0]))||a[1]-b[1]).map(x=>x[0]);
if(!of.length){sec.hidden=true;return}
/* India map: lon 68..98, lat 37.5..6 (assets/india-dots.svg). */
const ll=o=>{const m=String(o.pos||"").match(/(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)/);if(m)return[+m[1],+m[2]];
 return OFFICE_CITIES[String(o.city||"").trim().toLowerCase()]||OFFICE_STATES[o.state]||null};
const tone=t=>/head/i.test(t)?"h":/branch/i.test(t)?"b":"g",place=o=>o.city||o.state||"India";
$("#gpins").innerHTML=of.map((o,i)=>{const p=ll(o);if(!p)return"";const L=Math.min(100,Math.max(0,(p[1]-68)/30*100)),T=Math.min(100,Math.max(0,(37.5-p[0])/31.5*100));
return`<button type="button" class="gpin t-${tone(o.type)}${L>70?" l":""}" data-i="${i}" style="left:${L.toFixed(2)}%;top:${T.toFixed(2)}%" aria-label="${esc(place(o))}"><i></i><span>${esc(place(o))}</span></button>`}).join("");
$("#gplist").innerHTML=of.map((o,i)=>{const q=o.map||("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent([o.addr,o.city,o.state,"India"].filter(Boolean).join(", ")));
return`<article class="gpc t-${tone(o.type)} rv" id="gpc${i}"><div class="gpf">${I(head(o)?"building":"pin")}</div><div class="gpb"><span class="gpt">${esc(o.type||"Branch Office")}</span><h3>${esc(place(o))}${o.state&&o.state!==o.city?`<small> · ${esc(o.state)}</small>`:""}</h3>${o.addr?`<p>${I("pin")}<span>${esc(o.addr)}</span></p>`:""}${o.phone?`<p>${I("phone")}<a href="tel:${esc(o.phone.replace(/[^+\d]/g,""))}">${esc(o.phone)}</a></p>`:""}${o.email?`<p>${I("mail")}<a href="mailto:${esc(o.email)}">${esc(o.email)}</a></p>`:""}<a class="gpv" href="${esc(q)}" target="_blank" rel="noopener">Visit Us <span>↗</span></a></div></article>`}).join("");
$("#gpins").addEventListener("click",e=>{const b=e.target.closest(".gpin");if(!b)return;const c=$("#gpc"+b.dataset.i);if(!c)return;c.scrollIntoView({behavior:"smooth",block:"nearest"});c.classList.remove("hl");void c.offsetWidth;c.classList.add("hl")});})();
$("#ejr").innerHTML=CLIENTS.map(c=>`<div class="jc"><div class="jp">${c.ph?`<img src="${esc(c.ph)}" alt="${esc(c.n)}" loading="lazy">`:I("camera")}<span class="jy">${esc(c.y)}</span></div><div class="jb"><h3>${esc(c.n)}</h3><small>${esc(c.l)}</small><div class="chp">${c.s.map(t=>`<span>${esc(t)}</span>`).join("")}</div><p>${esc(c.b)}</p>${c.demo?`<span class="dm">Sample layout, to be replaced with a real project</span>`:""}</div></div>`).join("");
$("#efm").innerHTML=[["name","Full name","text",1],["org","Organization / company name","text",1],["desg","Designation","text"],["email","Email address","email",1],["phone","Mobile number","tel",1],["state","State","text"],["district","District","text"],["service","Required service",ESEL.concat("Customized Project Requirements")],["desc","Project description","area",1,1],["dur","Expected project duration","text"],["staff","Approximate manpower requirement","text"],["extra","Additional requirements","area",0,1]].map(fld).join("")+cons("I agree to be contacted about this enquiry and to the handling of my details for this purpose.")+submitRow("Submit Enquiry");
wire("#efm",f=>"Election management enquiry: "+f.querySelector("[name=service]").value);

/* ---------- One pop-up form design for Openings, Internship and Partner ---------- */
window.DLG={};
function formDialog(form,small,headFn,opts={}){const d=document.createElement("dialog");d.className="jdlg";
 d.innerHTML=`<div class="jdh"><div><small>${small}</small><h3></h3><div class="jdmeta"></div></div><button type="button" class="jx" aria-label="Close">&times;</button></div>`;
 document.body.appendChild(d);d.appendChild(form);
 const head=()=>{const [t,m]=headFn();d.querySelector("h3").textContent=t;d.querySelector(".jdmeta").innerHTML=m||""};
 if(opts.sel){const s=form.querySelector(opts.sel);s&&s.addEventListener("change",head)}
 const close=()=>d.close?d.close():d.removeAttribute("open");
 d.querySelector(".jx").onclick=close;d.addEventListener("click",e=>{if(e.target==d)close()});
 d.addEventListener("close",()=>document.documentElement.classList.remove("nos"));
 return ()=>{head();const ok=form.querySelector(".ok");if(ok)ok.style.display="none";if(!d.open){d.showModal?d.showModal():d.setAttribute("open","")}document.documentElement.classList.add("nos");setTimeout(()=>{const n=form.querySelector("[name=name]");n&&n.focus()},60)}}
{const GEN="General application (future opportunities)",vs=$("#vfm [name=pos]");
 const openJob=formDialog($("#vfm"),"You are applying for",()=>{const v=VAC.find(x=>x.t==vs.value);return v?[v.t,window.__vacMeta(v)]:["General application",`<div class="jm"><span>${I("users")} Future opportunities</span></div>`]},{sel:"[name=pos]"});
 const is=$("#ifm [name=domain]");
 const openIntern=formDialog($("#ifm"),"Internship application",()=>[is&&is.value?is.value+" internship":"Internship",`<div class="jm"><span>${I("cap")} Real projects</span><span>${I("award")} Certificate on completion</span></div>`],{sel:"[name=domain]"});
 const ps=$("#pfm [name=type]");
 const openPartner=formDialog($("#pfm"),"Partnership inquiry",()=>[ps&&ps.value?ps.value:"Become a Partner",`<div class="jm"><span>${I("hand")} Let’s grow together</span></div>`],{sel:"[name=type]"});
 DLG["#vform"]=()=>{vs.value=GEN;openJob()};DLG["#iform"]=openIntern;DLG["#pform"]=openPartner;
 document.addEventListener("click",e=>{
  const ap=e.target.closest("[data-apply]");if(ap){e.preventDefault();const v=VAC[+ap.dataset.apply];vs.value=v?v.t:GEN;openJob();return}
  const dm=e.target.closest("[data-dom]");if(dm&&is)is.value=dm.dataset.dom;
  const pt=e.target.closest("[data-pt]");if(pt&&ps)ps.value=pt.dataset.pt;
  const a=e.target.closest('a[href="#iform"],a[href="#pform"]');if(a){e.preventDefault();DLG[a.getAttribute("href")]()}})}

/* ---------- Pay Now (Razorpay) ---------- */
{const f=document.createElement("form");f.id="payf";f.noValidate=true;document.body.appendChild(f);
 f.innerHTML=[["name","Full name","text",1],["phone","Mobile number","tel",1],["email","Email address (for the receipt)","email",0],["amount","Amount (₹)","number",1]].map(fld).join("")+fld(["purpose","Payment for (invoice number, service or plan)","text",1,1])+HP+
  cons("I confirm these details are correct and agree to pay L R Technology Services Pvt. Ltd. this amount.")+
  `<div class="f cta"><button class="btn b1" type="submit">${I("lock")} Pay securely</button></div><div class="ok"></div><p class="f paynote">${I("shield")} Payments are processed securely by Razorpay. UPI, cards, net banking and wallets are accepted. We never see your card or bank details.</p>`;
 const amt=f.querySelector("[name=amount]");amt.min="1";amt.step="0.01";amt.inputMode="decimal";
 let CFG=null;const cfg=async()=>CFG||(CFG=await fetch("/api/pay/config").then(r=>r.json()).catch(()=>({enabled:false})));
 const fmt=v=>"₹"+Number(v).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
 const openPay=formDialog(f,"Secure online payment",()=>{const v=+amt.value;return ["Pay L R Technology",`<div class="jm"><span>${I("shield")} Secured by Razorpay</span>${v>0?`<span>${fmt(v)}</span>`:""}</div>`]});
 amt.addEventListener("input",()=>{const s=f.closest("dialog").querySelector(".jdmeta .jm");if(s){const v=+amt.value;s.innerHTML=`<span>${I("shield")} Secured by Razorpay</span>${v>0?`<span>${fmt(v)}</span>`:""}`}});
 const msg=(t,good)=>{const m=f.querySelector(".ok");m.style.display="block";m.style.color=good?"":"#ef4444";m.style.background=good?"":"#ef44441a";m.innerHTML=t};
 const loadRzp=()=>window.Razorpay?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement("script");s.src="https://checkout.razorpay.com/v1/checkout.js";s.onload=res;s.onerror=()=>rej(new Error("Could not load the payment window. Check your internet connection and try again."));document.head.appendChild(s)});
 const show=async()=>{const p=new URLSearchParams(location.search);if(p.get("amount")&&!amt.value)amt.value=p.get("amount");const pf=f.querySelector("[name=purpose]");if(p.get("for")&&!pf.value)pf.value=p.get("for");
  openPay();const c=await cfg();const btn=f.querySelector("[type=submit]");
  if(!c.enabled){btn.disabled=true;msg(`Online payment is not available right now. Please contact us on <a href="tel:+919439498790">+91 94394 98790</a> or <a href="#contact">send us a message</a>.`)}
  else{btn.disabled=false;f.querySelector(".ok").style.display="none";amt.min=c.min;amt.max=c.max;if(c.mode=="test")msg("Test mode: no real money will be charged.",true)}};
 DLG["#pay"]=show;f.closest("dialog").addEventListener("close",()=>{if(location.hash=="#pay")history.replaceState(null,"",location.pathname+location.search)});
 document.addEventListener("click",e=>{const a=e.target.closest('a[href="#pay"]');if(a&&location.hash=="#pay"){e.preventDefault();show()}});
 f.addEventListener("submit",async e=>{e.preventDefault();const c=await cfg(),btn=f.querySelector("[type=submit]");if(!c.enabled)return;
  const d=Object.fromEntries([...f.querySelectorAll("[name]")].map(x=>[x.name,x.type=="checkbox"?x.checked:x.value.trim()]));
  const bad=[...f.querySelectorAll("[required]")].find(x=>!(x.type=="checkbox"?x.checked:x.value.trim()));if(bad){msg("Please complete: "+esc(bad.dataset.l)+".");bad.focus();return}
  const v=Number(d.amount);if(!(v>=c.min&&v<=c.max)){msg(`Please enter an amount between ${fmt(c.min)} and ${fmt(c.max)}.`);amt.focus();return}
  btn.disabled=true;const label=btn.innerHTML;btn.textContent="Opening secure payment…";
  try{await loadRzp();
   const r=await fetch("/api/pay/order",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:d.name,phone:d.phone,email:d.email,amount:v,purpose:d.purpose,hp:d.hp,docId:new URLSearchParams(location.search).get("doc")||""})});const o=await r.json();if(!r.ok)throw new Error(o.error||"Could not start the payment.");
   let failText="";await new Promise((res)=>{const rz=new Razorpay({key:o.keyId,order_id:o.orderId,amount:o.amount,currency:o.currency,name:o.name,description:d.purpose.slice(0,250),image:location.origin+"/assets/logo-mark.svg",prefill:{name:d.name,contact:d.phone,email:d.email},notes:{purpose:d.purpose.slice(0,250)},theme:{color:"#2563eb"},
     handler:async resp=>{openPay();msg("Confirming your payment…",true);try{const vr=await fetch("/api/pay/verify",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({order_id:resp.razorpay_order_id,payment_id:resp.razorpay_payment_id,signature:resp.razorpay_signature})});const vd=await vr.json();if(!vr.ok)throw new Error(vd.error);
       f.querySelectorAll("label,.cta").forEach(x=>x.hidden=true);msg(`<b style="font-size:17px">Payment successful. Thank you!</b><br>Amount: <b>${fmt(vd.amount/100)}</b><br>For: ${esc(vd.purpose)}<br>Payment reference: <b>${esc(vd.paymentId)}</b><br>Receipt number: <b>${esc(vd.receipt)}</b><br><small>Please keep the payment reference for your records.</small>`,true)}
      catch(err){msg(esc(err.message||"We could not confirm this payment. If money was deducted, please contact us with your payment reference: "+resp.razorpay_payment_id))}res()},
     modal:{ondismiss:()=>{openPay();fetch("/api/pay/failed",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({order_id:o.orderId,reason:"Closed by customer"})});msg(failText?"Payment failed: "+esc(failText)+". You can try again.":"Payment was not completed. You can try again.");res()}}});
    rz.on("payment.failed",x=>{failText=x.error&&x.error.description||""});
    document.querySelectorAll("dialog.jdlg[open]").forEach(dl=>dl.close());rz.open()})}
  catch(err){msg(esc(err.message))}finally{btn.disabled=false;btn.innerHTML=label}})}
/* ---------- Routing: Election and Career are their own pages ---------- */
const PG={"#openings":"openings","#vform":"openings","#internship":"internship","#apply":"apply","#iform":"apply","#idom":"apply","#verify":"verify","#partner":"partner","#pform":"partner"};
const EVH=["#election","#ef","#esg","#eproc","#etechs","#ewhy"];
function route(){const h=location.hash,ev=EVH.includes(h),cv=h=="#career"||h in PG;
document.body.classList.toggle("ev",ev);document.body.classList.toggle("cv",cv);
document.querySelectorAll("nav a.el").forEach(a=>a.classList.toggle("act",a.getAttribute("href")=="#election"?ev:a.getAttribute("href")=="#career"?cv:false));
document.querySelectorAll(".pn").forEach(p=>p.hidden=PG[h]!=p.id);
const IP=["internship","apply","verify"].includes(PG[h]);$("#career").classList.toggle("ip",IP);
document.querySelectorAll(".oc[data-t]").forEach(c=>c.classList.toggle("on",(IP?"internship":PG[h])==c.dataset.t));
document.title=ev?"Election Management & Operations | L R Technology":cv?(PG[h]=="verify"?"Verify Certificate | L R Technology":"Career: Openings, Internship and Partnership | L R Technology"):"L R Technology Services Pvt. Ltd. | Bulk SMS, WhatsApp API, IVR, Websites, Apps & SEO";
const bl={"openings":"Our Openings","internship":"Internship","apply":'<a href="#internship">Internship</a> › Apply for Internship',"verify":'<a href="#internship">Internship</a> › Verify Certificate',"partner":"Become a Partner"}[PG[h]];
$("#bcl").innerHTML=bl?'<a href="#career">Career</a> › '+bl:"Career";
requestAnimationFrame(()=>{const t=h.length>1&&h!="#election"&&h!="#career"?document.getElementById(h.slice(1)):null;if(t)t.scrollIntoView();else if(h!="#pay")scrollTo(0,0);spy();document.querySelectorAll("dialog.jdlg[open]").forEach(d=>d.close());if(window.DLG&&DLG[h])setTimeout(DLG[h],120)})}
const SP=["about","services","products","team","contact"];
function spy(){const links=document.querySelectorAll("nav#nv a:not(.el):not(.al)");if(document.body.classList.contains("ev")||document.body.classList.contains("cv")){links.forEach(a=>a.classList.remove("act"));return}
let c="";SP.forEach(id=>{const e=document.getElementById(id);if(e&&e.getBoundingClientRect().top<160)c="#"+id});links.forEach(a=>a.classList.toggle("act",a.getAttribute("href")==c))}
addEventListener("hashchange",route);route();onScroll();
/* QR codes on certificates open /?cert=NUMBER#verify: fill in the number and check it automatically. */
(function(){const n=new URLSearchParams(location.search).get("cert");if(!n)return;$("#vcn").value=n;if(location.hash!="#verify")location.hash="#verify";setTimeout(()=>{$("#vcf").requestSubmit();$("#vres").scrollIntoView({block:"center"})},400)})();

/* ---------- Reveal on scroll ---------- */
(function(){const els=document.querySelectorAll(".rv");if(RM||!("IntersectionObserver" in window)){els.forEach(e=>e.classList.add("in"));return}
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){const sib=[...x.target.parentElement.children].filter(c=>c.classList.contains("rv"));x.target.style.transitionDelay=Math.min(sib.indexOf(x.target),6)*70+"ms";const t=x.target;t.classList.add("in");io.unobserve(t);setTimeout(()=>{t.classList.remove("rv","in");t.style.transitionDelay=""},1300)}}),{rootMargin:"0px 0px -8% 0px"});
els.forEach(e=>io.observe(e))})();

/* ---------- Animated network background (hero, dark bands, footer) ---------- */
document.querySelectorAll(".hero,.eh,footer").forEach(h=>{const c=document.createElement("canvas");c.className="lv";c.setAttribute("aria-hidden","true");h.prepend(c);const x=c.getContext("2d");let W,H,N=[],vis=true,raf;
function rs(){const r=h.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);const n=Math.round(W*H/16000);N=Array.from({length:Math.max(18,Math.min(n,70))},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.45,vy:(Math.random()-.5)*.45}))}
function fr(){x.clearRect(0,0,W,H);if(!RM)for(const p of N){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1}
for(let i=0;i<N.length;i++){const a=N[i];x.fillStyle="rgba(34,211,238,.6)";x.beginPath();x.arc(a.x,a.y,1.7,0,6.283);x.fill();for(let j=i+1;j<N.length;j++){const b=N[j],dx=a.x-b.x,dy=a.y-b.y,d=dx*dx+dy*dy;if(d<17000){x.strokeStyle=`rgba(56,189,248,${.26*(1-d/17000)})`;x.lineWidth=1;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}}}
if(!RM&&vis)raf=requestAnimationFrame(fr)}
new IntersectionObserver(e=>{vis=e[0].isIntersecting;cancelAnimationFrame(raf);if(vis)fr()}).observe(h);
new ResizeObserver(()=>{rs();if(RM||!vis)fr()}).observe(h);rs();fr()});
