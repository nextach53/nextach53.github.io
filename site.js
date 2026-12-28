// NEXTACH website: WhatsApp buttons (Customer Care) and the scroll animation.
// Change the WhatsApp number here only.
var WA = "919109920533";

// 02-12-2026 Languages: English / हिन्दी / العربية / Kiswahili. The page stays written in English (Super Admin -> Publish
// rewrites prices, versions and posters in it); the visible texts are swapped here from i18n_hi/ar/sw.json
// (English -> translation, made by Developer\Web\Site_i18n\build.py). Numbers are placeholders: "₹2,499" or "1.0.5" in a
// text is matched as a number, so a new price or version still finds its translation. Not translated = stays English.
var NX_LANGS = [["en", "English"], ["hi", "हिन्दी"], ["ar", "العربية"], ["sw", "Kiswahili"]];
var NX_NUM = /\d+(?:[.,:\-]\d+)*(?:\s?[AP]M\b)?/g;          // the same rule as build.py
var nxLang = "en", nxDict = {}, nxCache = {};
function nxNorm(s) { return s.replace(/\s+/g, " ").trim(); }
function nxTpl(s) { var n = []; return { k: s.replace(NX_NUM, function (m) { n.push(m); return "{" + n.length + "}"; }), n: n }; }
function nxPrep(raw) {       // {"English 3 users ₹499": "... 3 ... ₹499"} -> {"English {1} users ₹{2}": "... {1} ... ₹{2}"}
  var d = {};
  Object.keys(raw).forEach(function (en) {
    var t = nxTpl(nxNorm(en)), used = {};
    d[t.k] = String(raw[en]).replace(NX_NUM, function (m) {
      for (var i = 0; i < t.n.length; i++) if (t.n[i] === m && !used[i]) { used[i] = 1; return "{" + (i + 1) + "}"; }
      return m;
    });
  });
  return d;
}
function nxT(s) {            // one English text -> the chosen language
  if (nxLang === "en" || !s || !/[A-Za-z]/.test(s)) return s;
  var t = nxTpl(nxNorm(s)), v = nxDict[t.k];
  if (v == null) return s;
  return s.match(/^\s*/)[0] + v.replace(/\{(\d+)\}/g, function (_m, i) { return t.n[i - 1]; }) + s.match(/\s*$/)[0];
}

function waLink(text) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text); }
function external(a) { a.target = "_blank"; a.rel = "noopener"; }

document.querySelectorAll("[data-product]").forEach(function (box) {
  var name = box.getAttribute("data-product");
  box.querySelectorAll(".act").forEach(function (a) {
    a.href = waLink("Hello NEXTACH, I would like more information about " + name + " and its activation."
      + "\n\nCompany name: \nCity: ");
    external(a);
  });
});

// Download buttons: the setup / APK in the GitHub release "installers" (file name kept up to date by Super Admin -> Publish)
var DL = "https://github.com/nextach53/nextach53.github.io/releases/download/installers/";
// 13-12-2026: the product tiles' small Download buttons take the file name from the product's own section (kept up to date by Publish)
document.querySelectorAll("a[data-dl-of]").forEach(function (a) {
  var src = document.querySelector('section[data-product="NEXTACH ' + a.getAttribute("data-dl-of") + '"] a.dl[data-file]');
  if (src) { a.setAttribute("data-file", src.getAttribute("data-file")); a.classList.add("dl"); }
});
document.querySelectorAll("a.dl[data-file]").forEach(function (a) {
  a.href = DL + encodeURIComponent(a.getAttribute("data-file"));
  a.setAttribute("download", "");
  // 17-11-2026: count the download in NEXTACH Super Admin (file, page; country and device are added there - no IP kept).
  // The file itself still comes straight from GitHub, so a download never waits for or depends on this count.
  a.addEventListener("click", function () {
    try {
      var body = JSON.stringify({ file: a.getAttribute("data-file"), page: location.pathname + location.search + location.hash });   // ?update=1 = update message link
      if (navigator.sendBeacon) navigator.sendBeacon("https://checkin.nextach.in/api/dl", new Blob([body], { type: "text/plain" }));
    } catch (e) {}
    installHelp(a.getAttribute("data-file"), (a.closest("[data-product]") || a).getAttribute("data-product") || "NEXTACH");
  });
});

