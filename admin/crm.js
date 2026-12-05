/* CRM for the admin panel: customers and leads, pipeline board, timeline, WhatsApp and SMS.
   Uses the admin page's helpers: $, esc, si, api, toast, fmtDate, inr, cur, side, render. */
Object.assign(ICO,{
 chat:"M4 5h16v11H9l-5 4zM8 9h8M8 12h5",download:"M12 3v12M7 10l5 5 5-5M4 19h16",inbox:"M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5",
 gear:"M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 1.2 14H1a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 2.6 7a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 7 2.6 1.7 1.7 0 0 0 8 1.1V1a2 2 0 1 1 4 0",
 phone:"M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
 board:"M4 4h5v16H4zM10 4h5v10h-5zM16 4h4v13h-4z",list:"M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
 send:"M4 12l16-8-6 16-3-7z"});

const CSTAGES=["Lead","Contacted","Proposal","Negotiation","Won","Lost"];
const CSOURCES=["Website","WhatsApp","Phone call","Walk-in","Referral","Social media","Facebook ad","Instagram ad","WhatsApp ad","Existing client","Other"];
const CCOL={Lead:"#3b82f6",Contacted:"#8b5cf6",Proposal:"#f59e0b",Negotiation:"#06b6d4",Won:"#16a34a",Lost:"#ef4444"};
let CRM=null,CMSG=null,CC=null,CQ="",CF="All",CVIEW=localStorage.getItem("lrt-crmview")||"list",CSEL=new Set(),CDIRTY=false,CTAB="note",CPOLL=null;
const normP=p=>{let d=String(p||"").replace(/\D/g,"");if(d.startsWith("00"))d=d.slice(2);if(d.length==11&&d[0]=="0")d=d.slice(1);if(d.length==10&&/^[6-9]/.test(d))d="91"+d;return d.length>=11&&d.length<=15?d:""};
const dShort=d=>{try{return new Date(d+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"})}catch{return d}};
const todayISO=()=>new Date().toISOString().slice(0,10);
const unreadAll=()=>(CRM||[]).reduce((s,c)=>s+(c.unread||0),0);
const dueOf=c=>c.next&&c.next<=todayISO()&&!["Won","Lost"].includes(c.stage);
const lastMsg=c=>[...(c.acts||[])].reverse().find(a=>/^(wa|sms)-/.test(a.k));
const ago=d=>{const s=(Date.now()-new Date(d))/1e3;if(s<60)return "just now";if(s<3600)return Math.floor(s/60)+" min ago";if(s<86400)return Math.floor(s/3600)+" h ago";if(s<86400*7)return Math.floor(s/86400)+" d ago";return new Date(d).toLocaleDateString("en-IN",{day:"numeric",month:"short"})};

let CLOAD=null;
function crmLoad(force){if(CLOAD)return CLOAD;CLOAD=crmLoad1(force).finally(()=>CLOAD=null);return CLOAD}
async function crmLoad1(force){
 try{const [a,m]=await Promise.all([!CRM||force?api("crm"):null,!CMSG||force?api("messaging"):null]);if(a)CRM=a.items||[];if(m)CMSG=m}catch(err){CRM=CRM||[];toast(err.message,1)}
 if($("#app").hidden||!DATA.team)return;side();if(cur=="crminbox"||(cur=="crm"&&!CC))crmRender()}
function crmSide(){const u=unreadAll(),due=(CRM||[]).filter(dueOf).length,b=(k,ic,l,ct)=>`<button type="button" data-k="${k}" class="${cur==k?"on":""}">${si(ic)}${l}<span class="ct">${ct||""}</span></button>`;
 return `<div class="sg">CRM</div>`+b("crm","users","Customers &amp; leads",(CRM?CRM.length:"…")+(due?` <b class="nw" style="background:#f59e0b;color:#3a2600">${due} due</b>`:""))+b("crminbox","inbox","Inbox",u?`<b class="nw">${u} new</b>`:"")+b("msgset","gear","WhatsApp, SMS &amp; ads",CMSG?((CMSG.wa.enabled?"WA ":"")+(CMSG.sms.enabled?"SMS ":"")+(CMSG.meta&&CMSG.meta.enabled?"Ads":"")).trim()||"Off":"")+`<hr>`}
function crmLeave(){if(CDIRTY&&!confirm("Leave this contact without saving your changes?"))return false;CDIRTY=false;CC=null;CSEL=new Set();return true}
function crmRender(){
 if(cur=="crm"){CC?renderContact():renderCrm();return true}
 if(cur=="crminbox"){renderInbox();return true}
 if(cur=="msgset"){renderMsgSet();return true}
 return false}
// Every 45 s, pick up new WhatsApp messages and enquiries (an open contact only refreshes its timeline).
clearInterval(CPOLL);CPOLL=setInterval(()=>{if(!TOKEN||document.hidden||$("#app").hidden||!DATA.team||!["crm","crminbox"].includes(cur))return;if(cur=="crm"&&CC)refreshContact(CC);else crmLoad(true)},45000);

/* ---------- List and board ---------- */
function renderCrm(){const p=$("#pane");
 p.innerHTML=`<div class="ph"><div><h2>Customers &amp; leads</h2><p>Every enquiry, lead and customer in one place: pipeline, follow-ups, notes and WhatsApp / SMS history.</p></div>
 <div class="tools"><input type="search" id="cq" placeholder="Search name, phone, company, tag…" value="${esc(CQ)}"><span class="cvt"><button type="button" data-cv="list" class="${CVIEW=="list"?"on":""}" title="List">${si("list")}</button><button type="button" data-cv="board" class="${CVIEW=="board"?"on":""}" title="Pipeline board">${si("board")}</button></span><button class="btn b4 sm2" type="button" id="cmeta" title="Get the latest leads from your Facebook and Instagram lead forms">${si("download")} Fetch ad leads</button><button class="btn b4 sm2" type="button" id="cimp">Import enquiries &amp; clients</button><button class="btn b3 sm" type="button" id="cadd">${si("plus")} Add contact</button></div></div>
 <div id="cbody"><div class="empty">Loading…</div></div>`;
 $("#cq").oninput=e=>{CQ=e.target.value;drawCrm()};
 p.querySelectorAll("[data-cv]").forEach(b=>b.onclick=()=>{CVIEW=b.dataset.cv;localStorage.setItem("lrt-crmview",CVIEW);renderCrm()});
 $("#cadd").onclick=()=>contactDialog();
 $("#cimp").onclick=async e=>{const b=e.target;b.disabled=true;b.textContent="Importing…";try{const r=await api("crm-import",{method:"POST",body:"{}"});toast(r.added?`Imported ${r.added} new contact${r.added>1?"s":""}.`:"Everyone is already in the CRM.");await crmLoad(true)}catch(err){toast(err.message,1)}finally{b.disabled=false;b.textContent="Import enquiries & clients"}};
 $("#cmeta").onclick=e=>metaSync(e.currentTarget,()=>drawCrm());
 if(!CRM){crmLoad();return}drawCrm()}
async function metaSync(b,done){if(!(CMSG&&CMSG.meta&&CMSG.meta.hasPageToken)){if(confirm("Facebook & Instagram lead ads are not connected yet. Open the settings to connect your Facebook Page?")){if(!crmLeave())return;cur="msgset";side();render()}return}
 const t=b.innerHTML;b.disabled=true;b.textContent="Fetching leads…";
 try{const r=await api("meta-sync",{method:"POST",body:"{}"});toast(r.new||r.updated?`${r.new} new lead${r.new==1?"":"s"}${r.updated?`, ${r.updated} added to existing contacts`:""} from ${r.forms} form${r.forms==1?"":"s"}.`:`No new leads (${r.forms} form${r.forms==1?"":"s"} checked).`);await crmLoad(true);done&&done()}
 catch(err){toast(err.message,1)}finally{b.disabled=false;b.innerHTML=t}}
function crmShown(){const q=CQ.toLowerCase();return (CRM||[]).filter(c=>(CF=="All"||(CF=="Due"?dueOf(c):CF=="Unread"?c.unread>0:c.stage==CF))&&(!q||JSON.stringify([c.name,c.company,c.phone,c.email,c.city,c.tags,c.service,c.source]).toLowerCase().includes(q)))}
function drawCrm(){const L=$("#cbody");if(!L)return;const all=CRM||[],shown=crmShown(),open=all.filter(c=>!["Won","Lost"].includes(c.stage));
 const sum=a=>a.reduce((s,c)=>s+(+c.value||0),0),won=all.filter(c=>c.stage=="Won");
 const cnt=s=>s=="All"?all.length:s=="Due"?all.filter(dueOf).length:s=="Unread"?all.filter(c=>c.unread).length:all.filter(c=>c.stage==s).length;
 const lab={All:"All",Due:"Follow-up due",Unread:"Unread"};
 const head=`<div class="pstat cst"><div><b>${all.length}</b><small>Contacts</small></div><div><b>${open.length}</b><small>Open leads</small></div><div><b>${inr(sum(open)).replace(".00","")}</b><small>Open pipeline value</small></div><div><b>${inr(sum(won)).replace(".00","")}</b><small>Won (${won.length})</small></div><div class="${cnt("Due")?"warn":""}"><b>${cnt("Due")}</b><small>Follow-ups due</small></div></div>
 <div class="chips2">${["All",...CSTAGES,"Due","Unread"].map(s=>`<button type="button" data-cf="${s}" class="${CF==s?"on":""}">${lab[s]||s} (${cnt(s)})</button>`).join("")}</div>
 <div class="cbulk" ${CSEL.size?"":"hidden"}><b>${CSEL.size} selected</b><button class="btn b3 sm2" type="button" id="cbmsg">${si("send")} Send WhatsApp / SMS</button><button class="btn b4 sm2" type="button" id="cbstage">Change stage</button><button class="btn b4 sm2" type="button" id="cbclr">Clear</button></div>`;
 if(!all.length){L.innerHTML=head+`<div class="empty">No contacts yet. Click <b>Import enquiries &amp; clients</b> to bring in website enquiries and quotation / invoice clients, or <b>Add contact</b>. New website enquiries and WhatsApp messages are added automatically.</div>`;wireCrm(L);return}
 const body=CVIEW=="board"?`<div class="cboard">${CSTAGES.map(s=>{const col=shown.filter(c=>c.stage==s);return `<div class="ccol" data-drop="${s}"><div class="cch" style="--c:${CCOL[s]}"><b>${s}</b><span>${col.length}${sum(col)?" · "+inr(sum(col)).replace(".00",""):""}</span></div>${col.map(c=>`<div class="ccard" draggable="true" data-drag="${c.id}" data-copen="${c.id}"><b>${esc(c.name)}${c.unread?` <i class="cun">${c.unread}</i>`:""}</b>${c.company?`<small>${esc(c.company)}</small>`:""}<span>${c.value?inr(c.value).replace(".00",""):""}${c.next?` <em class="${dueOf(c)?"due":""}">↻ ${esc(dShort(c.next))}</em>`:""}</span></div>`).join("")||`<div class="cemp">Drop here</div>`}</div>`}).join("")}</div>`
  :shown.length?`<div class="ptw"><table class="ptbl ctbl"><thead><tr><th style="width:34px"><input type="checkbox" id="csall" aria-label="Select all"${shown.every(c=>CSEL.has(c.id))?" checked":""}></th><th>Name</th><th>Mobile</th><th>Stage</th><th class="r">Value</th><th>Follow-up</th><th>Last activity</th></tr></thead><tbody>${shown.map(c=>{const lm=(c.acts||[]).slice(-1)[0];return `<tr class="drow" data-copen="${c.id}"><td data-stop><input type="checkbox" data-csel="${c.id}"${CSEL.has(c.id)?" checked":""} aria-label="Select ${esc(c.name)}"></td><td><b>${esc(c.name)}</b>${c.unread?` <i class="cun">${c.unread} new</i>`:""}<small>${esc([c.company,c.city].filter(Boolean).join(" · ")||c.source||"")}${c.tags&&c.tags.length?" · "+c.tags.map(t=>"#"+esc(t)).join(" "):""}</small></td><td class="mono">${esc(c.phone||"")}${c.optOut?`<small style="color:#ef4444">Opted out</small>`:""}</td><td><span class="cstg" style="--c:${CCOL[c.stage]}">${c.stage}</span></td><td class="r">${c.value?inr(c.value).replace(".00",""):"–"}</td><td>${c.next?`<span class="nowrap ${dueOf(c)?"due":""}">${esc(dShort(c.next))}</span>`:"–"}</td><td><small style="margin:0">${lm?esc(ago(lm.at))+" · "+esc(String(lm.t).slice(0,60)):""}</small></td></tr>`}).join("")}</tbody></table></div>`
  :`<div class="empty">No contacts match this filter.</div>`;
 L.innerHTML=head+body;wireCrm(L)}
function wireCrm(L){
 L.querySelectorAll("[data-cf]").forEach(b=>b.onclick=()=>{CF=b.dataset.cf;drawCrm()});
 L.querySelectorAll("[data-copen]").forEach(r=>r.onclick=e=>{if(e.target.closest("[data-stop]"))return;openContact(r.dataset.copen)});
 L.querySelectorAll("[data-csel]").forEach(x=>x.onchange=()=>{x.checked?CSEL.add(x.dataset.csel):CSEL.delete(x.dataset.csel);drawCrm()});
 const sa=$("#csall");if(sa)sa.onchange=()=>{crmShown().forEach(c=>sa.checked?CSEL.add(c.id):CSEL.delete(c.id));drawCrm()};
 const bm=$("#cbmsg");if(bm)bm.onclick=()=>msgDialog([...CSEL]);
 const bc=$("#cbclr");if(bc)bc.onclick=()=>{CSEL=new Set();drawCrm()};
 const bs=$("#cbstage");if(bs)bs.onclick=async()=>{const s=prompt("New stage for "+CSEL.size+" contacts:\n"+CSTAGES.join(", "),"Contacted");if(!s)return;const st=CSTAGES.find(x=>x.toLowerCase()==s.trim().toLowerCase());if(!st){toast("Unknown stage.",1);return}
  try{for(const id of CSEL)await api("crm",{method:"PUT",body:JSON.stringify({id,contact:{stage:st}})});CSEL=new Set();toast("Stage updated.");await crmLoad(true)}catch(err){toast(err.message,1)}};
 L.querySelectorAll("[data-drag]").forEach(c=>c.ondragstart=e=>{e.dataTransfer.setData("text/plain",c.dataset.drag);c.classList.add("dragging")});
 L.querySelectorAll("[data-drop]").forEach(col=>{col.ondragover=e=>{e.preventDefault();col.classList.add("over")};col.ondragleave=()=>col.classList.remove("over");
  col.ondrop=async e=>{e.preventDefault();col.classList.remove("over");const id=e.dataTransfer.getData("text/plain"),c=CRM.find(x=>x.id==id),st=col.dataset.drop;if(!c||c.stage==st)return;
   const old=c.stage;c.stage=st;drawCrm();try{const r=await api("crm",{method:"PUT",body:JSON.stringify({id,contact:{stage:st}})});Object.assign(c,r.item);toast(`${c.name} → ${st}`)}catch(err){c.stage=old;drawCrm();toast(err.message,1)}}})}

/* ---------- Add contact ---------- */
function cfields(c){const o=(a,v)=>a.map(x=>`<option${x==v?" selected":""}>${esc(x)}</option>`).join("");
 return `<label>Name *<input name="name" value="${esc(c.name)}" required></label><label>Company / organisation<input name="company" value="${esc(c.company)}"></label>
 <label>Mobile (WhatsApp)<input name="phone" type="tel" value="${esc(c.phone)}" placeholder="98765 43210"></label><label>Email<input name="email" type="email" value="${esc(c.email)}"></label>
 <label>Stage<select name="stage">${o(CSTAGES,c.stage||"Lead")}</select></label><label>Source<select name="source">${o(CSOURCES.includes(c.source)||!c.source?CSOURCES:[c.source,...CSOURCES],c.source||"Other")}</select></label>
 <label>Service / interest<input name="service" value="${esc(c.service)}" placeholder="e.g. Website, ERP, Election management"></label><label>Deal value (₹)<input name="value" type="number" min="0" step="1" value="${esc(c.value||"")}"></label>
 <label>Next follow-up<input name="next" type="date" value="${esc(c.next)}"></label><label>City<input name="city" value="${esc(c.city)}"></label>
 <label class="f">Tags (comma separated)<input name="tags" value="${esc((c.tags||[]).join(", "))}" placeholder="e.g. vip, bhadrak, school"></label>`}
function contactDialog(){const d=document.createElement("dialog");d.className="cdlg";
 d.innerHTML=`<form method="dialog" class="cdf" novalidate><h3>Add contact</h3><div class="dg">${cfields({stage:"Lead",source:"Phone call"})}<label class="f">Notes<textarea name="notes" rows="2"></textarea></label></div><div class="msg" id="cdm"></div><div class="acts"><button class="btn b3 sm" value="save">Save contact</button><button class="btn b4 sm" value="cancel" formnovalidate>Cancel</button></div></form>`;
 document.body.appendChild(d);d.showModal();d.querySelector("[name=name]").focus();d.onclose=()=>d.remove();
 d.querySelector("form").onsubmit=async e=>{if(e.submitter&&e.submitter.value=="cancel")return;e.preventDefault();const o=collect(d),m=d.querySelector("#cdm");m.className="msg";
  try{const r=await api("crm",{method:"POST",body:JSON.stringify({contact:o})});CRM.unshift(r.item);d.close();toast("Contact added.");openContact(r.item.id)}
  catch(err){m.className="msg bad";m.textContent=err.message}}}

/* ---------- One contact ---------- */
async function openContact(id){CC=id;CDIRTY=false;CTAB="note";if(cur!="crm"){cur="crm"}side();renderContact();
 const c=(CRM||[]).find(x=>x.id==id);if(c&&c.unread){try{const r=await api("crm-read",{method:"POST",body:JSON.stringify({id})});Object.assign(c,r.item);side()}catch{}}}
function renderContact(){const p=$("#pane"),c=(CRM||[]).find(x=>x.id==CC);if(!c){CC=null;renderCrm();return}
 const ph=normP(c.phone);
 p.innerHTML=`<div class="ph"><div><button type="button" class="btn b4 sm2" id="cback">← All contacts</button><h2 style="margin-top:12px">${esc(c.name)} <span class="cstg" style="--c:${CCOL[c.stage]};vertical-align:middle;font-size:13px">${c.stage}</span></h2><p>${esc([c.company,c.phone,c.email].filter(Boolean).join(" · "))}${c.source?` · from ${esc(c.source)}`:""} · added ${esc(fmtDate(c.created))}</p></div>
 <div class="tools">${ph?`<a class="btn b4 sm2" href="tel:+${ph}">${si("phone")} Call</a><a class="btn b4 sm2" href="https://wa.me/${ph}" target="_blank" rel="noopener">Open WhatsApp chat</a>`:""}${c.email?`<a class="btn b4 sm2" href="mailto:${esc(c.email)}">Email</a>`:""}<button type="button" class="btn b4 sm2" id="cquote">New quotation</button><button type="button" class="btn b4 sm2" id="cdel" style="color:#ef4444">Delete</button></div></div>
 <div class="cgrid"><div class="cleft"><div class="card2 dcard"><h3>Details</h3><form id="cform" class="cfm" novalidate><div class="dg">${cfields(c)}<label class="f">Address<textarea name="address" rows="2">${esc(c.address)}</textarea></label><label>GSTIN<input name="gstin" value="${esc(c.gstin)}"></label><label class="chk" style="align-self:end"><input type="checkbox" name="optOut"${c.optOut?" checked":""}> Do not send messages (opted out)</label><label class="f">Notes<textarea name="notes" rows="3">${esc(c.notes)}</textarea></label><div class="f acts"><button class="btn b3 sm" type="submit" id="csave">Save details</button><span class="msg" id="cfm" style="flex:1"></span></div></div></form></div>
 <div class="card2 dcard"><h3>Quotations &amp; invoices</h3><div id="cdocs"><small style="color:var(--muted)">Loading…</small></div></div></div>
 <div class="card2 dcard cright"><div class="ctabs">${[["note","Note"],["call","Call log"],["meeting","Meeting"],["wa","WhatsApp"],["sms","SMS"]].map(([k,l])=>`<button type="button" data-ct="${k}" class="${CTAB==k?"on":""}">${l}</button>`).join("")}</div><div id="ccomp"></div><div class="ctl" id="ctl"></div></div></div>`;
 $("#cback").onclick=()=>{if(!crmLeave())return;renderCrm()};
 const f=$("#cform");f.oninput=()=>CDIRTY=true;
 f.onsubmit=async e=>{e.preventDefault();const o=collect(f);o.optOut=f.querySelector("[name=optOut]").checked;const m=$("#cfm");m.className="msg";
  try{const r=await api("crm",{method:"PUT",body:JSON.stringify({id:c.id,contact:o})});Object.assign(c,r.item);CDIRTY=false;toast("Saved.");renderContact()}catch(err){m.className="msg bad";m.textContent=err.message}};
 $("#cdel").onclick=async()=>{if(!confirm(`Delete ${c.name} and their whole history from the CRM? Quotations and invoices are not affected.`))return;try{await api("crm",{method:"DELETE",body:JSON.stringify({id:c.id})});CRM=CRM.filter(x=>x.id!=c.id);CDIRTY=false;CC=null;toast("Contact deleted.");side();renderCrm()}catch(err){toast(err.message,1)}};
 $("#cquote").onclick=async()=>{if(!crmLeave())return;await loadBill().catch(()=>({}));DED=blankDoc("quotation");Object.assign(DED.client,{name:c.name,company:c.company,phone:c.phone,email:c.email,address:c.address,gstin:c.gstin});cur="quotes";side();renderDocEditor();scrollTo(0,0)};
 p.querySelectorAll("[data-ct]").forEach(b=>b.onclick=()=>{CTAB=b.dataset.ct;p.querySelectorAll("[data-ct]").forEach(x=>x.classList.toggle("on",x==b));drawComposer(c)});
 drawComposer(c);drawTimeline(c);drawLinkedDocs(c)}
async function drawLinkedDocs(c){const el=$("#cdocs");try{await loadDocs()}catch{el.innerHTML="";return}if(!$("#cdocs")||CC!=c.id)return;
 const ph=normP(c.phone),nm=String(c.name).trim().toLowerCase(),co=String(c.company||"").trim().toLowerCase();
 const mine=(DOCS||[]).filter(d=>(ph&&normP(d.client.phone)==ph)||(co&&String(d.client.company).trim().toLowerCase()==co)||(!ph&&nm&&String(d.client.name).trim().toLowerCase()==nm));
 el.innerHTML=mine.length?`<div class="cdocs">${mine.map(d=>`<a href="#" data-doc="${d.id}"><b class="mono">${esc(d.no)}</b><span>${esc(d.date)} · ${inr(d.total)}</span><span class="st st-${DCLS[d.status]||"New"}">${esc(d.status)}</span></a>`).join("")}</div>`:`<small style="color:var(--muted)">None yet. Click <b>New quotation</b> to create one for ${esc(c.name)}.</small>`;
 el.querySelectorAll("[data-doc]").forEach(a=>a.onclick=e=>{e.preventDefault();if(!crmLeave())return;const d=DOCS.find(x=>x.id==a.dataset.doc);DED=JSON.parse(JSON.stringify(d));cur=d.type=="invoice"?"invoices":"quotes";side();renderDocEditor();scrollTo(0,0)})}

const KIND={note:["Note","#64748b"],call:["Call","#8b5cf6"],meeting:["Meeting","#0891b2"],"wa-out":["WhatsApp sent","#16a34a"],"wa-in":["WhatsApp received","#16a34a"],"sms-out":["SMS sent","#2563eb"],stage:["Stage","#f59e0b"],enquiry:["Website enquiry","#2563eb"],system:["Update","#94a3b8"]};
const TICK={sent:"✓ Sent",delivered:"✓✓ Delivered",read:"✓✓ Read",failed:"✕ Failed"};
function drawTimeline(c){const el=$("#ctl");if(!el)return;const acts=[...(c.acts||[])].reverse();
 el.innerHTML=acts.length?acts.map(a=>{const [l,col]=KIND[a.k]||KIND.note,io=a.k=="wa-in"?" in":/-out$/.test(a.k)?" out":"";
  return `<div class="ca${io}" style="--c:${col}"><div class="cah"><b>${l}</b><span>${esc(fmtDate(a.at))}</span>${a.st?`<em class="tk tk-${a.st}">${TICK[a.st]||esc(a.st)}</em>`:""}</div><div class="cat">${esc(a.t)}</div>${a.err?`<div class="cae">${esc(a.err)}</div>`:""}</div>`}).join("")
  :`<div class="empty" style="padding:24px">No activity yet. Add a note, log a call or send a message.</div>`}
function waWindow(c){const lastIn=[...(c.acts||[])].reverse().find(a=>a.k=="wa-in");if(!lastIn)return 0;const left=24*3600e3-(Date.now()-new Date(lastIn.at));return left>0?left:0}
function composerHTML(ch,c,bulk){
 if(ch=="wa"){const w=CMSG&&CMSG.wa;if(!w||!w.enabled)return `<div class="note2">WhatsApp API is not connected yet. Connect it in <a href="#" data-goset>WhatsApp &amp; SMS settings</a>. Until then, use <b>Open WhatsApp chat</b> above to message from your phone.</div>`;
  const win=c?waWindow(c):0,useT=bulk||!win;
  return `<div class="cwin ${win?"ok":""}">${bulk?"Bulk messages must use an approved template. WhatsApp only allows free text within 24 hours of the customer’s last message.":win?`Reply window open: free text allowed for ${Math.ceil(win/3600e3)} more hour(s).`:"No message from this customer in the last 24 hours, so WhatsApp only allows an approved template."}</div>
  <div class="cmode"><label class="chk"><input type="radio" name="wm" value="text"${useT?"":" checked"}${bulk||!win?" disabled":""}> Text</label><label class="chk"><input type="radio" name="wm" value="tpl"${useT?" checked":""}> Template</label></div>
  <div data-wm="text"${useT?" hidden":""}><textarea name="text" rows="3" placeholder="Type a message… You can use {name} and {company}."></textarea></div>
  <div data-wm="tpl"${useT?"":" hidden"} class="dg"><label>Template name<input name="tpl" value="${esc(w.tplName||"")}" placeholder="e.g. follow_up"></label><label>Language code<input name="lang" value="${esc(w.tplLang||"en")}" placeholder="en"></label><label class="f">Template variables, one per line ({{1}}, {{2}} …)<textarea name="vars" rows="2" placeholder="{name}&#10;Website project">${"{name}"}</textarea></label></div>`}
 if(ch=="sms"){const s=CMSG&&CMSG.sms;if(!s||!s.enabled)return `<div class="note2">SMS is not connected yet. Connect your SMS provider in <a href="#" data-goset>WhatsApp &amp; SMS settings</a>.</div>`;
  const tpl=s.provider=="msg91"||(s.provider=="fast2sms"&&s.route=="dlt");
  return tpl?`<div class="cwin">Your provider sends a DLT-approved template (ID ${esc(s.templateId)}). Fill in its variables in order.</div><label style="display:block">Variables, one per line<textarea name="vars" rows="3" placeholder="{name}&#10;INV-0001">${"{name}"}</textarea></label>`
   :`<div class="cwin">In India, promotional or transactional SMS must match a DLT-registered template, or the operator may block it.</div><textarea name="text" rows="3" maxlength="900" placeholder="Type the SMS… You can use {name} and {company}."></textarea><small class="ccnt" style="color:var(--muted)">0 characters · 1 SMS</small>`}
 return ""}
function readComposer(root,ch){const g=n=>{const x=root.querySelector(`[name=${n}]`);return x?x.value.trim():""};
 if(ch=="wa"){const m=(root.querySelector("[name=wm]:checked")||{}).value||"tpl";if(m=="text"){const t=g("text");if(!t)throw new Error("Type a message first.");return {text:t}}
  const t=g("tpl");if(!t)throw new Error("Enter the template name.");return {template:t,lang:g("lang")||"en",vars:g("vars").split("\n").map(s=>s.trim()).filter(Boolean)}}
 const s=CMSG.sms,tpl=s.provider=="msg91"||(s.provider=="fast2sms"&&s.route=="dlt");
 if(tpl){const v=g("vars").split("\n").map(s=>s.trim()).filter(Boolean);return {vars:v}}const t=g("text");if(!t)throw new Error("Type a message first.");return {text:t}}
function wireComposer(root){root.querySelectorAll("[name=wm]").forEach(r=>r.onchange=()=>root.querySelectorAll("[data-wm]").forEach(x=>x.hidden=x.dataset.wm!=r.value));
 root.querySelectorAll("[data-goset]").forEach(a=>a.onclick=e=>{e.preventDefault();if(root.closest("dialog"))root.closest("dialog").close();if(!crmLeave())return;cur="msgset";side();render()});
 const t=root.querySelector("textarea[maxlength]"),cn=root.querySelector(".ccnt");if(t&&cn)t.oninput=()=>{const n=t.value.length,uni=/[^\x00-\x7F]/.test(t.value),per=uni?70:160;cn.textContent=`${n} characters · ${Math.max(1,Math.ceil(n/(n>per?(uni?67:153):per)))} SMS${uni?" (Unicode)":""}`}}
async function sendMsg(ids,ch,payload){const r=await api("crm-send",{method:"POST",body:JSON.stringify({ids,channel:ch,...payload})});return r}
function drawComposer(c){const el=$("#ccomp");if(!el)return;const ch=CTAB;
 if(ch=="wa"||ch=="sms"){const blocked=c.optOut?`<div class="note2" style="border-left-color:#ef4444">${esc(c.name)} has opted out of messages.</div>`:!normP(c.phone)?`<div class="note2">Add a valid mobile number to send messages.</div>`:"";
  el.innerHTML=blocked||`<div class="ccomp">${composerHTML(ch,c)}${CMSG&&(ch=="wa"?CMSG.wa.enabled:CMSG.sms.enabled)?`<div class="crow"><button class="btn b3 sm" type="button" id="csend">${si("send")} Send ${ch=="wa"?"WhatsApp":"SMS"}</button></div>`:""}</div>`;
  wireComposer(el);const b=$("#csend");if(b)b.onclick=async()=>{let pl;try{pl=readComposer(el,ch)}catch(err){toast(err.message,1);return}
   b.disabled=true;b.textContent="Sending…";try{const r=await sendMsg([c.id],ch,pl);const x=r.results[0];await refreshContact(c.id);x.ok?toast("Message sent."):toast(x.error,1)}catch(err){toast(err.message,1)}finally{const b2=$("#csend");if(b2){b2.disabled=false;b2.innerHTML=si("send")+" Send "+(ch=="wa"?"WhatsApp":"SMS")}}};return}
 const ph={note:"Write a note about this customer…",call:"What was discussed on the call?",meeting:"Meeting summary…"}[ch];
 el.innerHTML=`<div class="ccomp"><textarea id="cnote" rows="3" placeholder="${ph}"></textarea><div class="crow"><button class="btn b3 sm" type="button" id="cadda">Add ${ch=="note"?"note":ch=="call"?"call log":"meeting"}</button>${c.next?`<label class="crk"><input type="checkbox" id="cdone"> Follow-up on ${esc(dShort(c.next))} done</label>`:""}</div></div>`;
 $("#cadda").onclick=async()=>{const t=$("#cnote").value.trim();if(!t){toast("Write something first.",1);return}try{const r=await api("crm-act",{method:"POST",body:JSON.stringify({id:c.id,k:ch,t,done:$("#cdone")?$("#cdone").checked:false})});Object.assign(c,r.item);$("#cnote").value="";drawTimeline(c);if($("#cdone")&&$("#cdone").checked){if(!CDIRTY)renderContact()}toast("Added.");side()}catch(err){toast(err.message,1)}}}
async function refreshContact(id){try{const r=await api("crm-one?id="+encodeURIComponent(id));const i=CRM.findIndex(x=>x.id==id);if(i>=0)CRM[i]=r.item;else CRM.unshift(r.item);if(CC==id){drawTimeline(r.item)}}catch{}}

/* ---------- Bulk message ---------- */
function msgDialog(ids){const d=document.createElement("dialog");d.className="cdlg";const can=CMSG&&(CMSG.wa.enabled||CMSG.sms.enabled);
 d.innerHTML=`<form method="dialog" class="cdf" novalidate><h3>Message ${ids.length} contact${ids.length>1?"s":""}</h3>${can?`<div class="ctabs"><button type="button" data-bc="wa" class="on">WhatsApp</button><button type="button" data-bc="sms">SMS</button></div>`:""}<div id="bcomp"></div><div class="msg" id="bm"></div><div class="acts"><button class="btn b3 sm" type="button" id="bsend"${can?"":" hidden"}>${si("send")} Send to ${ids.length}</button><button class="btn b4 sm" value="cancel">Close</button></div></form>`;
 document.body.appendChild(d);d.showModal();d.onclose=()=>d.remove();let ch="wa";
 const draw=()=>{const el=d.querySelector("#bcomp");el.innerHTML=can?composerHTML(ch,null,true):`<div class="note2">Connect WhatsApp or SMS in <a href="#" data-goset>WhatsApp &amp; SMS settings</a> to send messages from here.</div>`;wireComposer(el);const b=d.querySelector("#bsend");b.hidden=!can||!(ch=="wa"?CMSG.wa.enabled:CMSG.sms.enabled)};draw();
 d.querySelectorAll("[data-bc]").forEach(b=>b.onclick=()=>{ch=b.dataset.bc;d.querySelectorAll("[data-bc]").forEach(x=>x.classList.toggle("on",x==b));draw()});
 d.querySelector("#bsend").onclick=async e=>{const b=e.currentTarget,m=d.querySelector("#bm");m.className="msg";let pl;try{pl=readComposer(d.querySelector("#bcomp"),ch)}catch(err){m.className="msg bad";m.textContent=err.message;return}
  if(!confirm(`Send this ${ch=="wa"?"WhatsApp template":"SMS"} to ${ids.length} contact(s)? Opted-out contacts are skipped.`))return;
  b.disabled=true;b.textContent="Sending…";try{const r=await sendMsg(ids,ch,pl);const bad=r.results.filter(x=>!x.ok);m.className="msg "+(r.failed?"bad":"good");m.innerHTML=`Sent ${r.sent}, failed ${r.failed}.`+(bad.length?"<br>"+bad.slice(0,8).map(x=>esc((x.name||"")+": "+x.error)).join("<br>"):"");CSEL=new Set();crmLoad(true)}catch(err){m.className="msg bad";m.textContent=err.message}finally{b.disabled=false;b.innerHTML=si("send")+" Send to "+ids.length}}}

/* ---------- Inbox ---------- */
function renderInbox(){const p=$("#pane");
 p.innerHTML=`<div class="ph"><div><h2>Inbox</h2><p>WhatsApp messages, website enquiries and SMS, newest first. Incoming WhatsApp messages appear here once the webhook is connected.</p></div><div class="tools"><button class="btn b4 sm2" type="button" id="irf">Refresh</button></div></div><div id="ibody"><div class="empty">Loading…</div></div>`;
 $("#irf").onclick=async()=>{$("#ibody").innerHTML=`<div class="empty">Loading…</div>`;await crmLoad(true);drawInbox()};
 if(!CRM){crmLoad();return}drawInbox()}
function drawInbox(){const el=$("#ibody");if(!el)return;
 const rows=(CRM||[]).map(c=>({c,a:[...(c.acts||[])].reverse().find(a=>/^(wa|sms)-|^enquiry$/.test(a.k))})).filter(x=>x.a).sort((x,y)=>String(y.a.at).localeCompare(String(x.a.at)));
 el.innerHTML=rows.length?`<div class="cinbox">${rows.map(({c,a})=>`<button type="button" class="cib${c.unread?" un":""}" data-copen="${c.id}"><span class="cav" style="--c:${CCOL[c.stage]}">${esc((c.name||"?").trim()[0]||"?").toUpperCase()}</span><span class="cim"><b>${esc(c.name)}${c.unread?` <i class="cun">${c.unread}</i>`:""}</b><small>${a.k=="wa-in"?"":a.k=="enquiry"?"Enquiry: ":"You: "}${esc(String(a.t).slice(0,110))}</small></span><span class="cit">${esc(ago(a.at))}<small>${(KIND[a.k]||["",""])[0]}</small></span></button>`).join("")}</div>`
  :`<div class="empty">No messages yet.</div>`;
 el.querySelectorAll("[data-copen]").forEach(b=>b.onclick=()=>{cur="crm";openContact(b.dataset.copen)})}

/* ---------- WhatsApp & SMS settings ---------- */
async function renderMsgSet(){const p=$("#pane");p.innerHTML=`<div class="ph"><div><h2>WhatsApp, SMS &amp; ads</h2><p>Connect WhatsApp Business, your SMS provider and your Facebook & Instagram lead ads.</p></div></div><div class="empty">Loading…</div>`;
 try{CMSG=await api("messaging")}catch(err){p.querySelector(".empty").outerHTML=`<div class="msg bad">${esc(err.message)}</div>`;return}
 const w=CMSG.wa,s=CMSG.sms,mt=CMSG.meta||{},hook=location.origin+"/api/wa-webhook",mhook=location.origin+"/api/meta-webhook",badge=on=>on?`<span class="st st-Paid">Connected</span>`:`<span class="st st-Created">Off</span>`;
 const sec=(id,has,ph)=>`<input id="${id}" type="password" autocomplete="new-password" spellcheck="false" placeholder="${has?"Saved and hidden. Leave empty to keep it.":ph}">`;
 p.innerHTML=`<div class="ph"><div><h2>WhatsApp, SMS &amp; ads</h2><p>Connect WhatsApp Business, your SMS provider and your Facebook & Instagram lead ads. Keys are stored encrypted and never shown again.</p></div></div>
 <div class="pgw">
 <div class="card2" style="max-width:none"><h3 style="margin:0 0 6px;display:flex;gap:10px;align-items:center">WhatsApp Cloud API ${badge(w.enabled)}</h3>${w.display?`<p style="margin:0 0 12px;color:var(--muted)">Number: <b>${esc(w.display)}</b></p>`:""}
 <form id="waf" novalidate>
  <label class="chk pgon"><input type="checkbox" id="waen"${w.enabled?" checked":""}> <span><b>Send WhatsApp messages from the CRM</b><small>Uses the official WhatsApp Business Platform (Meta).</small></span></label>
  <div class="dg"><label>Phone number ID<input id="wapid" value="${esc(w.phoneId)}" placeholder="e.g. 105954558954427" inputmode="numeric"></label><label>WhatsApp Business Account ID<input id="wawaba" value="${esc(w.wabaId)}" placeholder="optional" inputmode="numeric"></label></div>
  <label>Permanent access token${sec("watok",w.hasToken,"Paste the System User access token")}</label>
  <label>App secret (to receive messages)${sec("wasec",w.hasAppSecret,"Meta app → App settings → Basic → App secret")}</label>
  <div class="dg"><label>Default template name<input id="watpl" value="${esc(w.tplName)}" placeholder="e.g. follow_up"></label><label>Template language<input id="walang" value="${esc(w.tplLang)}" placeholder="en"></label><label>Graph API version<input id="waver" value="${esc(w.version)}" placeholder="v23.0"></label></div>
  <label>Automatic reply to new WhatsApp enquiries <small style="color:var(--muted);font-weight:500">(optional, sent once to a new number; {first} = first name)</small><textarea id="waar" rows="3" placeholder="Hi {first}, thank you for contacting L R Technology! Our team will reply shortly. Please tell us which service you need.">${esc(w.autoReply||"")}</textarea></label>
  <div class="msg" id="wam"></div>
  <button class="btn b3" type="submit">Save and check WhatsApp</button>
 </form>
 <div class="cwh"><h4>Webhook (to receive replies)</h4><p>In your Meta app go to <b>WhatsApp → Configuration → Webhook</b>, click <b>Edit</b> and enter:</p>
  <div class="cpy"><span>Callback URL</span><code>${esc(hook)}</code><button type="button" class="btn b4 sm2" data-copy="${esc(hook)}">Copy</button></div>
  <div class="cpy"><span>Verify token</span><code>${esc(w.verifyToken)}</code><button type="button" class="btn b4 sm2" data-copy="${esc(w.verifyToken)}">Copy</button></div>
  <p>Then subscribe to the <b>messages</b> field. Incoming messages need the <b>App secret</b> above, so we can check they really come from WhatsApp.</p></div>
 <div class="ctest"><input id="watp" type="tel" placeholder="Your mobile for a test"><button class="btn b4 sm2" type="button" id="watest">Send test (hello_world)</button></div>
 <div class="cwh"><h4>Ads that open WhatsApp</h4><p>Run a <b>Click to WhatsApp</b> ad on Facebook or Instagram with this number. When someone taps it and messages you, they are added here as a <b>WhatsApp ad</b> lead with the ad's headline, and they get your automatic reply.</p></div>
 </div>

 <div class="card2" style="max-width:none"><h3 style="margin:0 0 12px;display:flex;gap:10px;align-items:center">Text SMS ${badge(s.enabled)}</h3>
 <form id="smf" novalidate>
  <label class="chk pgon"><input type="checkbox" id="smen"${s.enabled?" checked":""}> <span><b>Send SMS from the CRM</b><small>Indian SMS must use a DLT-registered sender ID and template.</small></span></label>
  <label>Provider<select id="smp"><option value="fast2sms"${s.provider=="fast2sms"?" selected":""}>Fast2SMS</option><option value="msg91"${s.provider=="msg91"?" selected":""}>MSG91</option><option value="custom"${s.provider=="custom"?" selected":""}>Other SMS gateway (HTTP URL)</option></select></label>
  <div data-sp="fast2sms msg91"><label>API key / Auth key${sec("smk",s.hasKey,"Paste your API key")}</label></div>
  <div data-sp="fast2sms"><label>Route<select id="smr"><option value="q"${s.route!="dlt"?" selected":""}>Quick SMS (free text)</option><option value="dlt"${s.route=="dlt"?" selected":""}>DLT SMS (approved template)</option></select></label></div>
  <div data-sp="fast2sms msg91 custom" class="dg"><label>Sender ID (6 letters)<input id="sms" value="${esc(s.sender)}" maxlength="11" placeholder="LRTECH"></label><label><span id="smtl">DLT message / template ID</span><input id="smt" value="${esc(s.templateId)}"></label></div>
  <div data-sp="custom"><label>Gateway URL${sec("smu",s.hasUrl,"https://api.gateway.in/send?key=XXX&to={phone}&text={message}")}<small style="color:var(--muted);font-weight:500">Use {phone} (91XXXXXXXXXX) or {phone10}, {message}, {sender}, {template}. The URL is stored encrypted.</small></label></div>
  <div class="msg" id="smm"></div>
  <button class="btn b3" type="submit">Save SMS settings</button>
 </form>
 <div class="ctest"><input id="smtp" type="tel" placeholder="Your mobile for a test"><input id="smtx" placeholder="Test text or variables (a|b)"><button class="btn b4 sm2" type="button" id="smtest">Send test SMS</button></div>
 <div class="cwh"><h4>Where to get the keys</h4><p><b>Fast2SMS:</b> Dashboard → Dev API → copy the API key. For DLT, use the message ID shown next to your approved template.</p><p><b>MSG91:</b> API → Auth key; create a <b>Flow</b> with your DLT template and use its template ID. Variables are sent as var1, var2…</p><p><b>Any other provider</b> (Textlocal, BulkSMS, etc.): paste its HTTP API link with your key in it, putting {phone} and {message} where the number and text go.</p></div>
 </div>

 <div class="card2" style="max-width:none;grid-column:1/-1"><h3 style="margin:0 0 6px;display:flex;gap:10px;align-items:center">Facebook &amp; Instagram lead ads ${badge(mt.enabled)}</h3>${mt.pageName?`<p style="margin:0 0 12px;color:var(--muted)">Page: <b>${esc(mt.pageName)}</b>${mt.enabled?(mt.subscribed?" · receiving leads automatically":" · <span style=\"color:#b45309\">not subscribed to lead events yet</span>"):""}${mt.lastSync?` · last fetched ${esc(new Date(mt.lastSync).toLocaleString("en-IN"))}`:""}</p>`:""}
 <p style="margin:0 0 12px;color:var(--muted)">When someone fills the form in your Facebook or Instagram lead ad, their name, phone, email and answers appear in <b>Customers &amp; leads</b> straight away, marked as a Facebook ad or Instagram ad lead.</p>
 <form id="mtf" novalidate>
  <label class="chk pgon"><input type="checkbox" id="mten"${mt.enabled?" checked":""}> <span><b>Add leads from my Facebook &amp; Instagram ads</b><small>Instagram lead ads come through the Facebook Page linked to your Instagram account.</small></span></label>
  <div class="dg"><label>Facebook Page ID<input id="mtpid" value="${esc(mt.pageId)}" placeholder="e.g. 102345678901234" inputmode="numeric"></label><label>App secret <small style="color:var(--muted);font-weight:500">(only if a different Meta app from WhatsApp)</small>${sec("mtsec",mt.hasAppSecret,w.hasAppSecret?"Leave empty to use the WhatsApp app secret":"Meta app → App settings → Basic → App secret")}</label></div>
  <label>Page access token (long-lived)${sec("mttok",mt.hasPageToken,"Paste the Page access token with leads_retrieval permission")}</label>
  <div class="dg"><label>WhatsApp welcome template for new ad leads <small style="color:var(--muted);font-weight:500">(optional)</small><input id="mttpl" value="${esc(mt.waTpl)}" placeholder="e.g. lead_welcome"></label><label class="chk" style="align-self:end"><input type="checkbox" id="mtvar"${mt.waTplVar!==false?" checked":""}> The template's {{1}} is the customer's first name</label></div>
  <div class="msg" id="mtm"></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn b3" type="submit">Save and connect Page</button><button class="btn b4" type="button" id="mtsync">${si("download")} Fetch leads now</button></div>
 </form>
 <div class="cwh"><h4>How to connect (one time)</h4>
  <p>1. In <b>developers.facebook.com</b>, open the same Meta app you use for WhatsApp (or create a Business app) and add the <b>Webhooks</b> product.</p>
  <p>2. Choose <b>Page</b> from the list, click <b>Subscribe to this object</b> and enter:</p>
  <div class="cpy"><span>Callback URL</span><code>${esc(mhook)}</code><button type="button" class="btn b4 sm2" data-copy="${esc(mhook)}">Copy</button></div>
  <div class="cpy"><span>Verify token</span><code>${esc(w.verifyToken)}</code><button type="button" class="btn b4 sm2" data-copy="${esc(w.verifyToken)}">Copy</button></div>
  <p>Then subscribe to the <b>leadgen</b> field.</p>
  <p>3. In <b>Graph API Explorer</b> (or Business settings → System users), create a token for your Page with <b>leads_retrieval</b>, <b>pages_show_list</b>, <b>pages_read_engagement</b>, <b>pages_manage_metadata</b> and <b>pages_manage_ads</b>, then paste the Page access token above. Your Page ID is under Page → About → Page transparency.</p>
  <p>4. Save: we check the Page and ask Facebook to send its leads here. Use <b>Fetch leads now</b> any time to pull in leads you got before connecting.</p></div>

 </div></div>`;
 p.querySelectorAll("[data-copy]").forEach(b=>b.onclick=()=>{navigator.clipboard.writeText(b.dataset.copy).then(()=>toast("Copied."))});
 const sp=()=>{const v=$("#smp").value;p.querySelectorAll("[data-sp]").forEach(x=>x.hidden=!x.dataset.sp.split(" ").includes(v));$("#smtl").textContent=v=="msg91"?"Flow template ID":"DLT message / template ID"};$("#smp").onchange=sp;sp();
 $("#waf").onsubmit=async e=>{e.preventDefault();const m=$("#wam"),b=e.target.querySelector("[type=submit]");m.className="msg";b.disabled=true;b.textContent="Checking with WhatsApp…";
  try{const r=await api("messaging",{method:"PUT",body:JSON.stringify({wa:{enabled:$("#waen").checked,phoneId:$("#wapid").value,wabaId:$("#wawaba").value,token:$("#watok").value,appSecret:$("#wasec").value,tplName:$("#watpl").value,tplLang:$("#walang").value,version:$("#waver").value,autoReply:$("#waar").value}})});
   m.className="msg good";m.textContent="Saved."+(r.display?" Connected to "+r.display+".":"");toast("WhatsApp settings saved.");CMSG=null;setTimeout(()=>{renderMsgSet();crmLoad(true)},1200)}catch(err){m.className="msg bad";m.textContent=err.message}finally{b.disabled=false;b.textContent="Save and check WhatsApp"}};
 $("#mtf").onsubmit=async e=>{e.preventDefault();const m=$("#mtm"),b=e.target.querySelector("[type=submit]");m.className="msg";b.disabled=true;b.textContent="Checking with Facebook…";
  try{const r=await api("messaging",{method:"PUT",body:JSON.stringify({meta:{enabled:$("#mten").checked,pageId:$("#mtpid").value,pageToken:$("#mttok").value,appSecret:$("#mtsec").value,waTpl:$("#mttpl").value,waTplVar:$("#mtvar").checked}})});
   m.className="msg "+(r.subError?"bad":"good");m.textContent=r.subError?"Saved, but Facebook did not subscribe the Page to lead events: "+r.subError+" Check the token permissions.":"Saved."+(r.pageName?" Connected to "+r.pageName+".":"");toast("Lead ads settings saved.");CMSG=null;if(!r.subError)setTimeout(()=>{renderMsgSet();crmLoad(true)},1400)}catch(err){m.className="msg bad";m.textContent=err.message}finally{b.disabled=false;b.textContent="Save and connect Page"}};
 $("#mtsync").onclick=e=>metaSync(e.currentTarget,()=>{});
 const smsBody=()=>({enabled:$("#smen").checked,provider:$("#smp").value,key:$("#smk").value,route:$("#smr").value,sender:$("#sms").value,templateId:$("#smt").value,url:$("#smu").value});
 $("#smf").onsubmit=async e=>{e.preventDefault();const m=$("#smm");m.className="msg";
  try{await api("messaging",{method:"PUT",body:JSON.stringify({sms:smsBody()})});m.className="msg good";m.textContent="Saved.";toast("SMS settings saved.");CMSG=null;setTimeout(()=>{renderMsgSet();crmLoad(true)},1200)}catch(err){m.className="msg bad";m.textContent=err.message}};
 $("#watest").onclick=async e=>{const b=e.target;b.disabled=true;try{await api("messaging-test",{method:"POST",body:JSON.stringify({channel:"wa",phone:$("#watp").value})});toast("Test sent. Check WhatsApp on that phone.")}catch(err){toast(err.message,1)}finally{b.disabled=false}};
 $("#smtest").onclick=async e=>{const b=e.target,t=$("#smtx").value;b.disabled=true;try{await api("messaging-test",{method:"POST",body:JSON.stringify({channel:"sms",phone:$("#smtp").value,text:t,vars:t.split("|").map(s=>s.trim()).filter(Boolean)})});toast("Test SMS sent.")}catch(err){toast(err.message,1)}finally{b.disabled=false}}}
