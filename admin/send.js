/* Product picker and price list for quotations / invoices, email settings, and
   "preview, then generate and send" for documents and certificates.
   Uses the admin page's helpers: $, esc, api, toast, fmtDate, BILL, DATA, DED, saveDoc, docLink, render. */
document.head.insertAdjacentHTML("beforeend",`<style>
.dpick{width:100%;margin-bottom:6px;padding:8px 10px!important;font-size:13.5px!important;border-radius:10px;border:1px dashed var(--blue)!important;background:var(--soft)!important;color:var(--text)}
.pvd{border:0;padding:0;border-radius:20px;width:min(980px,96vw);height:min(92vh,1100px);background:var(--card);color:var(--text);box-shadow:0 40px 80px -24px #000c;overflow:hidden}
.pvd[open]{display:flex;flex-direction:column}
.pvd::backdrop{background:#0a1a3bb3;backdrop-filter:blur(3px)}
.pvh{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:14px 18px;border-bottom:1px solid var(--line)}
.pvh>div:first-child{flex:1;min-width:220px}
.pvh b{display:block;font-size:17px}.pvh small{color:var(--muted);font-size:13px}
.pva{display:flex;gap:8px;flex-wrap:wrap}
.pvb{flex:1;overflow:auto;background:#d9dfeb;padding:16px}
.pvs{display:flex;justify-content:center}
.pvb iframe{width:100%;height:100%;border:0;background:#d9dfeb;display:block}
.pvn{font-size:13px;color:#b45309;font-weight:700}
.pvdz{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 18px;border-bottom:1px solid var(--line);background:var(--soft)}
.pvdz>span{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-right:4px}
.pvdz button{display:inline-flex;align-items:center;gap:8px;padding:6px 12px 6px 6px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);color:var(--text);font:700 13px inherit;font-family:inherit;cursor:pointer}
.pvdz button i{width:34px;height:24px;border-radius:7px;flex:none;box-shadow:inset 0 0 0 1px #0002}
.pvdz button:hover{border-color:var(--blue)}
.pvdz button.on{border-color:var(--blue);background:#2563eb1a;box-shadow:0 0 0 2px #2563eb40}
.pli{width:100%;border-collapse:collapse;min-width:760px}
.pli th{text-align:left;font-size:11.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);padding:0 5px 8px}
.pli td{padding:3px 5px;vertical-align:top}
.pli input,.pli textarea,.pli select{padding:8px 9px!important;font-size:13.5px!important;border-radius:9px}
.pli textarea{min-height:38px;resize:vertical}
</style>`);

let BILLITEMS=null,MAILCFG=null,CERTMAIL=null;
const loadMailCfg=async force=>{if(!MAILCFG||force)MAILCFG=await api("mail").catch(()=>null);return MAILCFG};

/* ---------- Product / service picker on each item row ---------- */
function catalog(){const g=[],mine=(BILL&&BILL.items)||[];
 if(mine.length)g.push({g:"My items (price list)",items:mine});
 const prods=((DATA&&DATA.products)||[]).filter(p=>p.t);if(prods.length)g.push({g:"Products",items:prods.map(p=>({n:p.t,d:p.d}))});
 if(typeof S=="object")for(const [cat,v] of Object.entries(S)){const list=(v&&v[1])||[];if(list.length)g.push({g:"Services · "+cat,items:list.map(x=>({n:x[1],d:x[2]}))})}
 return g}
function itemPicker(i){const g=catalog();
 return `<select class="dpick" data-pick="${i}" aria-label="Choose a product or service"><option value="">＋ Choose a product or service…</option>${g.map((x,gi)=>`<optgroup label="${esc(x.g)}">${x.items.map((it,ii)=>`<option value="${gi}|${ii}">${esc(it.n)}${it.rate?" · ₹"+Number(it.rate).toLocaleString("en-IN"):""}</option>`).join("")}</optgroup>`).join("")}<option value="other">✎ Other (type your own)</option></select>`}