// 28-12-2026 (owner): "Update" in an installed program downloads at once. Programs of before today open nextach.in/?update=1#product:
// the right file for this device starts by itself. Not #punch: the older PUNCH and PUNCH Wave both open that link.
window.addEventListener("load", function () {
  var m = /^#([a-z]+)$/.exec(location.hash);
  if (!/[?&]update=1(&|$)/.test(location.search) || !m || m[1] === "punch") return;
  var kind = /Android/i.test(navigator.userAgent) ? /\.apk$/i : /Windows/i.test(navigator.userAgent) ? /\.exe$/i : null;
  var box = document.getElementById(m[1]);
  if (!kind || !box) return;
  var a = [].filter.call(box.querySelectorAll("a.dl[data-file]"), function (x) { return kind.test(x.getAttribute("data-file")) && !x.closest("[hidden]"); })[0];
  try { if (sessionStorage.getItem("nxUpd") === location.hash) return; sessionStorage.setItem("nxUpd", location.hash); } catch (e) {}
  if (a) a.click();
});

// 19-11-2026: the download goes on; this box explains the warnings Windows / Android show for new software, so a customer
// does not think the setup is unsafe and stop. Windows steps for the .exe, Android steps for the .apk.
function installHelp(file, name) {
  var apk = /\.apk$/i.test(file || "");
  var T = nxT;                 // 02-12-2026: in the chosen language (English when not translated)
  var steps = apk ? [
    ["Chrome says “File might be harmful”", "Tap <b>Download anyway</b>. Chrome says this for every app that is not from the Play Store."],
    ["“Not allowed to install unknown apps”", "Tap <b>Settings</b> → turn on <b>Allow from this source</b> → go back → tap <b>Install</b>."],
    ["Play Protect: “Unsafe app blocked” / “Scan app”", "Tap <b>More details</b> → <b>Install anyway</b> (or <b>Scan app</b>, then <b>Install</b>). Our app is new, so Google does not know it yet."],
    ["Updating the app?", "Install it over the old one - <b>do not uninstall</b> the old app first, that deletes the data on the phone."]
  ] : [
    ["Browser: “not commonly downloaded”", "Edge / Chrome: click <b>⋯</b> next to the file → <b>Keep</b> → <b>Keep anyway</b>."],
    ["Blue box: “Windows protected your PC”", "Click <b>More info</b> → <b>Run anyway</b>. Windows shows this for every new program it has not seen often yet."],
    ["“Smart App Control blocked part of this app”", "Windows 11 cannot be told to skip this one. Just WhatsApp us - we install it for you, free, by remote connection."],
    ["Your antivirus asks", "Choose <b>Allow</b> / <b>Trust</b>. Updating? Install in the <b>same folder</b> as before - your data stays."]
  ];
  var box = document.createElement("div");
  box.className = "zoom ibox";
  box.innerHTML = '<div class="ib-card" role="dialog" aria-modal="true" aria-labelledby="ib-t">'
    + '<button type="button" class="ib-x" aria-label="Close">×</button>'
    + '<p class="ib-ok">' + T("✅ Your download of <b></b> has started") + '</p>'
    + '<h3 id="ib-t">' + T(apk ? "Installing on your Android phone" : "Installing on your Windows PC") + '</h3>'
    + '<p class="ib-why">' + T(apk ? "NEXTACH apps are new, so Android may show a warning. <b>This is normal and safe</b> - the file comes straight from our official site nextach.in. Here is what to tap:"
                                  : "NEXTACH software is new, so Windows may show a warning. <b>This is normal and safe</b> - the file comes straight from our official site nextach.in. Here is what to tap:") + '</p>'
    + '<ol class="ib-steps">' + steps.map(function (s) { return "<li><b>" + T(s[0]) + "</b><span>" + T(s[1]) + "</span></li>"; }).join("") + "</ol>"
    + '<p class="ib-safe">' + T("🔒 Download NEXTACH only from <b>nextach.in</b> or from our WhatsApp. Stuck at any step? We help you install it.") + '</p>'
    + '<div class="ib-act"><a class="btn btn-wa ib-wa">' + T("WhatsApp us for help") + '</a><button type="button" class="btn btn-main ib-close">' + T("OK, got it") + '</button></div></div>';
  box.querySelector(".ib-x").setAttribute("aria-label", T("Close"));
  box.querySelector(".ib-ok b").textContent = name;
  var wa = box.querySelector(".ib-wa");
  wa.href = waLink("Hello NEXTACH, I need help installing " + name + " (" + (file || "") + ").");
  external(wa);
  function close() { box.remove(); }
  box.addEventListener("click", function (e) { if (e.target === box) close(); });
  box.querySelector(".ib-x").addEventListener("click", close);
  box.querySelector(".ib-close").addEventListener("click", close);
  document.body.appendChild(box);
  box.querySelector(".ib-close").focus({ preventScroll: true });
}

