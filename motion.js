/* AT Prime: motion layer for the whole homepage.
   One idea runs through it: a lead moves through the business, and the page moves with it.
   Everything pauses off screen and stays still for visitors who prefer reduced motion. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };
  function onScreen(el, cb, threshold) {
    if (!("IntersectionObserver" in window)) { cb(true); return; }
    new IntersectionObserver(function (en) { cb(en[0].isIntersecting); }, { threshold: threshold || 0.05 }).observe(el);
  }
  function once(el, cb, threshold) {
    if (!("IntersectionObserver" in window)) { cb(); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); cb(); } }, { threshold: threshold || 0.3 });
    io.observe(el);
  }

  /* ---------- 1. Hero: leads leave each source chip and flow into the form ---------- */
  var canvas = $("hero-flow"), hero = canvas && canvas.closest(".hero"), target = $("hero-form");
  var chips = all(".hs-chip");
  if (canvas && hero && target && chips.length && canvas.getContext) {
    var ctx = canvas.getContext("2d"), W = 0, H = 0, lanes = [], dots = [], rings = [], running = false, last = 0, tx = 0, ty = 0;
    function layout() {
      var r = hero.getBoundingClientRect(), f = target.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      var phone = W < 900; // phones: the form sits under the chips, so lines drop straight down into it
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (phone) { tx = f.left - r.left + f.width / 2; ty = f.top - r.top - 1; }
      else { tx = f.left - r.left - 2; ty = f.top - r.top + f.height * 0.5; }
      lanes = chips.map(function (c, i) {
        var b = c.getBoundingClientRect(), sx = b.left - r.left + b.width / 2, sy = b.bottom - r.top + 2;
        if (phone) {
          var gap = ty - sy;
          return { chip: c, p: [sx, sy, sx, sy + gap * 0.55, tx + (sx - tx) * 0.25, ty - gap * 0.45, tx, ty], next: 600 + i * 420 + Math.random() * 900 };
        }
        // drop below the chip, sweep right under the copy, rise into the form
        var dip = 44 + i * 9;
        return { chip: c, p: [sx, sy, sx + 30, sy + dip, tx - 140 - i * 6, ty + 30 + (i - 3) * 8, tx, ty], next: 600 + i * 420 + Math.random() * 900 };
      });
    }
    function pt(p, t) {
      var u = 1 - t;
      return [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6],
              u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]];
    }
    function ping(chip) { chip.classList.remove("ping"); void chip.offsetWidth; chip.classList.add("ping"); }
    function draw(now) {
      var dt = Math.min(48, now - (last || now)); last = now;
      ctx.clearRect(0, 0, W, H);
      {
        lanes.forEach(function (l, i) {
          var p = l.p;
          ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]);
          ctx.setLineDash([]); ctx.lineWidth = 1; ctx.strokeStyle = "rgba(15, 58, 64, .14)"; ctx.stroke();
          ctx.setLineDash([2, 10]); ctx.lineDashOffset = -now / 45 - i * 5; ctx.strokeStyle = "rgba(15, 58, 64, .3)"; ctx.stroke();
          l.next -= dt;
          if (running && l.next <= 0) {
            dots.push({ p: p, t: 0, v: 0.00034 + Math.random() * 0.00012, hot: Math.random() < 0.35 });
            ping(l.chip); l.next = 2600 + Math.random() * 3200;
          }
        });
        ctx.setLineDash([]);
        for (var d = dots.length - 1; d >= 0; d--) {
          var o = dots[d]; o.t += o.v * dt;
          if (o.t >= 1) { rings.push({ r: 5, a: 0.5 }); dots.splice(d, 1); continue; }
          for (var s = 5; s >= 0; s--) {
            var q = pt(o.p, Math.max(0, o.t - s * 0.01));
            ctx.beginPath(); ctx.arc(q[0], q[1], 3 - s * 0.4, 0, 6.283);
            ctx.fillStyle = o.hot ? "rgba(255, 246, 238," + (1 - s * 0.17) + ")" : "rgba(15, 58, 64," + (0.9 - s * 0.15) + ")";
            ctx.fill();
          }
        }
        for (var g = rings.length - 1; g >= 0; g--) {
          var R = rings[g]; R.r += dt * 0.05; R.a -= dt * 0.001;
          if (R.a <= 0) { rings.splice(g, 1); continue; }
          ctx.beginPath(); ctx.arc(tx, ty, R.r, 0, 6.283); ctx.strokeStyle = "rgba(15, 58, 64," + R.a + ")"; ctx.lineWidth = 1.5; ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(tx, ty, 4.5, 0, 6.283); ctx.fillStyle = "#0F3A40"; ctx.fill();
      }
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

  /* ---------- 2. "We automate ___" typing line ---------- */
  var typeEl = $("hero-type");
  if (typeEl && !reduce) {
    var words = ["Lead Capture", "WhatsApp Follow-Ups", "Lead Scoring", "Ad Reporting", "SEO Content", "Review Requests"];
    var wi = 0, ci = words[0].length, del = true;
    function tick() {
      if (del) { ci--; if (ci <= 0) { del = false; wi = (wi + 1) % words.length; } }
      else { ci++; if (ci >= words[wi].length) { del = true; typeEl.textContent = words[wi]; return setTimeout(tick, 1800); } }
      typeEl.textContent = words[wi].slice(0, Math.max(0, ci)) || "\u200b";
      setTimeout(tick, del ? 30 : 60);
    }
    setTimeout(tick, 1800);
  }

  /* ---------- 3. Automation: one lead travelling through the journey, with a live log ---------- */
  var flow = $("flow");
  if (flow) {
    var steps = all(".flow-list li:not(.flow-rail)", flow), dot = $("flow-dot"), clock = $("flow-clock"), con = $("flow-console");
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
  all(".hl-track, .cb-track").forEach(function (tr) {
    [].slice.call(tr.children).forEach(function (c) { var k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); tr.appendChild(k); });
  });

  /* ---------- Our Tools: two small previews that keep working ---------- */
  var rows = $("tv-crm-rows");
  if (rows) {
    var LEADS = [["New enquiry", "Google Ads", "hot", "Hot"], ["Clinic owner", "Meta Ads", "warm", "Warm"], ["Coaching institute", "SEO", "hot", "Hot"],
      ["Retail store", "WhatsApp", "cold", "Cold"], ["Interior studio", "Instagram", "warm", "Warm"], ["Real estate broker", "Website form", "hot", "Hot"]];
    var li = 0;
    function addLead(animate) {
      var L = LEADS[li++ % LEADS.length], r = document.createElement("li");
      r.innerHTML = "<b></b><span></span><i class='" + L[2] + "'></i>";
      r.children[0].textContent = L[0]; r.children[1].textContent = L[1]; r.children[2].textContent = L[3];
      if (animate) r.className = "in";
      rows.insertBefore(r, rows.firstChild);
      while (rows.children.length > 3) rows.removeChild(rows.lastChild);
    }
    addLead(false); addLead(false); addLead(false);
    if (!reduce) { var crmT = null; onScreen(rows, function (v) { if (v && !crmT) crmT = setInterval(function () { addLead(true); }, 2400); else if (!v && crmT) { clearInterval(crmT); crmT = null; } }); }
  }
  var card = $("tv-card"), pmTimer = $("tv-timer");
  if (card) {
    var col = 0, mins = 130;
    function moveCard() {
      col = (col + 1) % 3;
      card.style.setProperty("--col", col);
      card.classList.toggle("done", col === 2);
      if (col === 1) { mins += 25 + Math.round(Math.random() * 20); if (pmTimer) pmTimer.textContent = Math.floor(mins / 60) + "h " + (mins % 60) + "m"; }
    }
    if (!reduce) { var pmT = null; onScreen(card, function (v) { if (v && !pmT) pmT = setInterval(moveCard, 1900); else if (!v && pmT) { clearInterval(pmT); pmT = null; } }); }
  }

  /* ---------- 5. Scroll progress line under the header ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var bar = document.createElement("span"); bar.className = "scroll-prog"; bar.setAttribute("aria-hidden", "true"); header.appendChild(bar);
    var pending = false;
    window.addEventListener("scroll", function () {
      if (pending) return; pending = true;
      requestAnimationFrame(function () {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ")"; pending = false;
      });
    }, { passive: true });
  }

  if (reduce || !("IntersectionObserver" in window)) {
    all("h2").forEach(function (h) { h.classList.add("hl-in"); });
    return;
  }

  /* ---------- 6. Headings: the bold keywords get a saffron highlight as they arrive ---------- */
  all("main h2").forEach(function (h) { once(h, function () { h.classList.add("hl-in"); }, 0.6); });

  /* ---------- 7. Content glides in, card by card ---------- */
  var groups = [
    ".z-head", ".z-copy", ".funnel", ".svc-col", ".tool", ".ind-tabs", ".reach", ".quiz", ".health .z-copy",
    ".photo-band", ".choose-grid li", ".steps li", ".founder-stats li", ".founder-card", ".founder-path li",
    ".adv-card", ".adv-stats li", ".faq-list details", ".contact-copy", ".lead-form", ".areas-inner > *"
  ];
  var seen = new Set();
  groups.forEach(function (sel) {
    all(sel).forEach(function (el, i) {
      if (seen.has(el) || el.closest(".hero")) return;
      seen.add(el);
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return; // already on screen
      el.classList.add("rv"); el.style.setProperty("--rv-d", (i % 4) * 90 + "ms");
      once(el, function () { el.classList.add("rv-in"); }, 0.12);
    });
  });

  /* ---------- 8. Numbers count up when they come into view ---------- */
  all(".founder-stats b, .adv-stats b").forEach(function (b) {
    var txt = b.textContent, m = txt.match(/^([^\d]*)([\d][\d,]*\.?\d*)(.*)$/);
    if (!m) return;
    var pre = m[1], raw = m[2].replace(/,/g, ""), post = m[3], to = parseFloat(raw), dec = (raw.split(".")[1] || "").length;
    b.setAttribute("aria-label", txt);
    once(b, function () {
      var t0 = performance.now(), dur = 1400;
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        b.textContent = pre + (to * e).toFixed(dec) + post;
        if (k < 1) requestAnimationFrame(step); else b.textContent = txt;
      })(t0);
    }, 0.6);
  });

  /* ---------- 9. Section backdrops: contour lines draw themselves in ---------- */
  all(".section-contours").forEach(function (svg) { once(svg, function () { svg.classList.add("draw"); }, 0.15); });

  /* ---------- 10. Photo band: gentle depth while scrolling past ---------- */
  var band = document.querySelector(".photo-band .photo");
  if (band) {
    var bandOn = false;
    onScreen(band, function (v) { bandOn = v; });
    window.addEventListener("scroll", function () {
      if (!bandOn) return;
      var r = band.getBoundingClientRect(), k = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      band.style.transform = "scale(1.08) translateY(" + (k * -24).toFixed(1) + "px)";
    }, { passive: true });
  }
})();
