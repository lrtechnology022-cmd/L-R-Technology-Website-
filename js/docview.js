/* Quotation / invoice template, shared by the admin panel and the public /doc page.
   Needs /js/vendor/qrcode.js loaded first. */
(function () {
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
  const money = (n) => "₹" + r2(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = (n) => r2(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtD = (d) => { if (!d) return ""; const x = new Date(d + "T00:00:00"); return isNaN(x) ? esc(d) : x.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); };

  // Amount in words, Indian numbering (lakh, crore).
  const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : ""));
  const three = (n) => (n >= 100 ? ONES[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + two(n % 100) : "") : two(n));
  function words(n) {
    n = Math.floor(n);
    if (n === 0) return "Zero";
    const parts = [];
    const cr = Math.floor(n / 1e7); n %= 1e7;
    const lk = Math.floor(n / 1e5); n %= 1e5;
    const th = Math.floor(n / 1e3); n %= 1e3;
    if (cr) parts.push(words(cr) + " Crore");
    if (lk) parts.push(two(lk) + " Lakh");
    if (th) parts.push(two(th) + " Thousand");
    if (n) parts.push(three(n));
    return parts.join(" ");
  }
  function inWords(total) {
    const rupees = Math.floor(r2(total)), paise = Math.round((r2(total) - rupees) * 100);
    return "Rupees " + words(rupees) + (paise ? " and " + two(paise) + " Paise" : "") + " Only";
  }

  // Totals: line amounts, discount spread proportionally, GST grouped by rate.
  function totals(doc) {
    const items = (doc.items || []).filter((i) => i && (i.d || Number(i.rate)));
    const lines = items.map((i) => ({ ...i, amount: r2((Number(i.qty) || 0) * (Number(i.rate) || 0)) }));
    const sub = r2(lines.reduce((s, l) => s + l.amount, 0));
    const disc = Math.min(sub, Math.max(0, r2(doc.discount)));
    const ratio = sub ? (sub - disc) / sub : 0;
    const mode = doc.taxMode || "intra";
    const groups = {};
    lines.forEach((l) => {
      const rate = mode === "none" ? 0 : Number(l.gst) || 0;
      const taxable = l.amount * ratio;
      if (!groups[rate]) groups[rate] = { rate, taxable: 0, tax: 0 };
      groups[rate].taxable += taxable;
      groups[rate].tax += (taxable * rate) / 100;
    });
    const taxes = Object.values(groups).filter((g) => g.rate > 0).map((g) => ({ rate: g.rate, taxable: r2(g.taxable), tax: r2(g.tax) }));
    const taxable = r2(sub - disc), tax = r2(taxes.reduce((s, g) => s + g.tax, 0));
    const exact = r2(taxable + tax), total = Math.round(exact), round = r2(total - exact);
    return { lines, sub, disc, taxable, taxes, tax, round, total, mode };
  }

  function qrSvg(text, px) {
    try {
      const q = qrcode(0, "M"); q.addData(text); q.make();
      return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }).replace("<svg ", `<svg width="${px}" height="${px}" `);
    } catch { return ""; }
  }

  function render(doc, co = {}, opt = {}) {
    const t = totals(doc), isInv = doc.type === "invoice", c = doc.client || {};
    const title = isInv ? (t.taxes.length ? "Tax Invoice" : "Invoice") : "Quotation";
    const link = opt.link || "";
    const unpaid = isInv && !["Paid", "Cancelled"].includes(doc.status);
    const upi = isInv && unpaid && co.upi && t.total > 0
      ? `upi://pay?pa=${encodeURIComponent(co.upi)}&pn=${encodeURIComponent(co.name || "L R Technology")}&am=${t.total.toFixed(2)}&cu=INR&tn=${encodeURIComponent(doc.no || "Invoice")}`
      : "";
    const half = t.mode === "intra";
    const taxRows = t.taxes.map((g) => half
      ? `<tr><td>CGST @ ${g.rate / 2}%</td><td>${num(g.tax / 2)}</td></tr><tr><td>SGST @ ${g.rate / 2}%</td><td>${num(g.tax - r2(g.tax / 2))}</td></tr>`
      : `<tr><td>IGST @ ${g.rate}%</td><td>${num(g.tax)}</td></tr>`).join("");
    const stamp = isInv && doc.status === "Paid" ? `<div class="dv-stamp">PAID</div>` : doc.status === "Cancelled" ? `<div class="dv-stamp x">CANCELLED</div>` : "";
    const sig = co.sigImg ? `<img src="${esc(co.sigImg)}" alt="Signature">` : "";
    return `<article class="dv">${stamp}
<header class="dv-h"><div class="dv-co"><img src="/assets/logo-mark.svg" alt="" class="dv-logo"><div><b>${esc(co.name || "L R Technology Services Pvt. Ltd.")}</b><small>Sharing Your Vision</small></div></div>
<div class="dv-cod">${esc(co.address || "").replace(/\n/g, "<br>")}${co.phone ? `<br>${esc(co.phone)}` : ""}${co.email ? ` · ${esc(co.email)}` : ""}${co.website ? `<br>${esc(co.website)}` : ""}${co.gstin ? `<br><b>GSTIN:</b> ${esc(co.gstin)}` : ""}${co.pan ? ` · <b>PAN:</b> ${esc(co.pan)}` : ""}</div></header>
<div class="dv-tt"><h1>${title}</h1><table class="dv-meta"><tr><th>${isInv ? "Invoice" : "Quotation"} no.</th><td>${esc(doc.no || "Draft")}</td></tr><tr><th>Date</th><td>${fmtD(doc.date)}</td></tr>${doc.due ? `<tr><th>${isInv ? "Due date" : "Valid until"}</th><td>${fmtD(doc.due)}</td></tr>` : ""}${c.state ? `<tr><th>Place of supply</th><td>${esc(c.state)}</td></tr>` : ""}${doc.fromQuote ? `<tr><th>Ref. quotation</th><td>${esc(doc.fromQuote)}</td></tr>` : ""}</table></div>
<section class="dv-to"><small>${isInv ? "Bill to" : "Prepared for"}</small><b>${esc(c.company || c.name || "")}</b>${c.company && c.name ? `<span>Attn: ${esc(c.name)}${c.role ? ", " + esc(c.role) : ""}</span>` : c.role ? `<span>${esc(c.role)}</span>` : ""}${c.address ? `<span>${esc(c.address).replace(/\n/g, "<br>")}</span>` : ""}${c.phone || c.email ? `<span>${esc([c.phone, c.email].filter(Boolean).join(" · "))}</span>` : ""}${c.gstin ? `<span><b>GSTIN:</b> ${esc(c.gstin)}</span>` : ""}</section>
<table class="dv-it"><thead><tr><th>#</th><th>Description</th><th>HSN/SAC</th><th class="r">Qty</th><th class="r">Rate</th>${t.mode !== "none" ? `<th class="r">GST</th>` : ""}<th class="r">Amount</th></tr></thead><tbody>
${t.lines.map((l, i) => `<tr><td>${i + 1}</td><td>${esc(l.d).replace(/\n/g, "<br>")}</td><td>${esc(l.hsn || "")}</td><td class="r">${esc(r2(l.qty))}${l.unit ? " " + esc(l.unit) : ""}</td><td class="r">${num(l.rate)}</td>${t.mode !== "none" ? `<td class="r">${esc(Number(l.gst) || 0)}%</td>` : ""}<td class="r">${num(l.amount)}</td></tr>`).join("") || `<tr><td colspan="7" class="dv-empty">No items</td></tr>`}
</tbody></table>
<div class="dv-sum"><div class="dv-words"><small>Amount in words</small><b>${inWords(t.total)}</b>
${isInv && (co.bankName || co.bankAcc) ? `<div class="dv-bank"><small>Bank details</small>${co.bankHolder ? `<span>A/c name: <b>${esc(co.bankHolder)}</b></span>` : ""}${co.bankName ? `<span>Bank: <b>${esc(co.bankName)}</b>${co.bankBranch ? ", " + esc(co.bankBranch) : ""}</span>` : ""}${co.bankAcc ? `<span>A/c no.: <b>${esc(co.bankAcc)}</b></span>` : ""}${co.bankIfsc ? `<span>IFSC: <b>${esc(co.bankIfsc)}</b></span>` : ""}</div>` : ""}</div>
<table class="dv-tot"><tr><td>Subtotal</td><td>${num(t.sub)}</td></tr>${t.disc ? `<tr><td>Discount</td><td>− ${num(t.disc)}</td></tr><tr><td>Taxable value</td><td>${num(t.taxable)}</td></tr>` : ""}${taxRows}${t.round ? `<tr><td>Round off</td><td>${t.round > 0 ? "+" : "−"} ${num(Math.abs(t.round))}</td></tr>` : ""}<tr class="g"><td>Total</td><td>${money(t.total)}</td></tr></table></div>
<div class="dv-foot"><div class="dv-notes">${doc.notes ? `<div><small>Notes</small><p>${esc(doc.notes).replace(/\n/g, "<br>")}</p></div>` : ""}${doc.terms ? `<div><small>Terms &amp; conditions</small><p>${esc(doc.terms).replace(/\n/g, "<br>")}</p></div>` : ""}</div>
<div class="dv-qrs">${upi ? `<figure>${qrSvg(upi, 96)}<figcaption><b>Scan to pay</b>Any UPI app · ${money(t.total)}</figcaption></figure>` : ""}${link ? `<figure>${qrSvg(link, 96)}<figcaption><b>Scan to ${isInv && unpaid ? "view &amp; pay" : "view &amp; verify"}</b>online copy</figcaption></figure>` : ""}</div>
<div class="dv-sig">${sig}<b>${esc(co.sigName || "")}</b><span>${esc(co.sigTitle || "Authorised Signatory")}</span><small>For ${esc(co.name || "L R Technology Services Pvt. Ltd.")}</small></div></div>
<footer class="dv-ft">This is a computer-generated ${isInv ? "invoice" : "quotation"}.${link ? ` Verify it at ${esc(link.replace(/^https?:\/\//, ""))}` : ""}</footer>
</article>`;
  }

  window.LRTDoc = { render, totals, inWords, money };
})();