function wirePicker(tb){const g=catalog();
 tb.querySelectorAll("[data-pick]").forEach(s=>s.onchange=()=>{const d=DED,i=+s.dataset.pick,it=d.items[i];
  if(s.value=="other"){s.value="";const t=tb.querySelector(`textarea[data-it="${i}"]`);if(t){t.focus();t.select()}return}
  const [gi,ii]=s.value.split("|").map(Number),p=g[gi]&&g[gi].items[ii];if(!p)return;
  it.d=p.n+(p.d?"\n"+p.d:"");if(p.hsn)it.hsn=p.hsn;if(p.unit)it.unit=p.unit;if(p.rate)it.rate=Number(p.rate);if(p.gst!=null&&p.gst!=="")it.gst=Number(p.gst);
  drawItems();drawTot();const r=tb.querySelector(`input[data-it="${i}"][data-f="${p.rate?"qty":"rate"}"]`);if(r){r.focus();r.select()}})}

/* ---------- Preview a quotation / invoice, then generate and send ---------- */
async function docPreview(d,mode){await Promise.all([loadMailCfg(),loadBill().catch(()=>({}))]);
 const co={...(BILL||{}),sigImg:CERT_SETTINGS.sigImg,sigName:CERT_SETTINGS.sigName,sigTitle:CERT_SETTINGS.sigTitle};
 const em=String(d.client.email||"").trim(),okEm=/^\S+@\S+\.\S+$/.test(em),mailOn=!!(MAILCFG&&MAILCFG.enabled),T=d.type=="invoice"?"invoice":"quotation";
 const note=!okEm?"Add the client’s email address to send it by email.":!mailOn?"Email is not set up yet: Billing settings → Email.":"";
 const dl=document.createElement("dialog");dl.className="pvd";
 dl.innerHTML=`<div class="pvh"><div><b>${mode=="new"?"Preview new "+T:"Email "+esc(d.no)}</b><small>${mode=="new"?"Check everything. The number is given when you generate it.":"This is what the customer will open from the email."}${note?`<br><span class="pvn">${note}</span>`:""}</small></div>
 <div class="pva">${okEm&&mailOn?`<button type="button" class="btn b3 sm" data-go="send">${mode=="new"?"Generate &amp; send":"Send"} to ${esc(em)}</button>`:""}${mode=="new"?`<button type="button" class="btn ${okEm&&mailOn?"b4":"b3"} sm" data-go="only">Generate only</button>`:""}<button type="button" class="btn b4 sm" data-go="back">${mode=="new"?"Back to edit":"Close"}</button></div></div>
 <div class="pvb"><div class="pvs">${LRTDoc.render({...d,no:d.no||"(number on generate)"},co,{link:d.id?docLink(d):location.origin+"/doc"})}</div></div>`;
 document.body.appendChild(dl);dl.showModal();dl.onclose=()=>dl.remove();
 const fit=()=>{const a=dl.querySelector(".dv"),w=dl.querySelector(".pvb").clientWidth-32;if(a)a.style.zoom=Math.min(1,w/794)};fit();
 dl.querySelectorAll("[data-go]").forEach(b=>b.onclick=async()=>{const go=b.dataset.go;
  if(go=="back"){dl.close();return}
  if(mode=="new"){dl.close();return saveDoc({confirmed:true,sendMail:go=="send"})}
  b.disabled=true;b.textContent="Sending…";
  try{const r=await api("docs",{method:"POST",body:JSON.stringify({id:d.id,action:"mail"})});const i=DOCS.findIndex(x=>x.id==d.id);if(i>=0)DOCS[i]=r.doc;DED=JSON.parse(JSON.stringify(r.doc));dl.close();renderDocEditor();toast("Emailed "+d.no+" to "+em+".")}
  catch(err){toast(err.message,1);b.disabled=false;b.textContent="Send to "+em}})}

/* ---------- Certificates: preview, then generate (save) and email ---------- */
function certSentNote(c){if(CERTMAIL===null){CERTMAIL={};api("cert-mail").then(r=>{CERTMAIL=r.sent||{};if(cur=="certs")render()}).catch(()=>{})}
 const t=CERTMAIL[String(c.no||"").trim().toUpperCase()];return t?`<b style="color:var(--green)">✓ Emailed ${esc(fmtDate(t))}</b>`:c.em?"Preview the certificate, then generate and email it to "+esc(c.em)+".":"Add the candidate email to send the certificate by email."}
