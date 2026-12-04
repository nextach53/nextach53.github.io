// NEXTACH website quotation (23-11-2026). The customer chooses products + requirement + details; Super Admin makes the
// quotation PDF in our format and sends it to the customer's WhatsApp (POST checkin.nextach.in/api/quote).
// The estimate shown here uses quote.json (written by Super Admin -> Publish from the Price List) and the SAME rules as
// Super Admin (_quote_wanted in sa_app.py) - change both together.
(function () {
  var API = "https://checkin.nextach.in/api/quote";
  var WA = "919179172153";
  var HOME = "Madhya Pradesh", GST = 18;
  var STATES = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
    "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
    "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra",
    "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
    "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Outside India"];
  // product -> its requirement fields (key, label, default, min, max)
  var PRODUCTS = [
    { p: "BOOK", name: "NEXTACH BOOK", what: "Accounts, billing, GST & stock", img: "product_book.png",
      fields: [["branches", "Companies / branches", 3, 1, 1000000000], ["users", "Users (including Admin)", 5, 1, 1000000000]] },   // 29-11-2026: locations unlimited; 04-12-2026: no maximum
    { p: "PUNCH", name: "NEXTACH PUNCH", what: "Staff attendance & payroll (Android)", img: "product_punch.png",
      fields: [["users", "Users (including Admin)", 3, 1, 1000000000], ["employees", "Employees", 5, 1, 1000000000]] },
    { p: "FEE", name: "NEXTACH FEE", what: "Coaching & tutorial institutes", img: "product_fee.png",
      fields: [["branches", "Branches", 3, 1, 1000000000], ["users", "Users (including Admin)", 5, 1, 1000000000]] },
    { p: "DORMA", name: "NEXTACH DORMA", what: "Hostels & PGs", img: "product_dorma.png",
      fields: [["branches", "Branches / hostels", 3, 1, 1000000000], ["users", "Users (including Admin)", 5, 1, 1000000000]] },
    // 04-12-2026 NEXTACH DOCTOR - offered once NX-DOCTOR is in the Price List (quote.json); "employees" = doctors
    { p: "DOCTOR", name: "NEXTACH DOCTOR", what: "Clinics: WhatsApp booking, tokens & fees (Android)", img: "product_doctor.png", needsPrice: true,
      fields: [["users", "Users (including Admin)", 3, 1, 1000000000], ["employees", "Doctors", 1, 1, 1000000000]] }
  ];
  function offered(d) { return !d.needsPrice || !!PRICE["NX-" + d.p]; }
  // 04-12-2026 Products -> Default Values (quote.json "bundle"): the first numbers of every product
  function useBundle() {
    PRODUCTS.forEach(function (d) { var b = BUNDLE[d.p]; if (!b) return; d.fields.forEach(function (f) { if (b[f[0]] != null) f[2] = b[f[0]]; }); });
  }
  // 29-11-2026 (owner): NEXTACH Support includes nothing - every company / branch and user is charged, + Web Services;
  // stock locations unlimited. quote.json "bundle" (sa_app ACCESS_BUNDLE) wins over this fallback.
  // 02-12-2026 (owner): support WITH default values - BOOK / FEE / DORMA NX-PRDV (5 users + 3 branches), PUNCH NX-PNDV
  // (3 users + 5 employees); above them NX-USER (3), NX-COMP (1), NX-EMP (3). BOOK + PUNCH: PUNCH software free, NX-PNDV paid.
  var BUNDLE = { BOOK: { code: "NX-PRDV", branches: 3, users: 5 }, FEE: { code: "NX-PRDV", branches: 3, users: 5 },
    DORMA: { code: "NX-PRDV", branches: 3, users: 5 }, PUNCH: { code: "NX-PNDV", users: 3, employees: 5 } };
  var PRICE = {}, chosen = {}, req = {};
  var $ = function (id) { return document.getElementById(id); };
  var form = $("q-form");

  function inr(n) {
    var s = String(Math.round(n || 0)), head = s.slice(0, -3), tail = s.slice(-3);
    return "₹" + (head ? head.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + tail : tail);
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // 30-11-2026: the Student & Faculty App (NX-APPS) is offered once the Price List gives it a price (quote.json)
  function appsPriced() { return !!(PRICE["NX-FEFA"] && PRICE["NX-FEFA"].price > 0); }   // 02-12-2026: NX-FEFA one-time
  function clamp(v, lo, hi, d) { v = parseInt(v, 10); return isNaN(v) ? d : Math.max(lo, Math.min(hi, v)); }

  // ---- the same rules as Super Admin
  function wanted() {
    var out = [], idx = {};
    function add(code, qty, free) { if (qty > 0) { if (code in idx) out[idx[code]].qty += qty; else { idx[code] = out.length; out.push({ code: code, qty: qty, free: !!free }); } } }
    PRODUCTS.forEach(function (d) {
      var p = d.p; if (!chosen[p]) return;
      var r = req[p] || {}, b = BUNDLE[p];
      // one-time software + its NEXTACH Support + 29-11-2026: every company / branch and user asked for; ONE Access for BOOK + PUNCH
      add("NX-" + p, 1, p === "PUNCH" && chosen.BOOK);   // 26-11-2026: with BOOK the PUNCH software is free
      add(b.code, 1);                                     // 02-12-2026: one support-with-defaults line per product
      add("NX-USER", Math.ceil(Math.max(0, clamp(r.users, 1, 1000000000, b.users || 1) - (b.users || 0)) / (b.user_set || 3)));   // above the default, in sets
      if ("branches" in b) add("NX-COMP", Math.max(0, clamp(r.branches, 1, 1000000000, b.branches || 1) - (b.branches || 0)));
      if ("employees" in b) add(b.unit_code || "NX-EMP", Math.ceil(Math.max(0, clamp(r.employees, 1, 1000000000, b.employees || 1) - (b.employees || 0)) / (b.unit_set || 1)));   // employees (PUNCH) / doctors (DOCTOR)
      if (r.remote && p !== "PUNCH" && p !== "DOCTOR") add("NX-WEBS", 1);   // 27-11-2026: PUNCH - location punching is in its NEXTACH Support
      if (r.apps && p === "FEE" && appsPriced()) add("NX-FEFA", 1);   // 02-12-2026: FEE Student & Faculty App - one-time
    });
    return out;
  }

  function drawProducts() {
    $("q-prods").innerHTML = PRODUCTS.filter(offered).map(function (d) {
      return '<label class="q-prod' + (chosen[d.p] ? " on" : "") + '"><input type="checkbox" value="' + d.p + '"' + (chosen[d.p] ? " checked" : "") + '><img src="' + d.img + '" alt=""><span><b>' + d.name +
        "</b><small>" + d.what + "</small></span></label>";
    }).join("");
    $("q-prods").querySelectorAll("input").forEach(function (cb) {
      cb.addEventListener("change", function () { chosen[cb.value] = cb.checked; cb.closest(".q-prod").classList.toggle("on", cb.checked); drawReqs(); calc(); });
    });
    var ref = (location.search.match(/[?&]ref=([A-Za-z0-9-]{4,20})/) || [])[1];    // quote.html?ref=NX-AB12CD fills the referral code
    if (ref) form.ref_code.value = ref.toUpperCase();
    var want = (location.hash.match(/(book|punch|fee|dorma|doctor)/gi) || []);    // quote.html#book+punch preselects
    want.forEach(function (w) { var cb = $("q-prods").querySelector('input[value="' + w.toUpperCase() + '"]'); if (cb) { cb.checked = true; cb.dispatchEvent(new Event("change")); } });
  }

  function drawReqs() {
    var any = false;
    $("q-reqs").innerHTML = PRODUCTS.filter(function (d) { return chosen[d.p]; }).map(function (d) {
      any = true;
      var r = req[d.p] = req[d.p] || {};
      return '<div class="q-req"><h4><img src="' + d.img + '" alt="">' + d.name + "</h4><div class=\"q-grid\">" +
        d.fields.map(function (f) {
          if (r[f[0]] == null) r[f[0]] = f[2];
          return "<label>" + f[1] + '<input type="number" min="' + f[3] + '" max="' + f[4] + '" value="' + r[f[0]] + '" data-p="' + d.p + '" data-k="' + f[0] + '"></label>';
        }).join("") +
        // 27-11-2026: PUNCH - location punching (GPS in PUNCH Wave) is included in NEXTACH Support
        (d.p === "DOCTOR" ? '<p class="q-hint">Included: the WhatsApp booking bot, queue alerts and receipts on WhatsApp.</p>'
          : d.p === "PUNCH" ? '<p class="q-hint">Included: face, ID-card, Bluetooth and location (GPS) punching.</p>'
          : '<label class="q-check"><input type="checkbox" data-p="' + d.p + '" data-k="remote"' + (r.remote ? " checked" : "") + "> " +
            "Web Services - online login (use it from a browser / mobile outside your office)</label>" +
            (d.p === "BOOK" ? '<p class="q-hint">Stock locations (godowns / shops): as many as you need, free.</p>' : "") +
            (d.p === "FEE" && appsPriced() ? '<label class="q-check"><input type="checkbox" data-p="FEE" data-k="apps"' + (r.apps ? " checked" : "") + "> " +
              "Student &amp; Faculty App - phone app for faculty (daily performance, monthly targets, class attendance) and students (attendance by location, own performance)</label>" : "")) + "</div></div>";
    }).join("") || '<p class="q-hint">Choose a product above.</p>';
    $("q-reqs").querySelectorAll("input").forEach(function (i) {
      i.addEventListener("input", function () { req[i.dataset.p][i.dataset.k] = i.type === "checkbox" ? i.checked : i.value; calc(); });
    });
    $("q-pair").hidden = !(chosen.BOOK && chosen.PUNCH);
    if (!any) $("q-lines").innerHTML = '<p class="q-hint">Choose a product to see the price.</p>';
  }

  function calc() {
    var lines = wanted();
    if (!lines.length) return;
    if (!Object.keys(PRICE).length) { $("q-lines").innerHTML = '<p class="q-hint">Your quotation will show the prices.</p>'; return; }
    var net = 0, rows = lines.map(function (l) {
      var it = PRICE[l.code]; if (!it) return "";
      var amt = l.free ? 0 : l.qty * it.offer; net += amt;
      return "<tr><td>" + esc(it.details.replace(/ \(Free Software\)$/, "")) + (it.validity ? " <small>(" + esc(it.validity) + ")</small>" : "") + (l.qty > 1 ? " × " + l.qty : "") + "</td><td class=\"r\">" +
        (amt ? inr(amt) : (it.price ? "<s>" + inr(it.price * l.qty) + "</s> " : "") + "<b>Free" + (l.free ? " with BOOK" : "") + "</b>") + "</td></tr>";
    }).join("");
    var st = form.state.value, gstin = (form.gstin.value || "").toUpperCase();
    var rate = st === "Outside India" ? 0 : GST, intra = st === HOME || gstin.slice(0, 2) === "23";
    var tax = rate ? (intra ? 2 * Math.round(net * rate / 200) : Math.round(net * rate / 100)) : 0;
    $("q-lines").innerHTML = '<table class="q-tab">' + rows + '<tr class="q-net"><td>Net amount</td><td class="r">' + inr(net) + "</td></tr>" +
      "<tr><td>" + (rate ? (st ? (intra ? "CGST 9% + SGST 9%" : "IGST 18%") : "GST 18%") : "GST - not applicable") + '</td><td class="r">' + inr(tax) + "</td></tr>" +
      '<tr class="q-total"><td>Grand total</td><td class="r">' + inr(net + tax) + "</td></tr></table>";
  }

  function msg(html, ok) { var m = $("q-msg"); m.className = "q-msg " + (ok ? "ok" : "bad"); m.innerHTML = html; }

  function waFallback() {
    var f = form, names = PRODUCTS.filter(function (d) { return chosen[d.p]; }).map(function (d) {
      var r = req[d.p] || {};
      return d.name + " (" + d.fields.map(function (x) { return x[1].split(" (")[0] + ": " + r[x[0]]; }).join(", ") + (r.remote ? (d.p === "PUNCH" ? ", location punching" : ", remote login") : "") + (r.apps && d.p === "FEE" ? ", Student & Faculty App" : "") + ")";
    });
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent("Hello NEXTACH, please send me a quotation.\n\n" + names.join("\n") +
      "\n\nCompany: " + f.name.value + "\nContact: " + f.person.value + "\nCity: " + f.city.value + ", " + f.state.value +
      (f.gstin.value ? "\nGSTIN: " + f.gstin.value : "") + (f.ref_code.value ? "\nReferral code: " + f.ref_code.value : "") +
      (f.notes.value ? "\nNeed: " + f.notes.value : ""));
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = form;
    if (!Object.keys(chosen).some(function (k) { return chosen[k]; })) return msg("Please choose at least one product.");
    if (!f.name.value.trim() || !f.person.value.trim()) return msg("Please enter the company name and the contact person.");
    if ((f.mobile.value.match(/\d/g) || []).length < 10) return msg("Please enter your WhatsApp number - the quotation is sent there.");
    if (!f.city.value.trim() || !f.state.value) return msg("Please enter your city and state.");
    var body = { products: {}, notes: f.notes.value, website: f.website.value, ref_code: f.ref_code.value,
      company: { name: f.name.value, person: f.person.value, mobile: f.mobile.value, email: f.email.value, city: f.city.value,
                 state: f.state.value, gstin: f.gstin.value } };
    PRODUCTS.forEach(function (d) { if (chosen[d.p]) body.products[d.p] = req[d.p] || {}; });
    var btn = $("q-send"); btn.disabled = true; msg("Making your quotation…", true);
    fetch(API, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        btn.disabled = false;
        if (!x.ok) return msg(esc(x.d.error || "Sorry, something went wrong.") + ' <a href="' + waFallback() + '" target="_blank" rel="noopener">Send your request on WhatsApp instead</a>.');
        msg("✅ <b>Thank you!</b> Your quotation <b>" + esc(x.d.no) + "</b> (grand total <b>" + inr(x.d.total) + "</b>) is on its way to WhatsApp <b>" +
          esc(x.d.mobile) + "</b> - usually within a few minutes. Reply there to go ahead or to change anything.", true);      })
      .catch(function () {
        btn.disabled = false;
        msg('Our quotation service is busy right now. <a href="' + waFallback() + '" target="_blank" rel="noopener"><b>Send your request on WhatsApp</b></a> - we reply the same day.');
      });
  });

  $("q-state").innerHTML += STATES.map(function (s) { return '<option>' + s + "</option>"; }).join("");
  form.state.addEventListener("change", calc);
  form.gstin.addEventListener("input", calc);
  drawProducts();
  fetch("quote.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) {
    (d.items || []).forEach(function (it) { PRICE[it.code] = it; });
    if (d.bundle) { BUNDLE = d.bundle; useBundle(); }
    drawProducts();                 // 04-12-2026: products that need a price (DOCTOR) appear once quote.json is read
    if (d.home_state) HOME = d.home_state;
    if (d.gst_rate != null) GST = d.gst_rate;
    if (chosen.FEE) drawReqs();     // 30-11-2026: the Student & Faculty App tick needs the prices
    calc();
  }).catch(function () {});
})();