document.querySelectorAll(".wa-help").forEach(function (a) {
  a.href = waLink("Hello NEXTACH, I would like to know more about your software.");
  external(a);
});

document.querySelectorAll(".wa-idea").forEach(function (a) {   // 13-12-2026: "More utilities on the way" tile
  a.href = waLink("Hello NEXTACH, I have an idea for a new utility.\n\nMy business: \nWhat I need: ");
  external(a);
});

document.querySelectorAll(".wa-biz").forEach(function (a) {    // 14-11-2026: Businesses section
  a.href = waLink("Hello NEXTACH, I would like a free demo for my business."
    + "\n\nBusiness type (supermarket / wholesaler / distributor / dealer / manufacturer / other): \nCountry: \nCity: ");
  external(a);
});

document.querySelectorAll(".wa-refer").forEach(function (a) {
  a.href = waLink("Hello NEXTACH, I would like to know more about Refer & Earn.");
  external(a);
});

// 14-11-2026 / 15-11-2026: screen tour inside every product - a numbered tab shows its real screen; "View larger" opens it
document.querySelectorAll(".p-tour").forEach(function (tour) {
  // 21-12-2026: FEE and DORMA show the Windows and the Android screen side by side - a tab changes both
  var img2 = tour.querySelector(".tour-img2"), both = img2 && !img2.closest("[hidden]");
  var img = tour.querySelector(".tour-img"), tabs = tour.querySelectorAll(".tour-tabs button"), loaded = false;
  var name = tour.closest("[data-product]").getAttribute("data-product");
  function preload() {        // the other screens load once this tour is near, so a tab switches at once
    if (loaded) return; loaded = true;
    tabs.forEach(function (b) { new Image().src = b.getAttribute("data-img"); if (both) new Image().src = b.getAttribute("data-img2"); });
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { preload(); io.disconnect(); } }, { rootMargin: "300px" });
    io.observe(tour);
  } else preload();
  tabs.forEach(function (b, k) {
    b.addEventListener("click", function () {
      tabs.forEach(function (t) { t.classList.toggle("on", t === b); t.setAttribute("aria-selected", t === b); });
      img.src = b.getAttribute("data-img");
      img.alt = name + " " + b.lastChild.textContent + " screen with demonstration data";
      if (img2) {
        img2.src = b.getAttribute("data-img2");
        img2.alt = name + " " + b.lastChild.textContent + " on an Android phone with demonstration data";
      }
      tour.querySelector(".tour-n").textContent = nxT("Screen " + ("0" + (k + 1)).slice(-2));
      tour.querySelector(".tour-t").textContent = b.getAttribute("data-t");
      tour.querySelector(".tour-d").textContent = b.getAttribute("data-d");
    });
  });
  function zoom(pics) {
    var box = document.createElement("div"), row = document.createElement("div");
    box.className = "zoom";
    row.className = "zoom-in" + (pics.length > 1 ? " two" : "");
    pics.forEach(function (p) { var i = new Image(); i.src = p.src; i.alt = p.alt; row.appendChild(i); });
    box.appendChild(row);
    box.insertAdjacentHTML("beforeend", "<span>×</span>");
    box.addEventListener("click", function () { box.remove(); });
    document.body.appendChild(box);
  }
  tour.querySelector(".tour-big").addEventListener("click", function () { zoom(both ? [img, img2] : [img]); });
  if (both) [img, img2].forEach(function (p) { p.addEventListener("click", function () { zoom([p]); }); });   // tap one = only that one, large
});