pane.addEventListener("click",async e=>{const b=e.target.closest("[data-csend]");if(!b||cur!="certs")return;const c=DATA.certs[+b.dataset.csend];
 if(!String(c.no).trim()||!String(c.name).trim()){toast("Enter the candidate name first.",1);return}
 await loadMailCfg();const em=String(c.em||"").trim(),okEm=/^\S+@\S+\.\S+$/.test(em),mailOn=!!(MAILCFG&&MAILCFG.enabled);
 const isSaved=()=>JSON.parse(SAVED.certs).some(x=>JSON.stringify(x)==JSON.stringify(c));let saved=isSaved(),changed=false;
 const store=()=>sessionStorage.setItem("lrt-cert-preview",JSON.stringify({...c,_draft:!saved}));store();
 const note=c.status!="Valid"?"This certificate is not Valid, so it cannot be sent.":!okEm?"Add the candidate email address to send it.":!mailOn?"Email is not set up yet: Billing settings → Email.":"";
 const canSend=okEm&&mailOn&&c.status=="Valid";
 const acts=()=>`${canSend?`<button type="button" class="btn b3 sm" data-go="send">${saved?"Send":"Generate &amp; send"} to ${esc(em)}</button>`:""}<button type="button" class="btn ${canSend?"b4":"b3"} sm" data-go="only">${saved?"Close":"Generate only"}</button>${saved?"":`<button type="button" class="btn b4 sm" data-go="back">Back to edit</button>`}`;
 const cur0=CERT_DESIGNS.some(d=>d[0]==c.design)?c.design:CERT_DESIGNS[0][0];
 const dl=document.createElement("dialog");dl.className="pvd";
 dl.innerHTML=`<div class="pvh"><div><b>Preview ${esc(c.no)} · ${esc(c.name)}</b><small>${c.domain==WX?"Work experience certificate":"Internship certificate"}. Choose a design below, check the details, then generate it.${note?`<br><span class="pvn">${note}</span>`:""}</small></div>
 <div class="pva">${acts()}</div></div>
 <div class="pvdz"><span>Design</span>${CERT_DESIGNS.map(([n,bg])=>`<button type="button" data-dz="${esc(n)}" class="${n==cur0?"on":""}" title="Show this design"><i style="background:${bg}"></i>${esc(n)}</button>`).join("")}</div>
 <div class="pvb" style="padding:0"><iframe src="/certificate?no=${encodeURIComponent(c.no.trim())}&embed=1" title="Certificate preview"></iframe></div>`;
 document.body.appendChild(dl);dl.showModal();dl.onclose=()=>{dl.remove();if(changed&&cur=="certs")render()};
 dl.querySelectorAll("[data-dz]").forEach(z=>z.onclick=()=>{const n=z.dataset.dz;if(n==(c.design||CERT_DESIGNS[0][0]))return;
  c.design=n;changed=true;saved=isSaved();store();dl.querySelectorAll("[data-dz]").forEach(y=>y.classList.toggle("on",y==z));
  dl.querySelector(".pva").innerHTML=acts();wire();const f=dl.querySelector("iframe");f.src=f.src.split("#")[0].replace(/&r=\d+/,"")+"&r="+Date.now();side()});
 const wire=()=>dl.querySelectorAll("[data-go]").forEach(x=>x.onclick=async()=>{const go=x.dataset.go;if(go=="back"||(go=="only"&&saved)){dl.close();return}
  x.disabled=true;x.textContent="Generating…";
  try{if(dirty("certs")){await $("#save").onclick();if(dirty("certs"))throw new Error("Could not save the certificates. Check the highlighted fields.")}
   if(go=="send"){x.textContent="Sending…";await api("cert-mail",{method:"POST",body:JSON.stringify({no:c.no})});CERTMAIL=CERTMAIL||{};CERTMAIL[String(c.no).trim().toUpperCase()]=new Date().toISOString();toast("Certificate "+c.no+" generated and emailed to "+em+".")}
   else toast("Certificate "+c.no+" generated.");
   changed=false;dl.close();render()}
  catch(err){toast(err.message,1);x.disabled=false;x.textContent=go=="send"?"Generate & send to "+em:"Generate only"}});
 wire()});
