"use strict";
const view = document.getElementById("view");
if (!BRAND) { invalidLink(view); } else {
let draft = { name:"", phone:"", city:"", format:"", budget:"", funds:"", timeline:"", experience:"", space:"", notes:"", consent:false };
let step = 0;
function radio(name, key, list) {
  const wrap = el("div", { class: "opts" });
  list.forEach(([v, t]) => {
    const inp = el("input", { type: "radio", name: name, value: v }); inp.checked = draft[key] === v;
    const row = el("label", { class: "opt" + (inp.checked ? " sel" : "") }, inp, el("span", { text: t }));
    inp.addEventListener("change", () => { draft[key] = v; wrap.querySelectorAll(".opt").forEach(o => o.classList.remove("sel")); row.classList.add("sel"); });
    wrap.append(row);
  });
  return wrap;
}
function textField(key, labelText, type, ph) {
  const inp = el("input", { type: type || "text", placeholder: ph || "", autocomplete: key === "name" ? "name" : key === "phone" ? "tel" : "off" });
  inp.value = draft[key]; inp.addEventListener("input", () => { draft[key] = inp.value; });
  return [el("label", { class: "f", text: labelText }), inp];
}
const STEP_DEFS = [
  { head:"Step 1 of 4", q:"About you", body: () => [textField("name","Your full name"), textField("phone","Mobile number","tel","10-digit number"), textField("city","City where you want to open","text","e.g. Jaipur")],
    check: () => { if (draft.name.trim().length < 2) return "Please enter your name."; if (!phoneOk(draft.phone)) return "Please enter a valid 10-digit mobile number."; if (!draft.city.trim()) return "Please tell us the city."; } },
  { head:"Step 2 of 4", q:"Your investment plans", body: () => [
      el("label",{class:"f",text:"Which format interests you?"}), radio("fmt","format",FIELDS.format),
      el("label",{class:"f",text:"Investment you are comfortable with"}), radio("bud","budget",BANDS.map(b => [b.id, b.label])),
      el("label",{class:"f",text:"How will you fund it?"}), radio("fun","funds",FIELDS.funds)],
    check: () => { if (!draft.format || !draft.budget || !draft.funds) return "Please choose an option in each question."; } },
  { head:"Step 3 of 4", q:"How ready are you?", body: () => [
      el("label",{class:"f",text:"When would you like to start?"}), radio("tl","timeline",FIELDS.timeline),
      el("label",{class:"f",text:"Your background"}), radio("exp","experience",FIELDS.experience),
      el("label",{class:"f",text:"Do you have a location?"}), radio("sp","space",FIELDS.space)],
    check: () => { if (!draft.timeline || !draft.experience || !draft.space) return "Please choose an option in each question."; } },
  { head:"Step 4 of 4", q:"Almost done", body: () => {
      const ta = el("textarea", { rows:"3", placeholder:"Anything you would like us to know (optional)" }); ta.value = draft.notes; ta.addEventListener("input", () => { draft.notes = ta.value; });
      const cb = el("input", { type:"checkbox" }); cb.checked = draft.consent; cb.addEventListener("change", () => { draft.consent = cb.checked; });
      return [el("label",{class:"f",text:"Notes"}), ta, el("label",{class:"consent"}, cb, el("span",{text:"I agree that FranchiseVista may store these details and share them with the franchise brand I am enquiring about, and contact me by phone or WhatsApp about this enquiry. I can ask for my details to be deleted at any time."}))];
    }, check: () => { if (!draft.consent) return "Please tick the consent box to continue."; } }
];
function renderForm() {
  view.replaceChildren();
  const s = STEP_DEFS[step], err = el("div", { class: "err" });
  const bar = el("div", { class: "steps" }, STEP_DEFS.map((_, i) => el("i", { class: i <= step ? "d" : "" })));
  const back = step > 0 ? el("button", { class: "btn g", text: "Back", onclick: () => { step--; renderForm(); } }) : null;
  const next = el("button", { class: "btn p", text: step === STEP_DEFS.length - 1 ? "Submit" : "Continue", onclick: () => {
    const m = s.check(); if (m) { err.textContent = m; return; }
    if (step === STEP_DEFS.length - 1) renderDone(); else { step++; renderForm(); window.scrollTo(0, 0); }
  } });
  view.append(el("div", { class: "card" }, bar, el("div", { class: "stephead", text: s.head }), el("h2", { class: "q", text: s.q }), s.body(), err, el("div", { class: "row" }, back, next)));
}
function summaryText(l) {
  return ["Franchise enquiry: " + BRAND.name, "Name: " + l.name.trim(), "Mobile: " + cleanPhone(l.phone), "City: " + l.city.trim(), "Format: " + label("format", l.format), "Investment: " + bandLabel(l.budget), "Funding: " + label("funds", l.funds), "Start: " + label("timeline", l.timeline), "Background: " + label("experience", l.experience), "Location: " + label("space", l.space)].join("\n");
}
function renderDone() {
  view.replaceChildren();
  const msg = summaryText(draft) + "\n\n" + encodeLead(draft);
  const row = el("div", { class: "row" });
  row.append(el("a", { class: "btn a", href: "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg), target: "_blank", rel: "noopener", style: "text-decoration:none", text: "Send on WhatsApp" }));
  const cp = el("button", { class: "btn p", text: "Copy my details", onclick: () => copyText(msg, cp) }); row.append(cp);
  view.append(el("div", { class: "card" },
    el("div", { class: "done" }, el("h2", { text: "Thank you, " + draft.name.trim().split(" ")[0] + "." }), el("p", { text: "Your details are ready. Tap Send on WhatsApp, then press send in WhatsApp so that we receive them." })),
    el("div", { class: "sumbox", text: msg }), row, el("p", { class: "note", text: "Your enquiry is not complete until the message reaches us on WhatsApp." })));
}
renderForm();
}