// 14-11-2026: "Ask us" panel - the question goes to the developer's WhatsApp (DEV_WA), not Customer Care
var DEV_WA = "919109920533";   // 14-12-2026 (owner): every site message goes to Nextach Care (91099 55733 = calls & sales only)
(function () {
  var panel = document.getElementById("ask-panel"), btn = document.querySelector(".ask-btn");
  if (!panel) return;
  var topics = panel.querySelectorAll(".ask-topics button"), q = document.getElementById("ask-q"), send = document.getElementById("ask-send");
  function open(on) {
    panel.hidden = !on;
    btn.setAttribute("aria-expanded", on);
    if (on) q.focus();
  }
  function link() {
    var on = panel.querySelector(".ask-topics .on"), topic = on.getAttribute("data-en") || on.textContent;   // the message stays English for our team
    send.href = "https://wa.me/" + DEV_WA + "?text=" + encodeURIComponent("Hello NEXTACH, I have a question about: " + topic
      + (q.value.trim() ? "\n\n" + q.value.trim() : "") + "\n\nName: \nCity: ");
  }
  topics.forEach(function (t) {
    t.setAttribute("data-en", t.textContent);
    t.addEventListener("click", function () { topics.forEach(function (x) { x.classList.toggle("on", x === t); }); link(); });
  });
  q.addEventListener("input", link);
  external(send); link();
  document.querySelectorAll(".ask-open").forEach(function (b) { b.addEventListener("click", function () { open(panel.hidden); }); });
  panel.querySelector(".ask-x").addEventListener("click", function () { open(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { open(false); var z = document.querySelector(".zoom"); if (z) z.remove(); } });
})();

// fade sections in as they scroll into view (without this script everything simply shows)
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("anim");
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { seen.observe(el); });
}

// The real screens of every product (11-11-2026): one after the other in its phone / browser frame; a button below shows that screen
document.querySelectorAll(".shots").forEach(function (box) {
  var imgs = box.querySelectorAll("img"), art = box.closest(".p-art"), tabs = art ? art.querySelectorAll(".ph-tabs button") : [], i = 0, timer = null;
  if (imgs.length < 2) return;
  function show(n) {
    i = n % imgs.length;
    imgs.forEach(function (im, k) { im.classList.toggle("on", k === i); });
    tabs.forEach(function (t, k) { t.classList.toggle("on", k === i); });
  }
  function run() { clearInterval(timer); timer = setInterval(function () { show(i + 1); }, 3500); }
  tabs.forEach(function (t, k) { t.addEventListener("click", function () { show(k); run(); }); });
  if (!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) run();
});

// 02-12-2026 Posters: filter by product and language
document.addEventListener("DOMContentLoaded", function () {
  var box = document.querySelector(".posters");
  if (!box) return;
  var f = { p: "", l: "" };
  box.querySelectorAll(".pst-row").forEach(function (row) { var b = row.querySelector("button.on"); if (b) f[row.getAttribute("data-k")] = b.getAttribute("data-v"); });
  function apply() {
    box.querySelectorAll(".pst").forEach(function (c) {
      var okP = !f.p || (" " + c.getAttribute("data-p") + " ").indexOf(" " + f.p + " ") >= 0;
      var okL = !f.l || c.getAttribute("data-l") === f.l;
      c.hidden = !(okP && okL);
    });
  }
  box.querySelectorAll(".pst-row").forEach(function (row) {
    row.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      row.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      f[row.getAttribute("data-k")] = b.getAttribute("data-v");
      apply();
    });
  });
  apply();
});
// 02-12-2026 Language selector in the menu bar; the choice is kept (localStorage) and ?lang=hi / ar / sw opens a language
document.addEventListener("DOMContentLoaded", function () {
  var root = document.documentElement, title0 = document.title;
  var ATTRS = ["title", "alt", "aria-label", "placeholder", "data-t", "data-d"];
  // texts that site.js itself writes (tour caption) are made again after a switch, not translated in place
  var SKIP = "script,style,pre,svg,noscript,textarea,select,.nx-lang,.tour-n,.tour-t,.tour-d";
  var ver = ((document.querySelector('script[src^="site.js"]') || {}).src || "").split("?v=")[1] || "";

  function apply() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      if (n.parentElement && n.parentElement.closest(SKIP)) continue;
      if (n.nxEn == null) { if (!/[A-Za-z]/.test(n.nodeValue)) continue; n.nxEn = n.nodeValue; }
      var v = nxT(n.nxEn);
      if (n.nodeValue !== v) n.nodeValue = v;
    }
    document.body.querySelectorAll("[" + ATTRS.join("],[") + "]").forEach(function (el) {
      if (el.closest(".nx-lang")) return;
      var en = el.nxEn || (el.nxEn = {});
      ATTRS.forEach(function (a) {
        if (!el.hasAttribute(a)) return;
        if (!(a in en)) en[a] = el.getAttribute(a);
        el.setAttribute(a, nxT(en[a]));
      });
    });
    document.title = nxT(title0);
    document.querySelectorAll(".p-tour .tour-tabs button.on").forEach(function (b) { b.click(); });   // caption of the open screen
    var pb = document.querySelector('.pst-row[data-k="l"] button[data-v="' + nxLang + '"]');   // posters in the same language
    if (pb) pb.click();
  }

  function font(l) {
    if (l === "hi" && !document.getElementById("nx-font-hi")) {
      var f = document.createElement("link");
      f.id = "nx-font-hi"; f.rel = "stylesheet";
      f.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap";
      document.head.appendChild(f);
    }
  }

  function done(l, d) {
    nxLang = l; nxDict = d || {};
    root.lang = l;
    if (l === "ar") root.dir = "rtl"; else root.removeAttribute("dir");
    sel.value = l;
    box.querySelector(".nx-code").textContent = { en: "EN", hi: "हिं", ar: "ع", sw: "SW" }[l];   // shown on phones
    apply();
    root.classList.remove("i18n-wait");
  }

  function set(l, keep) {
    if (!NX_LANGS.some(function (x) { return x[0] === l; })) l = "en";
    if (keep) try { localStorage.setItem("nx_lang", l); } catch (e) {}
    font(l);
    if (l === "en") return done("en");
    if (nxCache[l]) return done(l, nxCache[l]);
    fetch("i18n_" + l + ".json" + (ver ? "?v=" + ver : ""))
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (raw) { nxCache[l] = nxPrep(raw); done(l, nxCache[l]); })
      .catch(function () { done("en"); });          // no dictionary: the page simply stays English
  }

  // the selector: 🌐 + a small drop-down at the start of the menu (shown on phones too)
  var box = document.createElement("label");
  box.className = "nx-lang";
  box.innerHTML = '<span aria-hidden="true">🌐</span><b class="nx-code" aria-hidden="true">EN</b><select aria-label="Language / भाषा / اللغة / Lugha"></select>';
  var sel = box.querySelector("select");
  NX_LANGS.forEach(function (x) { var o = document.createElement("option"); o.value = x[0]; o.textContent = x[1]; o.lang = x[0]; sel.appendChild(o); });
  sel.addEventListener("change", function () { set(sel.value, true); });
  var links = document.querySelector(".nav .links");
  if (links) links.insertBefore(box, links.firstChild);

  var m = location.search.match(/[?&]lang=(en|hi|ar|sw)\b/), saved = null;
  try { saved = localStorage.getItem("nx_lang"); } catch (e) {}
  var start = m ? m[1] : saved || "en";
  if (start !== "en") set(start, !!m); else sel.value = "en";
});

