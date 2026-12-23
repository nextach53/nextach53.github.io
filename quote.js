// NEXTACH website "Get your quotation" (04-12-2026, owner): NO prices on the site. The customer chooses products, enters the
// requirement and company details; it goes to Super Admin (POST checkin.nextach.in/api/quote) as a requirement request.
// The owner prepares the quotation by hand and sends it on WhatsApp. quote.html?ref=CODE fills the referral code.
(function () {
  var API = "https://checkin.nextach.in/api/quote";
  var WA = "919179172153";
  var STATES = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
    "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
    "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra",
    "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
    "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Outside India"];
  // product -> its requirement fields (key, label, default, min, max)
  var PRODUCTS = [
    // 11-12-2026 NEXTACH ASHIYANA: launched on the website (11-12-2026).
    // "employees" = the number of SOCIETIES (Super Admin reads it so); 1 included, extra societies in sets of 3
    { p: "ASHIYANA", name: "NEXTACH ASHIYANA", what: "Housing societies: maintenance bills, receipts & dues (Android)", img: "product_ashiyana.png",
      fields: [["users", "Users (including Admin)", 3, 1, 1000000000], ["employees", "Societies", 1, 1, 1000000000]] },
    { p: "BOOK", name: "NEXTACH BOOK", what: "Accounts, billing, GST & stock", img: "product_book.png",
      fields: [["branches", "Companies / branches", 1, 1, 1000000000], ["users", "Users (including Admin)", 3, 1, 1000000000]] },
    // 23-12-2026 NEXTACH DAIRYBHAI: launched on the website; customers are unlimited, only users are counted
    { p: "DAIRYBHAI", name: "NEXTACH DAIRYBHAI", what: "Milk parlours: daily delivery, brand order & monthly bills (Android)", img: "product_dairybhai.png",
      fields: [["users", "Users (including Admin)", 3, 1, 1000000000]] },
    { p: "DOCTOR", name: "NEXTACH DOCTOR", what: "Clinics: WhatsApp booking, tokens & fees (Android)", img: "product_doctor.png",
      fields: [["users", "Users (including Admin)", 3, 1, 1000000000], ["employees", "Doctors", 1, 1, 1000000000]] },
    { p: "DORMA", name: "NEXTACH DORMA", what: "Hostels & PGs", img: "product_dorma.png",
      fields: [["branches", "Branches / hostels", 1, 1, 1000000000], ["users", "Users (including Admin)", 3, 1, 1000000000]] },
    // 08-12-2026 NEXTACH DRIVE: listed only when asked for (quote.html#drive) until it is on the website - then remove "soon"
    { p: "DRIVE", name: "NEXTACH DRIVE", what: "Travel agents: bookings, drivers & fares (Android)", img: "product_drive.png", soon: true,
      fields: [["users", "Users (including Admin)", 3, 1, 1000000000]] },     // 10-12-2026 (owner): vehicles unlimited + free
    { p: "FEE", name: "NEXTACH FEE", what: "Coaching & tutorial institutes", img: "product_fee.png",
      fields: [["branches", "Branches", 1, 1, 1000000000], ["users", "Users (including Admin)", 3, 1, 1000000000]] },
    // 14-12-2026 NEXTACH ONDUTY: launched on the website (14-12-2026)
    // "employees" = the number of OPTIONS (Super Admin reads it so); 50 included, extra options in sets of 50
    { p: "ONDUTY", name: "NEXTACH ONDUTY", what: "WhatsApp bot for any business (Android)", img: "product_onduty.png",
      fields: [["users", "Users (including Admin)", 3, 1, 1000000000], ["employees", "Menu options", 50, 1, 1000000000]] },
    { p: "PUNCH", name: "NEXTACH PUNCH", what: "Staff attendance & payroll (Android)", img: "product_punch.png",
      fields: [["users", "Users (including Admin)", 3, 1, 1000000000], ["employees", "Employees", 3, 1, 1000000000]] }
  ];
  // a product not out yet ("soon") is listed only when the link asks for it (quote.html#drive, #ashiyana)
  PRODUCTS = PRODUCTS.filter(function (d) { return !d.soon || new RegExp(d.p, "i").test(location.hash); });
  var chosen = {}, req = {};
  var $ = function (id) { return document.getElementById(id); };
  var form = $("q-form");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function drawProducts() {
    $("q-prods").innerHTML = PRODUCTS.map(function (d) {
      return '<label class="q-prod' + (chosen[d.p] ? " on" : "") + '"><input type="checkbox" value="' + d.p + '"' + (chosen[d.p] ? " checked" : "") + '><img src="' + d.img + '" alt=""><span><b>' + d.name +
        "</b><small>" + d.what + "</small></span></label>";
    }).join("");
    $("q-prods").querySelectorAll("input").forEach(function (cb) {
      cb.addEventListener("change", function () { chosen[cb.value] = cb.checked; cb.closest(".q-prod").classList.toggle("on", cb.checked); drawReqs(); summary(); });
    });
    var ref = (location.search.match(/[?&]ref=([A-Za-z0-9-]{4,20})/) || [])[1];    // quote.html?ref=NX-AB12CD fills the referral code
    if (ref) form.ref_code.value = ref.toUpperCase();
    var want = (location.hash.match(/(ashiyana|book|dairybhai|doctor|dorma|drive|fee|onduty|punch)/gi) || []);    // quote.html#book+punch preselects
    want.forEach(function (w) { var cb = $("q-prods").querySelector('input[value="' + w.toUpperCase() + '"]'); if (cb) { cb.checked = true; cb.dispatchEvent(new Event("change")); } });
  }

  function drawReqs() {
    $("q-reqs").innerHTML = PRODUCTS.filter(function (d) { return chosen[d.p]; }).map(function (d) {
      var r = req[d.p] = req[d.p] || {};
      return '<div class="q-req"><h4><img src="' + d.img + '" alt="">' + d.name + "</h4><div class=\"q-grid\">" +
        d.fields.map(function (f) {
          if (r[f[0]] == null) r[f[0]] = f[2];
          return "<label>" + f[1] + '<input type="number" min="' + f[3] + '" max="' + f[4] + '" value="' + r[f[0]] + '" data-p="' + d.p + '" data-k="' + f[0] + '"></label>';
        }).join("") +
        (d.p === "ASHIYANA" ? '<p class="q-hint">Included: 1 Admin + 2 Users and 1 society with any number of wings and flats; bills, receipts and reminders on WhatsApp.</p>'
          : d.p === "DAIRYBHAI" ? '<p class="q-hint">Included: 3 users, any number of customers, routes and products, the WhatsApp bot in English and Hindi, and bills with UPI QR on WhatsApp.</p>'
          : d.p === "DOCTOR" ? '<p class="q-hint">Included: the WhatsApp booking bot, queue alerts and receipts on WhatsApp.</p>'
          : d.p === "DRIVE" ? '<p class="q-hint">Included: driver, vehicle and self-drive bookings, the booking link, offers on WhatsApp, quotes, receipts and invoices on WhatsApp. Drivers are not counted.</p>'
          : d.p === "ONDUTY" ? '<p class="q-hint">Included: 3 users and 50 menu options, starter packs, leads, 4 languages, Linked WhatsApp or the Cloud API. More options in sets of 50.</p>'
          : d.p === "PUNCH" ? '<p class="q-hint">Included: face, ID-card, Bluetooth and location (GPS) punching.</p>'
          : '<label class="q-check"><input type="checkbox" data-p="' + d.p + '" data-k="remote"' + (r.remote ? " checked" : "") + "> " +
            "Web Services - online login (use it from a browser / mobile outside your office)</label>" +
            (d.p === "BOOK" ? '<p class="q-hint">Stock locations (godowns / shops): as many as you need.</p>' : "") +
            (d.p === "FEE" ? '<p class="q-hint">Included: the Student &amp; Faculty App - phone app for faculty (daily performance, monthly targets, class attendance) and students (attendance by location, own performance).</p>' : "")) + "</div></div>";
    }).join("") || '<p class="q-hint">Choose a product above.</p>';
    $("q-reqs").querySelectorAll("input").forEach(function (i) {
      i.addEventListener("input", function () { req[i.dataset.p][i.dataset.k] = i.type === "checkbox" ? i.checked : i.value; summary(); });
    });
  }

  function lineOf(d) {
    var r = req[d.p] || {};
    return d.fields.map(function (x) { return x[1].split(" (")[0] + ": " + r[x[0]]; }).join(", ") +
      (r.remote && d.p !== "PUNCH" && d.p !== "DOCTOR" && d.p !== "DRIVE" && d.p !== "ASHIYANA" && d.p !== "ONDUTY" && d.p !== "DAIRYBHAI" ? ", Web Services" : "") + (d.p === "FEE" ? ", Student & Faculty App (included)" : "");
  }

  function summary() {
    var rows = PRODUCTS.filter(function (d) { return chosen[d.p]; }).map(function (d) {
      return "<li><b>" + esc(d.name) + "</b><br><small>" + esc(lineOf(d)) + "</small></li>";
    });
    $("q-lines").innerHTML = rows.length ? '<ul class="q-reqlist">' + rows.join("") + "</ul>" : '<p class="q-hint">Choose a product above.</p>';
  }

  function msg(html, ok) { var m = $("q-msg"); m.className = "q-msg " + (ok ? "ok" : "bad"); m.innerHTML = html; }

  function waFallback() {
    var f = form, names = PRODUCTS.filter(function (d) { return chosen[d.p]; }).map(function (d) { return d.name + " (" + lineOf(d) + ")"; });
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
    var btn = $("q-send"); btn.disabled = true; msg("Sending your requirement…", true);
    fetch(API, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        btn.disabled = false;
        if (!x.ok) return msg(esc(x.d.error || "Sorry, something went wrong.") + ' <a href="' + waFallback() + '" target="_blank" rel="noopener">Send your requirement on WhatsApp instead</a>.');
        msg("✅ <b>Thank you!</b> Your quotation <b>" + esc(x.d.no) + "</b> is being sent to WhatsApp <b>" +
          esc(x.d.mobile) + "</b> as a PDF in a few minutes.", true);   // 08-12-2026: SA makes the priced PDF (no prices on this page)
      })
      .catch(function () {
        btn.disabled = false;
        msg('Our service is busy right now. <a href="' + waFallback() + '" target="_blank" rel="noopener"><b>Send your requirement on WhatsApp</b></a> - we reply the same day.');
      });
  });

  $("q-state").innerHTML += STATES.map(function (s) { return "<option>" + s + "</option>"; }).join("");
  drawProducts();
})();
