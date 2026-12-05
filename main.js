(function () {
  "use strict";

  var cards = (window.CNGPU_CARDS || []).slice();
  var order = { ready: 0, wip: 1, dark: 2 };
  var STATUS_TEXT = { ready: "已点亮", wip: "适配中", dark: "待点亮" };
  var CLAIM_URL = "https://github.com/cngpu/cngpu.github.io/issues/new?template=claim-card.yml";

  // 已点亮的放中间，其余交错分布在两侧
  cards.sort(function (a, b) { return order[a.status] - order[b.status]; });
  var arranged = [];
  cards.forEach(function (c, i) {
    if (i % 2 === 0) arranged.push(c); else arranged.unshift(c);
  });

  // ---------- stats ----------
  var vendors = {};
  cards.forEach(function (c) { vendors[c.vendor] = 1; });
  var count = function (s) { return cards.filter(function (c) { return c.status === s; }).length; };
  document.getElementById("stats").innerHTML =
    '<div class="s-ready"><b>' + count("ready") + "</b><span>张已点亮</span></div>" +
    "<div><b>" + count("wip") + "</b><span>张适配中</span></div>" +
    "<div><b>" + count("dark") + "</b><span>张等待点亮</span></div>" +
    "<div><b>" + Object.keys(vendors).length + "</b><span>家国产厂商</span></div>";

  // ---------- bubbles ----------
  var field = document.getElementById("field");
  var tip = document.getElementById("tooltip");
  var esc = function (s) {
    return String(s || "").replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  };
  // 稳定伪随机，保证每次刷新布局一致
  var rand = function (seed) { var x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); };

  arranged.forEach(function (c, i) {
    var clickable = (c.status === "ready" || c.status === "wip") && c.url;
    var el = document.createElement(clickable ? "a" : "div");
    el.className = "bubble " + c.status;
    el.setAttribute("role", "listitem");
    if (clickable) {
      el.href = c.url;
      el.target = "_blank";
      el.rel = "noopener";
      el.setAttribute("aria-label", c.vendor + " " + c.model + "：" + STATUS_TEXT[c.status] + "，打开仓库");
    } else {
      el.tabIndex = 0;
      el.setAttribute("aria-label", c.vendor + " " + c.model + "：" + STATUS_TEXT[c.status]);
    }
    var r = rand(i + 1);
    if (c.status !== "ready") el.style.setProperty("--size", Math.round(112 + r * 46) + "px");
    el.style.setProperty("--dur", (5.5 + r * 4).toFixed(2) + "s");
    el.style.setProperty("--delay", (-r * 6).toFixed(2) + "s");
    el.style.setProperty("--amp", (-(6 + r * 10)).toFixed(1) + "px");
    el.dataset.search = [c.vendor, c.vendorEn, c.model, c.arch, STATUS_TEXT[c.status]].join(" ").toLowerCase();
    el.dataset.status = c.status;

    el.innerHTML =
      '<span class="v">' + esc(c.vendor) + "</span>" +
      '<span class="m">' + esc(c.model) + "</span>" +
      '<span class="tag">' + STATUS_TEXT[c.status] + "</span>" +
      (c.status === "ready" ? '<span class="go">点击进入仓库 ↗</span>' : "");

    var tipHtml =
      "<b>" + esc(c.vendor) + " " + esc(c.model) + "</b><br>" +
      '<span style="color:#8a91a3">' + esc(c.vendorEn) + " · " + esc(c.arch) + "</span>" +
      (c.note ? "<br>" + esc(c.note) : "") +
      '<br><span class="t-status">' +
      (c.status === "ready" ? "🔥 已点亮，点击打开仓库"
        : c.status === "wip" ? "🛠 正在适配中"
        : "🌑 还没人点亮，手上有这张卡？到下方「点亮下一张卡」认领") +
      "</span>";

    var show = function (x, y) {
      tip.innerHTML = tipHtml;
      tip.hidden = false;
      var w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = Math.min(window.innerWidth - w - 12, x + 16) + "px";
      tip.style.top = Math.max(12, y - h - 14) + "px";
    };
    el.addEventListener("mousemove", function (e) { show(e.clientX, e.clientY); });
    el.addEventListener("mouseleave", function () { tip.hidden = true; });
    el.addEventListener("focus", function () {
      var b = el.getBoundingClientRect(); show(b.left + b.width / 2, b.top);
    });
    el.addEventListener("blur", function () { tip.hidden = true; });
    if (!clickable) {
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter") window.open(CLAIM_URL, "_blank", "noopener");
      });
    }

    field.appendChild(el);
  });

  // ---------- 入场动画 ----------
  var bubbles = Array.prototype.slice.call(field.children);
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      if (en.target === field) {
        bubbles.forEach(function (b, i) { setTimeout(function () { b.classList.add("in"); }, 60 * i); });
      } else {
        en.target.classList.add("in");
      }
      io.unobserve(en.target);
    });
  }, { threshold: 0.12 }) : null;

  document.querySelectorAll(".featured, .vision, .join, .section-head").forEach(function (n) {
    n.classList.add("reveal");
    if (io) io.observe(n); else n.classList.add("in");
  });
  if (io) io.observe(field); else bubbles.forEach(function (b) { b.classList.add("in"); });

  // ---------- 搜索 + 筛选 ----------
  var search = document.getElementById("search");
  var empty = document.getElementById("empty");
  var filter = "all";
  var apply = function () {
    var q = search.value.trim().toLowerCase();
    var shown = 0;
    bubbles.forEach(function (b) {
      var ok = (filter === "all" || b.dataset.status === filter) && (!q || b.dataset.search.indexOf(q) !== -1);
      b.classList.toggle("hide", !ok);
      if (ok) shown++;
    });
    empty.hidden = shown !== 0;
  };
  search.addEventListener("input", apply);
  document.querySelectorAll(".chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      document.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("active"); });
      chip.classList.add("active");
      filter = chip.dataset.filter;
      apply();
    });
  });
})();
