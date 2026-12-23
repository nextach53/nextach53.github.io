/* =====================================================================
   NEXTACH name colours (owner, 21-12-2026): NEX green, TACH gold, product name green - the SAME file in BOOK, DORMA, FEE,
   NIZAM, Super Admin and nextach.in. Master copy: BOOK_DEV\static\nx-names.js (change it there, copy it to the others).
   Only names shown as a title, a header or a footer are coloured (WHERE); sentences stay as they are. The words themselves
   do not change. On a dark background green cannot be read: there NEX and the product name are white, TACH light gold.
   Names filled in later by the program (login title, footer version) are coloured as soon as they appear.
   ===================================================================== */
(function () {
  "use strict";
  const WHERE = "h1,h2,h3,h4,.nx-ft-brand,.nx-ft-prod b,.nx-ft-prod strong,.nx-mock-product,.ap-head small,.nx-mock-info strong," +
    ".brand,.nx-dev b,.foot b,a.logo,.pt-name b,.nm,.q-prod b,.pz-name,.pz-ttl,.kick,.nx,#loginTutorialName,[data-nx-name]";
  const PROD = "(?:ASHIYANA|BOOK|DAIRYBHAI|DOCTOR|DORMA|DRIVE|FEE|HEROES|MULTI|NIZAM|ONDUTY|PUNCH(?: WAVE)?|SUPER ADMIN)\\b";
  const NAME = new RegExp("(NEX)(TACH)(\\s+(?:[-·]\\s+)?" + PROD + ")?", "gi"), ONLY = new RegExp("^\\s*" + PROD + "\\s*$", "i");
  // nextach.in: <script data-only> - only a text that is nothing but the name; its language switch keeps whole texts (a split one is not translated)
  const EXACT = document.currentScript && document.currentScript.hasAttribute("data-only"), FULL = new RegExp("^\\s*NEXTACH(\\s+" + PROD + ")?\\s*$");
  const CAPS = t => t === t.toUpperCase();

  const css = document.createElement("style");
  css.textContent = "nx-g{color:#0f5e63}nx-o{color:#c9973b}nx-n.nx-dark nx-g{color:#fff}nx-n.nx-dark nx-o{color:#e6b95c}" +
    "@media print{nx-g,nx-o{-webkit-print-color-adjust:exact;print-color-adjust:exact}}";
  document.head.appendChild(css);

  /* Dark or light behind the name: the nearest background colour (or the first colour of a gradient) */
  function dark(el) {
    const c = getComputedStyle(el).color.match(/[\d.]+/g);                 // written in white: the background is dark
    if (c && 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] > 200) return true;
    for (; el && el.nodeType === 1; el = el.parentElement) {
      const s = getComputedStyle(el);
      for (const v of [s.backgroundImage.includes("gradient") ? s.backgroundImage : "", s.backgroundColor]) {
        const m = v.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
        if (m && (m[4] === undefined || +m[4] > 0.5)) return (0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3]) < 140;
      }
    }
    return false;
  }

  function part(tag, text) { const e = document.createElement(tag); e.textContent = text; return e; }

  function colour(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (w.nextNode()) {
      const n = w.currentNode;
      if ((EXACT ? FULL : /NEXTACH/i).test(n.data) && !n.parentElement.closest("nx-n,button,option,textarea,select")) nodes.push(n);
    }
    nodes.forEach(n => {
      const out = document.createDocumentFragment(), t = n.data; let at = 0;
      t.replace(NAME, (all, nex, tach, name, i) => {
        if (!CAPS(nex + tach) || (/[\w.@]/.test(t[i - 1] || "")) || /[\w.@]\w/.test(t.substr(i + all.length, 2))) return all;   // e-mail / web addresses
        out.append(t.slice(at, i));
        const box = document.createElement("nx-n");
        if (dark(n.parentElement)) box.className = "nx-dark";
        box.append(part("nx-g", nex), part("nx-o", tach));
        if (name) box.append(part("nx-g", name));
        out.append(box); at = i + all.length;
        return all;
      });
      // the product name in its own tag:  NEXTACH <em>BOOK</em>
      const next = n.nextSibling;
      if (at && !t.slice(at).trim() && next && next.nodeType === 1 && ONLY.test(next.textContent) && !next.querySelector("nx-g")) {
        const box = document.createElement("nx-n");
        if (dark(n.parentElement)) box.className = "nx-dark";
        box.append(part("nx-g", next.textContent)); next.replaceChildren(box);
      }
      if (at) { out.append(t.slice(at)); n.replaceWith(out); }
    });
  }

  let due = 0;
  function run() { due = 0; document.querySelectorAll(WHERE).forEach(el => { if (/NEXTACH/i.test(el.textContent)) colour(el); }); }
  const later = () => { if (!due) due = setTimeout(run, 30); };
  function start() { run(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.body && document.readyState !== "loading") start(); else document.addEventListener("DOMContentLoaded", start);
})();