/* ---------- 21-12-2026: poster QR codes open nextach.in/#book, #punch ... (other languages ?lang=hi#book). Pictures load and the
   language is swapped while the page scrolls, so it stopped above or below the product. For the first seconds the section is kept
   at the top, until the visitor touches, scrolls or types. ---------- */
(function () {
  var id = location.hash.slice(1), el = /^[a-z-]+$/.test(id) && id !== "top" && document.getElementById(id);
  if (!el) return;
  var end = Date.now() + 7000, t = setInterval(land, 200), ev = ["wheel", "touchstart", "pointerdown", "keydown"];
  function stop() { clearInterval(t); ev.forEach(function (e) { removeEventListener(e, stop); }); }
  function land() {
    if (Date.now() > end || location.hash.slice(1) !== id) return stop();
    var gap = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0, d = el.getBoundingClientRect().top - gap;
    if (Math.abs(d) > 3) window.scrollTo({ top: window.pageYOffset + d, behavior: "instant" });
  }
  ev.forEach(function (e) { addEventListener(e, stop, { passive: true }); });
  land();
})();

/* ---------- 25-12-2026: scrolling product logos above the menu. The list is repeated until it fills the screen and moves by exactly
   one list, so there is no gap or jump. It stands still under the mouse; with "reduce motion" on it is swiped by hand. ---------- */
(function () {
  var strip = document.getElementById("pstrip");
  if (!strip || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var run = strip.querySelector(".ps-run"), set = run.querySelector(".ps-set"), last = 0;
  function fit() {
    var w = set.getBoundingClientRect().width;
    if (!w) return;
    for (var need = Math.ceil(strip.clientWidth / w) + 1; run.children.length < need;) {
      var c = set.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      c.querySelectorAll("a").forEach(function (a) { a.tabIndex = -1; });
      run.appendChild(c);
    }
    if (Math.abs(w - last) > .5) {
      last = w;
      strip.style.setProperty("--ps-w", -w + "px");
      strip.style.setProperty("--ps-t", Math.round(w / 45) + "s");      // 45 pixels a second on every screen
    }
    strip.classList.add("on");
  }
  fit();
  addEventListener("resize", fit);
  addEventListener("load", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
