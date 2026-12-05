(function () {
  "use strict";

  var REPO = "https://github.com/cngpu/cngpu.github.io";
  var CLAIM_URL = REPO + "/issues/new?template=claim-card.yml";
  var SUBMIT_URL = REPO + "/blob/main/CONTRIBUTING.md";
  var STATUS_TEXT = { ready: "已点亮", wip: "适配中", dark: "待点亮" };
  var order = { ready: 0, wip: 1, dark: 2 };

  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  };
  var safeUrl = function (u) { return /^https:\/\//.test(u || "") ? u : "#"; };
  var rand = function (seed) { var x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); };

  // 卡的亮灭完全由已审核合入的 projects 决定
  var cardStatus = function (c) {
    var ps = c.projects || [];
    if (ps.some(function (p) { return p.status === "verified"; })) return "ready";
    if (ps.some(function (p) { return p.status === "wip"; })) return "wip";
    return "dark";
  };

  fetch("data/cards.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) { init(data.cards || []); })
    .catch(function (e) {
      document.getElementById("field").innerHTML =
        '<p class="empty">星图数据加载失败（' + esc(e.message) + '），请刷新重试。</p>';
    });

  function init(cards) {
    cards.forEach(function (c) { c._status = cardStatus(c); });
    var byId = {};
    cards.forEach(function (c) { byId[c.id] = c; });

    // ---------- stats ----------
    // 同一个仓库可能挂在多张卡上，按仓库去重计数
    var vendors = {}, repos = {};
    cards.forEach(function (c) {
      vendors[c.vendor] = 1;
      (c.projects || []).forEach(function (p) { if (p.status === "verified") repos[String(p.repo).replace(/\/$/, "").toLowerCase()] = 1; });
    });
    var nProjects = Object.keys(repos).length;
    var count = function (s) { return cards.filter(function (c) { return c._status === s; }).length; };
    document.getElementById("stats").innerHTML =
      '<div class="s-ready"><b>' + count("ready") + "</b><span>张已点亮</span></div>" +
      "<div><b>" + nProjects + "</b><span>个已审核项目</span></div>" +
      "<div><b>" + count("dark") + "</b><span>张等待点亮</span></div>" +
      "<div><b>" + Object.keys(vendors).length + "</b><span>家国产厂商</span></div>";

    // ---------- bubbles: 已点亮的居中，其余交错两侧 ----------
    var sorted = cards.slice().sort(function (a, b) { return order[a._status] - order[b._status]; });
    var arranged = [];
    sorted.forEach(function (c, i) { if (i % 2 === 0) arranged.push(c); else arranged.unshift(c); });

    var field = document.getElementById("field");
    var tip = document.getElementById("tooltip");

    arranged.forEach(function (c, i) {
      var st = c._status;
      var nVerified = (c.projects || []).filter(function (p) { return p.status === "verified"; }).length;
      var el = document.createElement("button");
      el.type = "button";
      el.className = "bubble " + st;
      el.setAttribute("aria-label", c.vendor + " " + c.model + "：" + STATUS_TEXT[st] + "，查看详情");
      var r = rand(i + 1);
      if (st !== "ready") el.style.setProperty("--size", Math.round(112 + r * 46) + "px");
      el.style.setProperty("--dur", (5.5 + r * 4).toFixed(2) + "s");
      el.style.setProperty("--delay", (-r * 6).toFixed(2) + "s");
      el.style.setProperty("--amp", (-(6 + r * 10)).toFixed(1) + "px");
      el.dataset.status = st;
      el.dataset.search = [c.vendor, c.vendorEn, c.model, c.arch, STATUS_TEXT[st]]
        .concat((c.projects || []).map(function (p) {
          return [p.name, p.summary, (p.scope || []).join(" "), (p.frameworks || []).join(" "), (p.maintainers || []).join(" ")].join(" ");
        })).concat((c.upstream || []).map(function (u) {
          return [u.name, u.summary, (u.scope || []).join(" ")].join(" ");
        })).join(" ").toLowerCase();

      el.innerHTML =
        '<span class="v">' + esc(c.vendor) + "</span>" +
        '<span class="m">' + esc(c.model) + "</span>" +
        '<span class="tag">' + STATUS_TEXT[st] + (nVerified > 1 ? " · " + nVerified + " 个项目" : "") + "</span>" +
        (st === "ready" ? '<span class="go">点击查看 infra →</span>' : "");

      var tipHtml =
        "<b>" + esc(c.vendor) + " " + esc(c.model) + "</b><br>" +
        '<span class="t-dim">' + esc(c.vendorEn) + " · " + esc(c.arch) + "</span><br>" +
        '<span class="t-status">' +
        (st === "ready" ? "🔥 已点亮 · " + nVerified + " 个已审核项目，点击查看"
          : st === "wip" ? "🛠 适配中，点击查看"
          : "🌑 还没人点亮，点击了解如何认领") + "</span>";

      el.addEventListener("mousemove", function (e) {
        tip.innerHTML = tipHtml; tip.hidden = false;
        var w = tip.offsetWidth, h = tip.offsetHeight;
        tip.style.left = Math.min(window.innerWidth - w - 12, e.clientX + 16) + "px";
        tip.style.top = Math.max(12, e.clientY - h - 14) + "px";
      });
      el.addEventListener("mouseleave", function () { tip.hidden = true; });
      el.addEventListener("click", function () { tip.hidden = true; location.hash = c.id; });
      field.appendChild(el);
    });

    // ---------- 详情面板 ----------
    var modal = document.getElementById("modal");
    var body = document.getElementById("modal-body");
    var lastFocus = null;

    var projectHtml = function (p) {
      var maint = (p.maintainers || []).map(function (m) {
        return '<a class="maint" href="https://github.com/' + encodeURIComponent(m) + '" target="_blank" rel="noopener">' +
          '<img src="https://github.com/' + encodeURIComponent(m) + '.png?size=48" alt="" width="22" height="22" loading="lazy" />@' + esc(m) + "</a>";
      }).join("");
      var badge = p.status === "verified"
        ? '<span class="badge ok">✓ 已审核' + (p.verifiedAt ? " · " + esc(p.verifiedAt) : "") + "</span>"
        : '<span class="badge wip">适配中</span>';
      return '<article class="proj">' +
        '<div class="proj-head"><h4>' + esc(p.name) + "</h4>" + badge + "</div>" +
        '<p class="proj-sum">' + esc(p.summary) + "</p>" +
        ((p.scope || []).length ? '<div class="tags"><span class="tl">负责</span>' + p.scope.map(function (s) { return '<span class="t scope">' + esc(s) + "</span>"; }).join("") + "</div>" : "") +
        ((p.frameworks || []).length ? '<div class="tags"><span class="tl">框架</span>' + p.frameworks.map(function (s) { return '<span class="t">' + esc(s) + "</span>"; }).join("") + "</div>" : "") +
        ((p.highlights || []).length ? '<ul class="hl-list">' + p.highlights.map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("") + "</ul>" : "") +
        '<div class="proj-foot"><div class="maints">' + maint + '</div><div class="plinks">' +
        (p.links || []).map(function (l) { return '<a class="btn ghost sm" href="' + esc(safeUrl(l.url)) + '" target="_blank" rel="noopener">' + esc(l.label) + " ↗</a>"; }).join("") +
        '<a class="btn primary sm" href="' + esc(safeUrl(p.repo)) + '" target="_blank" rel="noopener">打开仓库 ↗</a>' +
        "</div></div></article>";
    };

    // 厂商官方 / 上游项目：只作参考，不参与点亮
    var upstreamHtml = function (ups) {
      if (!ups.length) return "";
      return '<div class="ups"><h5>官方 / 上游项目 <span class="ups-note">厂商维护 · 仅作参考，不参与点亮</span></h5><div class="ups-grid">' +
        ups.map(function (u) {
          var owner = (String(u.repo).match(/^https:\/\/[^/]+\/([^/]+)/) || [])[1] || "";
          return '<a class="up" href="' + esc(safeUrl(u.repo)) + '" target="_blank" rel="noopener">' +
            '<span class="up-top"><span class="up-name">' + esc(u.name) + '</span><span class="up-owner">' + esc(owner) + " ↗</span></span>" +
            '<span class="up-sum">' + esc(u.summary) + "</span>" +
            ((u.scope || []).length ? '<span class="up-tags">' + u.scope.map(function (t) { return '<span class="t">' + esc(t) + "</span>"; }).join("") + "</span>" : "") +
            "</a>";
        }).join("") + "</div></div>";
    };

    var open = function (c) {
      var st = c._status;
      var ps = (c.projects || []).slice().sort(function (a, b) { return (a.status === "verified" ? 0 : 1) - (b.status === "verified" ? 0 : 1); });
      body.innerHTML =
        '<div class="m-head ' + st + '">' +
        '<p class="eyebrow">' + esc(c.vendorEn) + " · " + esc(c.arch) + "</p>" +
        '<h3 id="modal-title">' + esc(c.vendor) + " " + esc(c.model) + ' <span class="m-st ' + st + '">' + STATUS_TEXT[st] + "</span></h3>" +
        "</div>" +
        (ps.length
          ? '<p class="m-sub">社区 infra 项目（' + ps.length + "）。每个项目负责的方向不同，可以组合使用。</p>" + ps.map(projectHtml).join("")
          : '<div class="m-empty"><p>🌑 这张卡还没有被点亮。</p><p>手上有这张卡？认领它，做出第一个开源、真机实测的 infra 项目，经审核后它就会在星图上亮起来。</p></div>') +
        upstreamHtml(c.upstream || []) +
        '<div class="m-foot">' +
        '<a class="btn ghost sm" href="' + SUBMIT_URL + '" target="_blank" rel="noopener">为这张卡提交 infra 项目 ↗</a>' +
        (ps.length ? "" : '<a class="btn primary sm" href="' + CLAIM_URL + '" target="_blank" rel="noopener">认领这张卡 ↗</a>') +
        "</div>";
      lastFocus = document.activeElement;
      modal.hidden = false;
      document.body.classList.add("no-scroll");
      requestAnimationFrame(function () { modal.classList.add("show"); modal.querySelector(".m-close").focus(); });
      document.title = c.vendor + " " + c.model + " 开源 Infra | CNGPU";
    };
    var close = function () {
      modal.classList.remove("show");
      document.body.classList.remove("no-scroll");
      setTimeout(function () { modal.hidden = true; }, 200);
      document.title = "国产卡开源 Infra 社区 | CNGPU — 国产 GPU 适配、算子与推理加速";
      if (lastFocus) lastFocus.focus();
    };
    var route = function () {
      var id = decodeURIComponent(location.hash.slice(1));
      if (byId[id]) open(byId[id]); else if (!modal.hidden) close();
    };
    var clearHash = function () {
      history.pushState("", document.title, location.pathname + location.search);
      close();
    };
    modal.addEventListener("click", function (e) { if (e.target === modal || e.target.closest(".m-close")) clearHash(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) clearHash(); });
    window.addEventListener("hashchange", route);
    route();

    // ---------- 入场动画 ----------
    var bubbles = Array.prototype.slice.call(field.children);
    var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        if (en.target === field) bubbles.forEach(function (b, i) { setTimeout(function () { b.classList.add("in"); }, 60 * i); });
        else en.target.classList.add("in");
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
      var q = search.value.trim().toLowerCase(), shown = 0;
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
        document.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("active"); });
        chip.classList.add("active");
        filter = chip.dataset.filter;
        apply();
      });
    });
  }
})();
