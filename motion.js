/* AT Prime: motion layer. Hero lead-flow canvas, typing line, live automation demo and scroll reveals.
   Everything pauses when off screen and stays still for visitors who prefer reduced motion. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  function onScreen(el, cb) {
    if (!("IntersectionObserver" in window)) { cb(true); return; }
    new IntersectionObserver(function (en) { cb(en[0].isIntersecting); }, { threshold: 0.05 }).observe(el);
  }

  /* ---------- 1. Hero: leads from every channel flowing into one form ---------- */
  var canvas = $("hero-flow"), hero = canvas && canvas.closest(".hero"), target = $("hero-form");
  if (canvas && hero && target && canvas.getContext) {
    var ctx = canvas.getContext("2d"), W = 0, H = 0, dpr = 1, lanes = [], dots = [], rings = [], running = false, last = 0, tx = 0, ty = 0;
    var NAMES = ["Google Ads", "Meta Ads", "SEO", "WhatsApp", "Instagram", "Email", "LinkedIn"];
    var mobile = function () { return W < 900; };
    function layout() {
      var r = hero.getBoundingClientRect(), f = target.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Where every lane ends: the left edge of the form on desktop, its top on phones
      if (mobile()) { tx = f.left - r.left + f.width / 2; ty = f.top - r.top - 6; }
      else { tx = f.left - r.left - 4; ty = f.top - r.top + f.height * 0.42; }
      lanes = [];
      var n = mobile() ? 5 : NAMES.length;
      for (var i = 0; i < n; i++) {
        var k = i / (n - 1), sx, sy, c1x, c1y, c2x, c2y;
        if (mobile()) {
          // Phones: short lanes from both edges, just above the form
          var left = i % 2 === 0;
          sx = left ? -30 : W + 30; sy = ty - 130 + i * 22;
          c1x = left ? W * 0.2 : W * 0.8; c1y = sy + 30; c2x = tx + (left ? -50 : 50); c2y = ty - 40;
        } else {
          // Lanes rise from the lower-left of the hero and curve into the form
          sx = -40; sy = H * (0.6 + k * 0.26);
          c1x = W * (0.18 + k * 0.1); c1y = H * (0.98 - k * 0.04);
          c2x = tx - W * (0.16 - k * 0.04); c2y = ty + (k - 0.5) * H * 0.22;
        }
        lanes.push({ p: [sx, sy, c1x, c1y, c2x, c2y, tx, ty], name: NAMES[i], next: Math.random() * 1200 });
      }
    }
    function pt(l, t) {
      var p = l.p, u = 1 - t;
      return [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6],
              u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]];
    }
    function draw(now) {
      var dt = Math.min(48, now - (last || now)); last = now;
      ctx.clearRect(0, 0, W, H);
      // lanes: faint curves with a dashed current running along them
      ctx.lineWidth = 1.2;
      lanes.forEach(function (l, i) {
        var p = l.p;
        ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]);
        ctx.globalAlpha = mobile() ? 0.6 : 1;
        ctx.strokeStyle = "rgba(15, 58, 64, .16)"; ctx.setLineDash([]); ctx.stroke();
        ctx.setLineDash([3, 14]); ctx.lineDashOffset = -now / 40 - i * 7;
        ctx.strokeStyle = "rgba(15, 58, 64, .32)"; ctx.stroke();
        // channel label where the lane comes into view
        var lp = pt(l, 0.14);
        if (!mobile() && lp[0] > 8 && lp[0] < W - 8 && lp[1] < H - 110) {
          ctx.setLineDash([]);
          ctx.font = "600 11px Sora, system-ui, sans-serif";
          var w = ctx.measureText(l.name).width + 16;
          ctx.fillStyle = "rgba(255, 246, 238, .78)";
          ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(lp[0] - w / 2, lp[1] - 11, w, 22, 11); else ctx.rect(lp[0] - w / 2, lp[1] - 11, w, 22); ctx.fill();
          ctx.fillStyle = "#0F3A40"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(l.name, lp[0], lp[1] + 0.5);
        }
        // spawn a new lead on this lane now and then
        l.next -= dt;
        if (running && l.next <= 0) { dots.push({ l: l, t: 0, v: 0.00022 + Math.random() * 0.00018, r: 2.2 + Math.random() * 1.8, hot: Math.random() < 0.3 }); l.next = 900 + Math.random() * 2400; }
      });
      ctx.setLineDash([]); ctx.globalAlpha = 1;
      // leads travelling, each with a short trail
      for (var d = dots.length - 1; d >= 0; d--) {
        var o = dots[d]; o.t += o.v * dt;
        if (o.t >= 1) { rings.push({ r: 4, a: 0.55 }); dots.splice(d, 1); continue; }
        for (var s = 4; s >= 0; s--) {
          var q = pt(o.l, Math.max(0, o.t - s * 0.012));
          ctx.beginPath(); ctx.arc(q[0], q[1], o.r * (1 - s * 0.15), 0, 6.283);
          ctx.fillStyle = o.hot ? "rgba(255, 246, 238," + (0.95 - s * 0.18) + ")" : "rgba(15, 58, 64," + (0.85 - s * 0.16) + ")";
          ctx.fill();
        }
      }
      // arrival pulses at the form
      for (var g = rings.length - 1; g >= 0; g--) {
        var R = rings[g]; R.r += dt * 0.06; R.a -= dt * 0.0012;
        if (R.a <= 0) { rings.splice(g, 1); continue; }
        ctx.beginPath(); ctx.arc(tx, ty, R.r, 0, 6.283); ctx.strokeStyle = "rgba(15, 58, 64," + R.a + ")"; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(tx, ty, 5, 0, 6.283); ctx.fillStyle = "#0F3A40"; ctx.fill();
      if (running && !reduce) requestAnimationFrame(draw);
    }
    function start() { if (running || reduce) return; running = true; last = 0; requestAnimationFrame(draw); }
    function stop() { running = false; }
    layout();
    if (reduce) draw(0); else onScreen(hero, function (v) { if (v && !document.hidden) start(); else stop(); });
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
    var rz; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { layout(); if (reduce) draw(0); }, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(); if (reduce) draw(0); });
  }

  /* ---------- 2. Typing line under the tagline ---------- */
  var typeEl = $("hero-type");
  if (typeEl && !reduce) {
    var words = ["lead capture", "WhatsApp follow-ups", "lead scoring", "ad reporting", "SEO content", "review requests"];
    var wi = 0, ci = words[0].length, del = true;
    function tick() {
      var w = words[wi];
      if (del) { ci--; if (ci <= 0) { del = false; wi = (wi + 1) % words.length; } }
      else { ci++; if (ci >= words[wi].length) { del = true; typeEl.textContent = words[wi]; return setTimeout(tick, 1700); } }
      typeEl.textContent = words[wi].slice(0, Math.max(0, ci)) || "\u200b";
      setTimeout(tick, del ? 32 : 62);
    }
    setTimeout(tick, 1700);
  }

  /* ---------- 3. Automation: one lead travelling through the journey, with a live log ---------- */
  var flow = $("flow");
  if (flow) {
    var steps = [].slice.call(flow.querySelectorAll(".flow-list li:not(.flow-rail)")), dot = $("flow-dot"), clock = $("flow-clock"), con = $("flow-console");
    var LOG = [
      "→ New lead: dental clinic, Dharampeth · source Google Ads",
      "✓ Scored 86/100 · budget fits · marked Hot",
      "✓ WhatsApp sent · welcome email queued",
      "✓ Added to CRM · call task for sales",
      "↻ Nurture started · reminder in 3 days"
    ];
    var TIMES = steps.map(function (li) { var em = li.querySelector("em"); return em ? em.textContent : ""; });
    var idx = -1, timer = null, visible = false;
    function line(i) {
      var p = document.createElement("p"); p.textContent = LOG[i] || ""; con.appendChild(p);
      while (con.children.length > 4) con.removeChild(con.firstChild);
    }
    function go(i) {
      idx = i;
      steps.forEach(function (li, k) { li.classList.toggle("on", k === i); li.classList.toggle("done", k < i); });
      var li = steps[i];
      if (dot && li) dot.style.transform = "translateY(" + (li.offsetTop + li.offsetHeight / 2 - steps[0].offsetTop - steps[0].offsetHeight / 2) + "px)";
      if (clock) clock.textContent = TIMES[i];
      line(i);
    }
    function loop() {
      if (!visible) { timer = null; return; }
      if (idx >= steps.length - 1) {
        timer = setTimeout(function () { con.innerHTML = ""; idx = -1; steps.forEach(function (li) { li.classList.remove("on", "done"); }); timer = setTimeout(loop, 500); }, 2600);
        return;
      }
      go(idx + 1); timer = setTimeout(loop, 1500);
    }
    if (reduce) { steps.forEach(function (li) { li.classList.add("done"); }); LOG.forEach(function (_, i) { line(i); }); if (clock) clock.textContent = "under 1 min"; }
    else onScreen(flow, function (v) { visible = v; flow.classList.toggle("playing", v); if (v && !timer) loop(); });
  }

  /* ---------- 4. Tickers: repeat the items once so the loop is seamless ---------- */
  document.querySelectorAll(".hl-track, .cb-track").forEach(function (tr) {
    [].slice.call(tr.children).forEach(function (c) { var k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); tr.appendChild(k); });
  });

  /* ---------- 5. Sections glide in as they reach the screen ---------- */
  if (!reduce && "IntersectionObserver" in window) {
    var items = document.querySelectorAll("main .section:not(.hero) .container > *, .stage, .tool, .ind-panel");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("rv-in"); io.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el, i) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return; // already on screen: leave as is
      el.classList.add("rv"); el.style.setProperty("--rv-d", (i % 3) * 70 + "ms"); io.observe(el);
    });
  }
})();
