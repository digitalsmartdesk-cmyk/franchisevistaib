/* One entry per brand. The key is the slug used in the brand and screening URLs.
   code: random code used in the prospect-facing enquiry link (/enquiry/<code>/), so the brand name is not in that address.
   formats: [id, label] shown to prospects.  bands: investment bands, lowest first.
   minRank: index of the lowest band that counts as a valid lead (0 = no minimum).
   Items marked TODO are placeholders until confirmed with the brand. */
window.BRANDS = {
  samocha: {
    name: "Samocha", slug: "samocha", code: "kt6fcf",
    formats: [["takeaway","A takeaway outlet (about 100–150 sq ft)"],["cafe","A café outlet (about 350–500 sq ft)"],["unsure","Not sure yet"]],
    bands: ["Under ₹7 lakh","₹7–10 lakh","₹10–15 lakh","₹15 lakh and above"],
    minRank: 1
  },
  kakas: {
    name: "Kaka's Kabab 'N' Chicken", slug: "kakas", code: "dh3fkf",
    formats: [["cloud","A cloud kitchen (about 250–300 sq ft)"],["qsr","A QSR outlet (about 500–600 sq ft)"],["cdr","A CDR outlet (about 800–1000 sq ft)"],["unsure","Not sure yet"]],
    /* TODO confirm whether the franchise fee is inside or on top of the initial investment (see private BUSINESS_RULES.md). */
    bands: ["Under ₹8 lakh","₹8–12 lakh","₹12–20 lakh","₹20 lakh and above"],
    minRank: 1
  },
  barista: {
    name: "Barista", slug: "barista", code: "kf3vs8",
    formats: [["hybrid","A hybrid café (about 1200–1500 sq ft, all-day dine-in)"],["cafe","A café (about 600–1000 sq ft)"],["kiosk","A kiosk (about 200–600 sq ft)"],["unsure","Not sure yet"]],
    bands: ["Under ₹10 lakh","₹10–25 lakh","₹25–50 lakh","₹50 lakh and above"], /* TODO the brand deck gives no investment figures; confirm per format */
    minRank: 0 /* TODO set the real minimum */
  },
  sanjivani: {
    name: "Sanjivani", slug: "sanjivani", code: "k564sw",
    formats: [["block","A block or area centre (about 200–300 sq ft)"],["district","A district centre (about 800–1000 sq ft)"],["research","A large research centre (about 1500–2000 sq ft)"],["unsure","Not sure yet"]],
    bands: ["Under ₹5 lakh","₹5–10 lakh","₹10–30 lakh","₹30 lakh and above"],
    minRank: 1
  }
  ,
  demolaundry: {
    name: "DemoWash Laundry (demo)", slug: "demolaundry", code: "m7x2qd",
    /* DEMO brand for showing brands the tool. */
    formats: [["standard","Standard model (one 15 kg washer and dryer)"],["plus","Plus model (15 kg and 10 kg machines)"],["premium","Premium model (18 kg and 10 kg machines, combo)"],["unsure","Not sure yet"]],
    bands: ["Under ₹13 lakh","₹13–16 lakh","₹16–23 lakh","₹23 lakh and above"],
    minRank: 1
  }
};
