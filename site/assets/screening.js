"use strict";
const app = document.getElementById("app");
if (!BRAND) { invalidLink(app); } else {
const CHECKS = [["id","Identity confirmed on call"],["funds","Funds confirmed"],["loc","Location suitable"],["bg","Background reviewed"],["meet","Meeting or call held"]];
const DECISIONS = [["pending","Pending"],["accept","Accept"],["info","Needs more information"],["reject","Reject"],["existing","Already in our records"]];
const AUTO = { valid:"Strong fit", hold:"Needs a closer look", notfit:"Below minimum investment" };
const KEY = "franchise_screening_v2_" + BRAND.slug;
let state = { minRank: BRAND.minRank || 0, leads: [] }, persisted = true, filter = "all", listEl, countEl;
try { const r = localStorage.getItem(KEY); if (r) { const o = JSON.parse(r); if (o && Array.isArray(o.leads)) state = { minRank: typeof o.minRank === "number" ? o.minRank : state.minRank, leads: o.leads }; } } catch (e) { persisted = false; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { persisted = false; const w = document.getElementById("warn"); if (w) w.hidden = false; } }
function parseLeads(txt) {
  const res = { ok: [], other: 0, bad: 0 };
  decodeAll(txt).forEach(o => {
    const s = (v, n) => String(v == null ? "" : v).slice(0, n);
    if (o.b && o.b !== BRAND.slug) { res.other++; return; }
    const okf = (k, v) => (FIELDS[k] || []).some(x => x[0] === v) ? v : "";
    const l = { name: s(o.name, 80), phone: cleanPhone(s(o.phone, 20)), city: s(o.city, 60), format: okf("format", o.format), budget: BANDS.some(b => b.id === o.budget) ? o.budget : "", funds: okf("funds", o.funds), timeline: okf("timeline", o.timeline), experience: okf("experience", o.experience), space: okf("space", o.space), notes: s(o.notes, 400), receivedAt: s(o.t, 10) };
    if (l.name && phoneOk(l.phone)) res.ok.push(l); else res.bad++;
  });
  return res;
}
function replyText(l) {
  const d = DECISIONS.find(x => x[0] === l.decision)[1];
  const lines = ["Lead update: " + BRAND.name, "Name: " + l.name, "Mobile: " + l.phone, "City: " + l.city, "Decision: " + d + (l.decidedAt ? " (" + fmt(l.decidedAt) + ")" : "")];
  if (l.decision === "existing") lines.push("This lead is already in our records.");
  if (l.comment) lines.push("Comments: " + l.comment);
  return lines.join("\n");
}
const decisionsText = () => state.leads.length ? state.leads.map(replyText).join("\n\n---\n\n") : "No candidates yet.";
function toCsv() {
  const q = v => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
  const rows = [["Name","Phone","City","Format","Investment","Funding","Start","Background","Location","Decision","Decision date","Comments"].map(q).join(",")];
  state.leads.forEach(l => rows.push([l.name,l.phone,l.city,label("format",l.format),bandLabel(l.budget),label("funds",l.funds),label("timeline",l.timeline),label("experience",l.experience),label("space",l.space),DECISIONS.find(x => x[0] === l.decision)[1],l.decidedAt||"",l.comment||""].map(q).join(",")));
  return rows.join("\n");
}
function build() {
  app.replaceChildren();
  app.append(el("div", { class: "note", id: "warn", hidden: persisted, text: "This browser is not keeping saved data, so your work will be lost when you close this page. Use Copy backup often." }));
  const sel = el("select", { onchange: () => { state.minRank = Number(sel.value); save(); refresh(); } }, BANDS.map(b => el("option", { value: String(b.rank), selected: b.rank === state.minRank, text: b.label })));
  app.append(el("div", { class: "box" }, el("h3", { text: "Your minimum investment" }), el("div", { class: "toolbar" }, el("span", { text: "Candidates below this band are marked as below minimum:" }), sel), el("div", { class: "note", text: "The fit label is only a starting point from the candidate's own answers and your minimum. Your calls and checks decide." })));
  const ta = el("textarea", { rows: "3", placeholder: "Paste one or more enquiry messages here (each contains a code starting FV1:)" }), msg = el("div", { class: "msg" });
  app.append(el("div", { class: "box" }, el("h3", { text: "Add candidates" }), ta, el("div", { class: "toolbar" }, el("button", { class: "btn p sm", text: "Add", onclick: () => {
    const r = parseLeads(ta.value);
    if (!r.ok.length && !r.other) { msg.textContent = "No valid enquiry found in that text."; return; }
    let added = 0, dup = 0;
    r.ok.forEach(l => { if (state.leads.some(x => x.phone === l.phone && x.name.toLowerCase() === l.name.toLowerCase())) { dup++; return; } state.leads.push(Object.assign({}, l, { id: "l" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), addedAt: todayStr(), checks: {}, decision: "pending", comment: "" })); added++; });
    save(); ta.value = "";
    msg.textContent = added + " added" + (dup ? ", " + dup + " already in the list" : "") + (r.other ? ". " + r.other + " belong to a different brand and were skipped" : "") + ".";
    refresh();
  } }), msg)));
  const filt = el("select", { onchange: () => { filter = filt.value; refresh(); } }, [["all","All candidates"]].concat(DECISIONS).map(([v, t]) => el("option", { value: v, text: t })));
  countEl = el("span", { class: "note" });
  const b1 = el("button", { class: "btn g sm", text: "Copy decisions as text", onclick: () => copyText(decisionsText(), b1) });
  const b2 = el("button", { class: "btn g sm", text: "Copy as CSV", onclick: () => copyText(toCsv(), b2) });
  const b3 = el("button", { class: "btn g sm", text: "Copy backup", onclick: () => copyText("FSBACKUP:" + btoa(unescape(encodeURIComponent(JSON.stringify(state)))), b3) });
  const b4 = el("button", { class: "btn g sm", text: "Restore backup", onclick: () => {
    const box = el("textarea", { rows: "3", placeholder: "Paste a backup (starts FSBACKUP:)" });
    const go = el("button", { class: "btn p sm", text: "Restore", onclick: () => { try { const m = /FSBACKUP:([A-Za-z0-9+/=]+)/.exec(box.value); const o = JSON.parse(decodeURIComponent(escape(atob(m[1])))); if (!Array.isArray(o.leads)) throw 0; state = { minRank: typeof o.minRank === "number" ? o.minRank : 0, leads: o.leads }; save(); build(); } catch (e) { go.textContent = "Not a valid backup"; } } });
    b4.parentNode.after(el("div", null, box, go));
  } });
  app.append(el("div", { class: "toolbar" }, filt, countEl, b1, b2, b3, b4));
  listEl = el("div"); app.append(listEl); refresh();
}
function refresh() {
  listEl.replaceChildren();
  const phones = {}; state.leads.forEach(l => { phones[l.phone] = (phones[l.phone] || 0) + 1; });
  const shown = state.leads.filter(l => filter === "all" || l.decision === filter).slice().reverse();
  countEl.textContent = shown.length + " shown of " + state.leads.length;
  if (!shown.length) listEl.append(el("div", { class: "empty", text: state.leads.length ? "No candidates with this decision." : "No candidates yet. Paste the enquiry messages above to begin." }));
  shown.forEach(l => listEl.append(card(l, phones[l.phone] > 1)));
}
function card(l, dup) {
  const sc = screen(l, state.minRank), g = (k, v) => el("div", null, el("b", { text: k }), el("span", { text: v }));
  const decSel = el("select", { onchange: () => { l.decision = decSel.value; l.decidedAt = decSel.value === "pending" ? "" : todayStr(); save(); refresh(); } }, DECISIONS.map(([v, t]) => el("option", { value: v, text: t, selected: v === l.decision })));
  const cm = el("textarea", { placeholder: "Your comments or reason for the decision" }); cm.value = l.comment || "";
  cm.addEventListener("change", () => { l.comment = cm.value.slice(0, 1000); save(); refresh(); });
  const checks = el("div", { class: "checks" }, CHECKS.map(([k, t]) => { const cb = el("input", { type: "checkbox" }); cb.checked = !!(l.checks && l.checks[k]); cb.addEventListener("change", () => { l.checks = l.checks || {}; l.checks[k] = cb.checked; save(); }); return el("label", null, cb, t); }));
  const del = el("button", { class: "btn g sm", text: "Remove", onclick: () => { if (del.dataset.s === "1") { state.leads = state.leads.filter(x => x.id !== l.id); save(); refresh(); } else { del.dataset.s = "1"; del.textContent = "Click again to confirm"; setTimeout(() => { del.dataset.s = ""; del.textContent = "Remove"; }, 2500); } } });
  const send = el("a", { class: "btn p sm", href: "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(replyText(l)), target: "_blank", rel: "noopener", style: "text-decoration:none;display:inline-block", text: "Send decision on WhatsApp" });
  const rep = el("button", { class: "btn g sm", text: "Copy instead", onclick: () => copyText(replyText(l), rep) });
  return el("div", { class: "lead dec-" + l.decision },
    el("div", { class: "h" }, el("span", { class: "nm", text: l.name }), el("span", null, dup ? el("span", { class: "pill dup", text: "Duplicate" }) : null, " ", el("span", { class: "pill " + sc.auto, text: AUTO[sc.auto] + " · " + sc.score + "/12" }))),
    el("div", { class: "meta", text: l.phone + " · " + l.city + " · received " + fmt(l.receivedAt || l.addedAt) }),
    el("div", { class: "grid" }, g("Format", label("format", l.format)), g("Investment", bandLabel(l.budget)), g("Funding", label("funds", l.funds)), g("Start", label("timeline", l.timeline)), g("Background", label("experience", l.experience)), g("Location", label("space", l.space))),
    l.notes ? el("div", { class: "note", text: "Candidate note: " + l.notes }) : null, checks,
    el("div", { class: "ctl" }, el("span", { class: "note", text: "Decision" }), decSel, send, rep, del), cm);
}
build();
}
