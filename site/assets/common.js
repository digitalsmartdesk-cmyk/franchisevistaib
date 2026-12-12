"use strict";
/* WhatsApp number that every message goes to (FranchiseVista), international format, no plus or spaces. */
const WA_NUMBER = "916395654707";
const BRAND = (window.BRANDS || {})[window.BRAND_SLUG] || null;
const BANDS = BRAND ? BRAND.bands.map((label, i) => ({ id: "b" + i, label, rank: i })) : [];
const FIELDS = {
  format: BRAND ? BRAND.formats : [],
  funds: [["own","Mostly own funds"],["part","Part own funds, part loan"],["loan","Will need to arrange most of it"]],
  timeline: [["3m","Within 3 months"],["6m","3 to 6 months"],["later","Just exploring for now"]],
  experience: [["fnb","Food or restaurant business"],["biz","Other business"],["job","Salaried or professional"],["new","First-time entrepreneur"]],
  space: [["have","Property ready"],["looking","Looking for one"],["none","Not yet"]]
};
const POINTS = {
  timeline: { "3m":3, "6m":2, later:1 },
  experience: { fnb:3, biz:2, job:1, "new":1 },
  space: { have:3, looking:2, none:1 },
  funds: { own:3, part:2, loan:1 }
};
const label = (k, v) => { const f = (FIELDS[k] || []).find(x => x[0] === v); return f ? f[1] : (v || "—"); };
const bandLabel = id => { const b = BANDS.find(x => x.id === id); return b ? b.label : "—"; };
const bandRank = id => { const b = BANDS.find(x => x.id === id); return b ? b.rank : -1; };
function cleanPhone(p) {
  let d = String(p || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}
const phoneOk = p => /^[6-9]\d{9}$/.test(cleanPhone(p));
const todayStr = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"); };
const fmt = s => { if (!s) return "—"; const d = new Date(s + "T00:00:00Z"); return isNaN(d) ? s : d.toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric", timeZone:"UTC" }); };
function screen(l, minRank) {
  let pts = 0; for (const k in POINTS) pts += (POINTS[k][l[k]] || 0);
  let auto;
  if (bandRank(l.budget) < minRank) auto = "notfit";
  else if (!phoneOk(l.phone) || !l.city) auto = "hold";
  else auto = pts >= 7 ? "valid" : "hold";
  return { score: pts, auto };
}
function el(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  for (const k in (attrs || {})) {
    if (k === "class") n.className = attrs[k];
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), attrs[k]);
    else if (k === "text") n.textContent = attrs[k];
    else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k]);
  }
  for (const c of kids.flat(Infinity)) { if (c == null) continue; n.append(c.nodeType ? c : document.createTextNode(String(c))); }
  return n;
}
async function copyText(t, btn) {
  try { await navigator.clipboard.writeText(t); flash(btn, "Copied"); }
  catch (e) { const ta = el("textarea", { rows: "6", readonly: "true" }); ta.value = t; btn.parentNode.after(ta); ta.select(); flash(btn, "Select and copy the text below"); }
}
function flash(b, m) { const o = b.textContent; b.textContent = m; setTimeout(() => { b.textContent = o; }, 2000); }
function invalidLink(root) {
  root.replaceChildren(el("div", { class: "card" }, el("h2", { text: "This link is not valid" }), el("p", { text: "Please ask FranchiseVista for the correct link." })));
}
/* Enquiry code carried inside the WhatsApp message. */
function encodeLead(l) {
  const o = { v: 2, b: BRAND.slug, t: todayStr(), name: l.name.trim(), phone: cleanPhone(l.phone), city: l.city.trim(), format: l.format, budget: l.budget, funds: l.funds, timeline: l.timeline, experience: l.experience, space: l.space, notes: (l.notes || "").trim().slice(0, 400) };
  return "FV1:" + btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_");
}
function decodeAll(txt) {
  const out = [], re = /FV1:([A-Za-z0-9_\-=]+)/g; let m;
  while ((m = re.exec(txt || ""))) {
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")))));
      out.push(o);
    } catch (e) {}
  }
  return out;
}
