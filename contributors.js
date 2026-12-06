(function () {
  "use strict";

  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  };
  var safeUrl = function (u) { return /^https:\/\//.test(u || "") ? u : "#"; };

  var avatarHtml = function (item, sizeClass) {
    if (item.avatar) {
      return '<img class="c-av ' + sizeClass + '" src="' + esc(item.avatar) + '" alt="' + esc(item.name) + '" loading="lazy" />';
    }
    var txt = esc(item.initials || (item.name || "?").slice(0, 2).toUpperCase());
    return '<span class="c-av c-av-init ' + sizeClass + '" aria-hidden="true">' + txt + "</span>";
  };

  fetch("data/contributors.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(render)
    .catch(function (e) {
      document.getElementById("orgz-grid").innerHTML =
        '<p class="empty">贡献者列表加载失败（' + esc(e.message) + "），请刷新重试。</p>";
    });

  function render(data) {
    var orgzEl = document.getElementById("orgz-grid");
    orgzEl.innerHTML = (data.organizers || []).map(function (o) {
      return '<a class="orgz-card" href="' + esc(safeUrl(o.url)) + '" target="_blank" rel="noopener">' +
        '<div class="orgz-top">' +
          avatarHtml(o, "lg") +
          '<div>' +
            '<div class="orgz-name">' + esc(o.name) + ' <span class="orgz-role">' + esc(o.role) + "</span></div>" +
            '<div class="orgz-link">' + esc(o.linkLabel || "主页") + " ↗</div>" +
          "</div>" +
        "</div>" +
        '<p class="orgz-bio">' + esc(o.bio) + "</p>" +
        ((o.tags || []).length
          ? '<div class="c-tags">' + o.tags.map(function (t) { return '<span class="t scope">' + esc(t) + "</span>"; }).join("") + "</div>"
          : "") +
      "</a>";
    }).join("");

    var orgsEl = document.getElementById("orgs-grid");
    orgsEl.innerHTML = (data.organizations || []).map(function (g) {
      return '<a class="org-card" href="' + esc(safeUrl(g.url)) + '" target="_blank" rel="noopener">' +
        '<div class="org-top">' +
          avatarHtml(g, "md") +
          '<div class="org-meta">' +
            '<div class="org-name">' + esc(g.name) + " <span>↗</span></div>" +
            '<div class="org-kind">' + esc(g.kind) + "</div>" +
          "</div>" +
        "</div>" +
        '<p class="org-sum">' + esc(g.summary) + "</p>" +
        ((g.tags || []).length
          ? '<div class="c-tags">' + g.tags.map(function (t) { return '<span class="t">' + esc(t) + "</span>"; }).join("") + "</div>"
          : "") +
      "</a>";
    }).join("");

    var indEl = document.getElementById("ind-grid");
    indEl.innerHTML = (data.individuals || []).map(function (p) {
      return '<a class="ind-card" href="' + esc(safeUrl(p.url)) + '" target="_blank" rel="noopener">' +
        avatarHtml(p, "sm") +
        '<div class="ind-meta">' +
          '<div class="ind-name">' + esc(p.name) + "</div>" +
          '<div class="ind-role">' + esc(p.role) + "</div>" +
        "</div>" +
        '<span class="ind-go">' + esc(p.linkLabel || "主页") + " ↗</span>" +
      "</a>";
    }).join("");

    var spEl = document.getElementById("sponsor-grid");
    if (spEl) {
      spEl.innerHTML = (data.sponsors || []).map(function (s) {
        return '<a class="sponsor-card" href="' + esc(safeUrl(s.url)) + '" target="_blank" rel="noopener">' +
          '<div class="sponsor-logo-wrap">' + avatarHtml(s, "lg sponsor-logo") + "</div>" +
          '<div class="sponsor-body">' +
            '<div class="sponsor-top">' +
              '<span class="sponsor-name">' + esc(s.name) + "</span>" +
              (s.tagline ? '<span class="sponsor-tag">' + esc(s.tagline) + "</span>" : "") +
            "</div>" +
            '<p class="sponsor-sum">' + esc(s.summary) + "</p>" +
          "</div>" +
          '<span class="ind-go">' + esc(s.linkLabel || "官网") + " ↗</span>" +
        "</a>";
      }).join("");
    }
  }
})();