/* Certificate designs offered in the preview: name and a small colour sample. */
const CERT_DESIGNS=[
 ["Modern corporate","linear-gradient(90deg,#0a1a3b 0 40%,#16a34a 40% 46%,#fff 46%)"],
 ["Navy & gold formal","linear-gradient(#fffdf6,#fffdf6) padding-box,linear-gradient(135deg,#0d1f45,#b08a3e) border-box;border:3px solid transparent"],
 ["Original colourful","linear-gradient(135deg,#0a1a3b 0 22%,#2563eb 22% 32%,#b8892d 32% 36%,#fff 36%)"],
 ["Black & gold premium","linear-gradient(135deg,#d4af37 0 18%,#141418 18% 82%,#d4af37 82%)"],
 ["Minimal clean","linear-gradient(#fff,#fff) padding-box,linear-gradient(#d1d5db,#d1d5db) border-box;border:2px solid transparent"],
 ["Bold geometric","linear-gradient(135deg,#2563eb 0 22%,#16a34a 22% 32%,#fff 32% 72%,#0a1a3b 72%)"]];

/* ---------- Billing settings: price list and email ---------- */
const PRESETS={gmail:["Gmail","smtp.gmail.com",465],zoho:["Zoho Mail","smtp.zoho.in",465],hostinger:["Hostinger","smtp.hostinger.com",465],godaddy:["GoDaddy","smtpout.secureserver.net",465],outlook:["Outlook / Microsoft 365","smtp.office365.com",587]};
async function billExtras(p,b){BILLITEMS=JSON.parse(JSON.stringify(b.items||[]));
 const grid=p.querySelector(".ded");
 grid.insertAdjacentHTML("beforeend",`<div class="card2 dcard f"><h3>My items (price list)</h3><p style="color:var(--muted);font-size:13.5px;margin:-6px 0 12px">Your own products and services with prices. They appear first in the “Choose a product or service” list on quotations and invoices. Website products and services are listed there automatically. Click <b>Save settings</b> after changes.</p><div class="ditw"><table class="pli"><thead><tr><th style="width:24%">Name</th><th>Description</th><th style="width:10%">HSN/SAC</th><th style="width:8%">Unit</th><th style="width:11%">Rate (₹)</th><th style="width:9%">GST</th><th></th></tr></thead><tbody id="plb"></tbody></table></div><button type="button" class="btn b4 sm2" id="pladd" style="margin-top:10px">＋ Add item</button></div>
 <div class="card2 dcard f" id="mailcard"><h3>Email</h3><div class="empty" style="padding:20px">Loading…</div></div>`);
 const draw=()=>{$("#plb").innerHTML=BILLITEMS.map((x,i)=>`<tr><td><input data-pl="${i}" data-f="n" value="${esc(x.n)}" placeholder="e.g. Website design"></td><td><textarea rows="1" data-pl="${i}" data-f="d">${esc(x.d)}</textarea></td><td><input data-pl="${i}" data-f="hsn" value="${esc(x.hsn||"")}" placeholder="998314"></td><td><input data-pl="${i}" data-f="unit" value="${esc(x.unit||"")}" placeholder="nos"></td><td><input type="number" min="0" step="any" data-pl="${i}" data-f="rate" value="${esc(x.rate||"")}"></td><td><select data-pl="${i}" data-f="gst">${[0,5,12,18,28].map(g=>`<option value="${g}"${+(x.gst??18)==g?" selected":""}>${g}%</option>`).join("")}</select></td><td><button type="button" class="ib2 del" data-plrm="${i}" aria-label="Remove">${si("trash")}</button></td></tr>`).join("")||`<tr><td colspan="7" style="color:var(--muted);padding:10px 5px">No items yet.</td></tr>`;
  $("#plb").querySelectorAll("[data-pl]").forEach(el=>el.oninput=()=>{const x=BILLITEMS[+el.dataset.pl],f=el.dataset.f;x[f]=["rate","gst"].includes(f)?Number(el.value)||0:el.value});
  $("#plb").querySelectorAll("[data-plrm]").forEach(el=>el.onclick=()=>{BILLITEMS.splice(+el.dataset.plrm,1);draw()})};
 draw();$("#pladd").onclick=()=>{BILLITEMS.push({n:"",d:"",hsn:"998314",unit:"",rate:0,gst:18});draw();const r=$("#plb").lastElementChild;r&&r.querySelector("input").focus()};
 const m=await loadMailCfg(true),box=$("#mailcard");if(!box)return;
 if(!m){box.querySelector(".empty").textContent="Could not load email settings.";return}
 const pre=Object.entries(PRESETS).find(([k,v])=>v[1]==m.host);
 box.innerHTML=`<h3>Email</h3><p style="color:var(--muted);font-size:13.5px;margin:-6px 0 12px">Used to email quotations, invoices and certificates to customers after you preview them. Emails go out from your own mailbox.</p>
 <div class="dg"><label class="f chk pgon"><input type="checkbox" id="mlen"${m.enabled?" checked":""}> <span><b>Send emails from admin</b><small>We check the login with your mail server when you save.</small></span></label>
 <label>Email provider<select id="mlpre">${Object.entries(PRESETS).map(([k,v])=>`<option value="${k}"${pre&&pre[0]==k?" selected":""}>${v[0]}</option>`).join("")}<option value="custom"${pre?"":" selected"}>Other (enter server)</option></select></label>
 <label>Mail server (SMTP)<input id="mlhost" value="${esc(m.host)}"></label><label>Port<input id="mlport" type="number" value="${esc(m.port)}"></label>
 <label>Email address<input id="mluser" type="email" value="${esc(m.user)}" placeholder="yourname@gmail.com"></label>
 <label>Password / App password<input id="mlpass" type="password" autocomplete="new-password" placeholder="${m.hasPass?"Saved and hidden. Leave empty to keep it.":"For Gmail, use a 16-letter App password"}"></label>
 <label>Sender name<input id="mlname" value="${esc(m.fromName)}"></label><label>Send a copy to (optional)<input id="mlbcc" type="email" value="${esc(m.bcc)}" placeholder="accounts@yourcompany.com"></label></div>
 <div class="msg" id="mlmsg" style="margin-top:12px"></div>
 <div class="row2" style="margin-top:12px;gap:10px;align-items:center"><button type="button" class="btn b3 sm" id="mlsave">Save email settings</button><input id="mlto" type="email" placeholder="Send a test to…" style="max-width:240px;padding:9px 12px"><button type="button" class="btn b4 sm2" id="mltest">Send test</button></div>
 <p style="color:var(--muted);font-size:13px;margin:12px 0 0"><b>Gmail:</b> turn on 2-Step Verification, then Google Account → Security → <b>App passwords</b> → create one and paste the 16 letters here. Your normal Gmail password will not work.</p>`;
 $("#mlpre").onchange=e=>{const v=PRESETS[e.target.value];if(v){$("#mlhost").value=v[1];$("#mlport").value=v[2]}};
 $("#mlsave").onclick=async e=>{const b=e.target,msg=$("#mlmsg");msg.className="msg";b.disabled=true;b.textContent="Checking…";
  try{await api("mail",{method:"PUT",body:JSON.stringify({enabled:$("#mlen").checked,host:$("#mlhost").value,port:+$("#mlport").value,user:$("#mluser").value,pass:$("#mlpass").value,fromName:$("#mlname").value,bcc:$("#mlbcc").value})});
   MAILCFG=null;msg.className="msg good";msg.textContent=$("#mlen").checked?"Saved. Email is connected.":"Saved. Email sending is off.";$("#mlpass").value="";toast("Email settings saved.")}
  catch(err){msg.className="msg bad";msg.textContent=err.message}finally{b.disabled=false;b.textContent="Save email settings"}};
 $("#mltest").onclick=async e=>{const b=e.target;b.disabled=true;try{await api("mail-test",{method:"POST",body:JSON.stringify({to:$("#mlto").value})});toast("Test email sent. Check the inbox (and spam).")}catch(err){toast(err.message,1)}finally{b.disabled=false}}}
