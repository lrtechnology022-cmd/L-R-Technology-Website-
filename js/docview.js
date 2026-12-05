/* Quotation / invoice template, shared by the admin panel and the public /doc page.
   Needs /js/vendor/qrcode.js loaded first. */
(function () {
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
  const fmtN = (n) => { const v = r2(n), w = Number.isInteger(v); return v.toLocaleString("en-IN", { minimumFractionDigits: w ? 0 : 2, maximumFractionDigits: 2 }); };
  const money = (n) => "₹" + fmtN(n);
  const num = (n) => fmtN(n);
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

  // Label / value rows; empty values are skipped.
  function kv(rows, cls = "dv-kv") {
    const r = rows.filter(([, v]) => String(v || "").trim());
    return r.length ? `<table class="${cls}">${r.map(([k, v]) => `<tr><th>${k}</th><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>` : "";
  }

  function render(doc, co = {}, opt = {}) {
    const t = totals(doc), isInv = doc.type === "invoice", c = doc.client || {};
    const title = isInv ? (t.taxes.length ? "Tax Invoice" : "Invoice") : "Quotation";
    const link = opt.link || "";
    const unpaid = isInv && !["Paid", "Cancelled"].includes(doc.status);
    // Payment QR: unpaid invoices ask for the exact amount; quotations allow any amount (advance).
    const payable = isInv ? unpaid && t.total > 0 : !["Rejected", "Expired"].includes(doc.status) && t.total > 0;
    const upi = payable && co.upi
      ? `upi://pay?pa=${encodeURIComponent(co.upi)}&pn=${encodeURIComponent(co.name || "L R Technology")}${isInv ? `&am=${t.total.toFixed(2)}` : ""}&cu=INR&tn=${encodeURIComponent((isInv ? "Invoice " : "Advance for ") + (doc.no || ""))}`
      : "";
    const payQr = upi || (payable && opt.payLink) || "";
    const half = t.mode === "intra";
    const taxRows = t.taxes.map((g) => half
      ? `<tr><td>CGST @ ${g.rate / 2}%</td><td>${num(g.tax / 2)}</td></tr><tr><td>SGST @ ${g.rate / 2}%</td><td>${num(g.tax - r2(g.tax / 2))}</td></tr>`
      : `<tr><td>IGST @ ${g.rate}%</td><td>${num(g.tax)}</td></tr>`).join("");
    const stamp = isInv && doc.status === "Paid" ? `<div class="dv-stamp">PAID</div>` : doc.status === "Cancelled" ? `<div class="dv-stamp x">CANCELLED</div>` : "";
    const bank = (co.bankAcc || co.bankName || co.upi) ? kv([["Account name", co.bankHolder || co.name], ["Bank", co.bankName], ["Branch", co.bankBranch], ["Account no.", co.bankAcc], ["IFSC", co.bankIfsc], ["UPI ID", co.upi]], "dv-kv dv-bk") : "";
    const paySc = payQr ? `<section class="dv-sc pay">${qrSvg(payQr, 104)}<div><h5>Scan &amp; Pay</h5><b class="amt">${isInv ? money(t.total) : "Advance payment"}</b><p>${upi ? `Open any UPI app (GPay, PhonePe, Paytm, BHIM) and scan to pay${isInv ? " the exact amount" : " the advance amount"}.` : "Scan to pay securely online by UPI, card or net banking."}</p>${upi ? `<span class="tag">UPI ID: ${esc(co.upi)}</span>` : ""}</div></section>` : "";
    const viewSc = link ? `<section class="dv-sc view">${qrSvg(link, 104)}<div><h5>Scan to view online</h5><b class="amt">${esc(doc.no || title)}</b><p>Open this ${isInv ? "invoice" : "quotation"} on your phone to view it, download the PDF and check it is genuine.</p></div></section>` : "";
    const sig = co.sigImg ?`<img src="${esc(co.sigImg)}" alt="Signature">` : "";
    return `<article class="dv">${stamp}
<header class="dv-h"><div class="dv-co"><img src="/assets/logo-mark.svg" alt="" class="dv-logo"><div><b>${esc(co.name || "L R Technology Services Pvt. Ltd.")}</b><small>Sharing Your Vision</small></div></div>
${kv([["Address", co.address], ["Phone", co.phone], ["Email", co.email], ["Website", co.website], ["GSTIN", co.gstin], ["PAN", co.pan]], "dv-kv dv-cod")}</header>
<div class="dv-tt"><h1>${title}</h1><table class="dv-meta"><tr><th>${isInv ? "Invoice" : "Quotation"} no.</th><td>${esc(doc.no || "Draft")}</td></tr><tr><th>Date</th><td>${fmtD(doc.date)}</td></tr>${doc.due ? `<tr><th>${isInv ? "Due date" : "Valid until"}</th><td>${fmtD(doc.due)}</td></tr>` : ""}${c.state ? `<tr><th>Place of supply</th><td>${esc(c.state)}</td></tr>` : ""}${doc.fromQuote ? `<tr><th>Ref. quotation</th><td>${esc(doc.fromQuote)}</td></tr>` : ""}</table></div>
<div class="dv-parties${link ? "" : " one"}"><section class="dv-card"><h4>${isInv ? "Bill to" : "Prepared for"}</h4><b class="dv-cn">${esc(c.company || c.name || "")}</b>${kv([["Attn", c.company && c.name ? c.name + (c.role ? ", " + c.role : "") : c.role], ["Address", c.address], ["Phone", c.phone], ["Email", c.email], ["GSTIN", c.gstin]])}</section>${viewSc}</div>
<table class="dv-it"><thead><tr><th>#</th><th>Description</th><th>HSN/SAC</th><th class="r">Qty</th><th class="r">Rate</th>${t.mode !== "none" ? `<th class="r">GST</th>` : ""}<th class="r">Amount</th></tr></thead><tbody>
${t.lines.map((l, i) => `<tr><td>${i + 1}</td><td>${esc(l.d).replace(/\n/g, "<br>")}</td><td>${esc(l.hsn || "")}</td><td class="r">${esc(r2(l.qty))}${l.unit ? " " + esc(l.unit) : ""}</td><td class="r">${num(l.rate)}</td>${t.mode !== "none" ? `<td class="r">${esc(Number(l.gst) || 0)}%</td>` : ""}<td class="r">${num(l.amount)}</td></tr>`).join("") || `<tr><td colspan="7" class="dv-empty">No items</td></tr>`}
</tbody></table>
<div class="dv-sum"><div class="dv-words"><small>Amount in words</small><b>${inWords(t.total)}</b>
</div>
<table class="dv-tot"><tr><td>Subtotal</td><td>${num(t.sub)}</td></tr>${t.disc ? `<tr><td>Discount</td><td>− ${num(t.disc)}</td></tr><tr><td>Taxable value</td><td>${num(t.taxable)}</td></tr>` : ""}${taxRows}${t.round ? `<tr><td>Round off</td><td>${t.round > 0 ? "+" : "−"} ${num(Math.abs(t.round))}</td></tr>` : ""}<tr class="g"><td>Total</td><td>${money(t.total)}</td></tr></table></div>
${bank || paySc ? `<div class="dv-parties dv-payrow${bank && paySc ? "" : " one"}">${bank ? `<section class="dv-card dv-bankc"><h4>Bank details for payment</h4>${bank}</section>` : ""}${paySc}</div>` : ""}
<div class="dv-foot"><div class="dv-notes">${doc.notes ? `<div><small>Notes</small><p>${esc(doc.notes).replace(/\n/g, "<br>")}</p></div>` : ""}${doc.terms ? `<div><small>Terms &amp; conditions</small><p>${esc(doc.terms).replace(/\n/g, "<br>")}</p></div>` : ""}</div>
<div class="dv-sig">${sig}<b>${esc(co.sigName || "")}</b><span>${esc(co.sigTitle || "Authorised Signatory")}</span><small>For ${esc(co.name || "L R Technology Services Pvt. Ltd.")}</small></div></div>
<footer class="dv-ft"><b>Thank you for your business!</b><span>This is a system-generated ${isInv ? "invoice" : "quotation"} and is valid without a physical signature.${link ? " Scan the QR code to view the online copy." : ""}</span>${co.website || co.phone ? `<em>${esc([co.website, co.phone].filter(Boolean).join("  ·  "))}</em>` : ""}</footer>
</article>`;
  }

  window.LRTDoc = { render, totals, inWords, money };
})();
