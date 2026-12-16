/* AT Prime: "Tools" menu in the header and the product demos in the Our Tools section */
(function () {
  "use strict";

  function track(event, params) { window.dataLayer = window.dataLayer || []; var o = { event: event }; for (var k in params) o[k] = params[k]; window.dataLayer.push(o); }

  /* ---------- Tools dropdown (click, keyboard and hover on desktop) ---------- */
  var drop = document.querySelector(".nav-drop");
  if (drop) {
    var btn = drop.querySelector(".nav-drop-btn"), panel = drop.querySelector(".drop-panel"), closeTimer = null;
    var desktop = window.matchMedia("(min-width: 961px) and (hover: hover)");
    function setOpen(open) {
      drop.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
    }
    // With a mouse the menu opens on hover, so a click there keeps it open instead of closing it
    btn.addEventListener("click", function () { setOpen(desktop.matches ? true : !drop.classList.contains("open")); });
    drop.addEventListener("mouseenter", function () { if (desktop.matches) { clearTimeout(closeTimer); setOpen(true); } });
    drop.addEventListener("mouseleave", function () { if (desktop.matches) closeTimer = setTimeout(function () { setOpen(false); }, 220); });
    document.addEventListener("click", function (e) { if (!drop.contains(e.target)) setOpen(false); });
    panel.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drop.classList.contains("open")) { setOpen(false); btn.focus(); }
    });
    drop.addEventListener("focusout", function (e) { if (desktop.matches && !drop.contains(e.relatedTarget)) setOpen(false); });
  }

  /* ---------- Clicks on tool links, for Google Tag Manager ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-tool]");
    if (a) track("tool_click", { tool_name: a.getAttribute("data-tool"), tool_action: a.getAttribute("data-tool-action") || "view", link_location: a.closest(".site-header") ? "header" : a.closest(".site-footer") ? "footer" : "tools" });
  }, true);

  /* ---------- Demo videos: add a YouTube or .mp4 link to data-video on .tool-demo ---------- */
  function youtubeId(url) {
    var m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    return m ? m[1] : "";
  }
  document.querySelectorAll(".tool-demo[data-video]").forEach(function (fig) {
    var url = (fig.getAttribute("data-video") || "").trim();
    if (!url) return;
    var screen = fig.querySelector(".demo-screen"), name = fig.getAttribute("data-title") || "Product demo";
    fig.classList.add("has-video");
    var cap = fig.querySelector("figcaption");
    if (cap) cap.textContent = "A short walkthrough of " + name.replace(/ demo$/i, "") + ".";
    var play = document.createElement("button");
    play.type = "button";
    play.className = "demo-play";
    play.innerHTML = '<span aria-hidden="true"></span>Watch the Demo';
    play.setAttribute("aria-label", "Play " + name);
    screen.appendChild(play);
    play.addEventListener("click", function () {
      var id = youtubeId(url), el;
      if (id) {
        el = document.createElement("iframe");
        el.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1";
        el.title = name;
        el.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        el.allowFullscreen = true;
      } else {
        el = document.createElement("video");
        el.src = url; el.controls = true; el.autoplay = true; el.playsInline = true;
        el.setAttribute("aria-label", name);
      }
      el.className = "demo-media";
      screen.innerHTML = "";
      screen.appendChild(el);
      track("tool_demo_play", { tool_name: name });
    });
  });
})();
