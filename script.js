/* AT Prime Digital Media — script.js (final, no libraries) */
(function () {
  "use strict";

  // ---- Setting: replace with your real WhatsApp number (country code, no + or spaces) ----
  var WHATSAPP_NUMBER = "918983390648";

  var $ = function (id) { return document.getElementById(id); };
  var header = document.querySelector(".site-header");
  var keepSolid = header && header.classList.contains("scrolled");
  var toggle = document.querySelector(".menu-toggle");
  var nav = $("main-nav");
  var stepsEl = $("steps");
  var steps = stepsEl ? stepsEl.querySelectorAll("li") : [];
  var leadMsg = $("f-msg");
  var leadService = $("f-service");

  if ($("year")) $("year").textContent = new Date().getFullYear();

  /* ---------- Tracking: events for Google Tag Manager ---------- */
  window.dataLayer = window.dataLayer || [];
  function track(event, params) {
    var o = { event: event };
    for (var k in params) if (Object.prototype.hasOwnProperty.call(params, k)) o[k] = params[k];
    window.dataLayer.push(o);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href") || "", sec = a.closest("section[id], footer, header, .mobile-bar, .call-float, .wa-float");
    var where = sec ? (sec.id || sec.className.split(" ")[0] || sec.tagName.toLowerCase()) : "page";
    if (href.indexOf("https://wa.me/") === 0) track("whatsapp_click", { link_location: where });
    else if (href.indexOf("tel:") === 0) track("call_click", { link_location: where });
    else if (href.indexOf("mailto:") === 0) track("email_click", { link_location: where });
  }, true);

  var inr = function (n) { return "₹" + Math.round(n).toLocaleString("en-IN"); };
  var num = function (n) { return Math.round(n).toLocaleString("en-IN"); };

  /* ---------- Topographic contours ---------- */
  function rand(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function drawContours(svg, seed, cx, cy, rings, gap) {
    var r = rand(seed), NS = "http://www.w3.org/2000/svg", frag = document.createDocumentFragment(), waves = [];
    for (var w = 0; w < 4; w++) waves.push({ f: 2 + Math.floor(r() * 5), a: 0.03 + r() * 0.07, p: r() * Math.PI * 2, drift: (r() - 0.5) * 0.25 });
    for (var k = 0; k < rings; k++) {
      var base = 40 + k * gap, d = "";
      for (var i = 0; i <= 140; i++) {
        var t = (i / 140) * Math.PI * 2, m = 1;
        for (var j = 0; j < waves.length; j++) m += waves[j].a * Math.sin(waves[j].f * t + waves[j].p + k * waves[j].drift);
        d += (i ? "L" : "M") + (cx + Math.cos(t) * base * m * 1.25).toFixed(1) + " " + (cy + Math.sin(t) * base * m).toFixed(1);
      }
      var p = document.createElementNS(NS, "path");
      p.setAttribute("d", d + "Z");
      p.setAttribute("pathLength", "1");
      if (k % 4 === 3) p.setAttribute("class", "major");
      p.style.setProperty("--d", k);
      frag.appendChild(p);
    }
    svg.appendChild(frag);
  }
  if ($("hero-contours")) drawContours($("hero-contours"), 2107, 1180, 420, 22, 46);
  document.querySelectorAll(".section-contours").forEach(function (svg, i) {
    drawContours(svg, 991 + i * 37 * (+svg.getAttribute("data-contours") || 1), i % 2 ? 200 : 1450, i % 2 ? 760 : 180, 20, 52);
  });

  /* ---------- Keep the hero H1 on one line (desktop/tablet) ---------- */
  var h1 = document.getElementById("hero-title");
  function fitH1() {
    if (!h1) return;
    h1.style.fontSize = "";
    if (window.innerWidth <= 760) return;
    var max = parseFloat(getComputedStyle(h1).fontSize), size = max, avail = h1.parentElement.clientWidth -
      parseFloat(getComputedStyle(h1.parentElement).paddingLeft) - parseFloat(getComputedStyle(h1.parentElement).paddingRight);
    while (h1.scrollWidth > avail && size > 24) { size -= 1; h1.style.fontSize = size + "px"; }
  }
  fitH1();
  window.addEventListener("resize", fitH1);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitH1);

  /* ---------- Hero: Find Your Growth Plan (3 taps) ---------- */
  var growth = $("growth");
  if (growth) {
    var STEPS = [
      { q: "What kind of business do you run?", key: "biz", opts: [
        ["clinic", "Clinic or Hospital"], ["school", "School or Coaching"], ["realestate", "Real Estate"],
        ["local", "Shop, Café or Salon"], ["online", "Online Store"], ["b2b", "B2B or Manufacturing"] ] },
      { q: "What do you want more of?", key: "goal", opts: [
        ["calls", "Calls and Enquiries"], ["walkins", "Walk-in Customers"], ["sales", "Online Sales"], ["trust", "Followers and Trust"] ] },
      { q: "What's your monthly marketing budget?", key: "budget", opts: [
        ["low", "Under ₹15,000"], ["mid", "₹15,000 to ₹50,000"], ["high", "Above ₹50,000"], ["unsure", "Not Sure Yet"] ] }
    ];
    // Plain-language channel cards
    var C = {
      gads:   ["Google Ads", "Show up first when people search."],
      maps:   ["Google Maps Listing", "Get found by people nearby."],
      seo:    ["SEO", "Free Google traffic, month after month."],
      wa:     ["Instant WhatsApp Replies", "Every enquiry answered in seconds."],
      meta:   ["Facebook and Instagram Ads", "Reach buyers while they scroll."],
      insta:  ["Instagram Content", "Reels and posts that build trust."],
      reviews:["Google Reviews", "More 5-star reviews, more trust."],
      offers: ["WhatsApp Offers", "Bring past customers back."],
      amazon: ["Amazon Ads", "Top spots in Amazon search."],
      cart:   ["Cart Recovery", "Win back abandoned carts."],
      linkedin:["LinkedIn Outreach", "Reach decision-makers directly."],
      email:  ["Email Follow-Ups", "Nurture buyers until they sign."],
      brochure:["WhatsApp Brochure Bot", "Sends brochures, books site visits."]
    };
    var PLAN = { calls: ["gads", "maps", "wa"], walkins: ["maps", "insta", "offers"], sales: ["meta", "gads", "cart"], trust: ["insta", "reviews", "seo"] };
    var OVERRIDE = {
      realestate: { calls: ["meta", "gads", "brochure"] },
      online: { sales: ["meta", "amazon", "cart"], calls: ["meta", "gads", "wa"] },
      b2b: { calls: ["linkedin", "gads", "email"], sales: ["linkedin", "gads", "email"] },
      clinic: { trust: ["reviews", "maps", "insta"] },
      school: { calls: ["meta", "gads", "wa"] }
    };
    var TIPS = {
      low: "<b>Smart start:</b> begin with the first two, add the third later.",
      mid: "<b>Good fit:</b> your budget can run all three.",
      high: "<b>Ready to scale:</b> all three, plus full automation.",
      unsure: "<b>No problem:</b> we'll suggest a budget on the call."
    };
    var answers = {}, step = 0;
    var stage = $("gp-stage"), result = $("gp-result"), opts = $("gp-opts"), dots = growth.querySelectorAll(".gp-dots span");
    function anim(el) { el.classList.remove("enter"); void el.offsetWidth; el.classList.add("enter"); }
    function label(stepIdx, val) { var o = STEPS[stepIdx].opts.filter(function (x) { return x[0] === val; })[0]; return o ? o[1] : ""; }
    function render(focus) {
      var st = STEPS[step];
      $("gp-step").textContent = "Step " + (step + 1) + " of 3";
      dots.forEach(function (d, i) { d.classList.toggle("on", i <= step); });
      $("gp-q").textContent = st.q;
      opts.innerHTML = "";
      opts.classList.toggle("gp-opts-list", st.opts.length <= 4);
      st.opts.forEach(function (o) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = o[1];
        if (answers[st.key] === o[0]) b.classList.add("picked");
        b.addEventListener("click", function () {
          answers[st.key] = o[0]; b.classList.add("picked");
          setTimeout(function () { if (step < 2) { step++; render(true); } else showPlan(); }, 160);
        });
        opts.appendChild(b);
      });
      $("gp-back").hidden = step === 0;
      stage.hidden = false; result.hidden = true; anim(stage);
      if (focus) $("gp-q").focus({ preventScroll: true });
    }
    function showPlan() {
      var keys = (OVERRIDE[answers.biz] && OVERRIDE[answers.biz][answers.goal]) || PLAN[answers.goal];
      $("gp-step").textContent = label(0, answers.biz);
      dots.forEach(function (d) { d.classList.add("on"); });
      $("gp-rtitle").textContent = "Your plan for more " + label(1, answers.goal).toLowerCase();
      $("gp-plan").innerHTML = "";
      keys.forEach(function (k) {
        var li = document.createElement("li"), b = document.createElement("b"), s = document.createElement("span");
        b.textContent = C[k][0]; s.textContent = C[k][1]; li.appendChild(b); li.appendChild(s); $("gp-plan").appendChild(li);
      });
      $("gp-tip").innerHTML = TIPS[answers.budget];
      stage.hidden = true; result.hidden = false; anim(result);
      $("gp-rtitle").focus({ preventScroll: true });
      track("growth_plan_complete", { business_type: label(0, answers.biz), goal: label(1, answers.goal), budget: label(2, answers.budget) });
      $("gp-cta").onclick = function () {
        prefillLead("Growth plan: " + label(0, answers.biz) + ", wants more " + label(1, answers.goal).toLowerCase() + ", budget " + label(2, answers.budget) +
          ". Suggested: " + keys.map(function (k) { return C[k][0]; }).join(", ") + ". Please send this plan.", "Complete full-funnel marketing");
        var bud = $("f-budget");
        if (bud) { var map = { low: "Under ₹15,000", mid: "₹15,000 to ₹50,000" }; if (map[answers.budget]) bud.value = map[answers.budget]; }
      };
    }
    $("gp-back").addEventListener("click", function () { if (step > 0) { step--; render(true); } });
    $("gp-restart").addEventListener("click", function () { answers = {}; step = 0; render(true); });
    render(false);
  }

  /* ---------- Scroll: header + process timeline ---------- */
  var ticking = false;
  function onScroll() {
    var st = window.scrollY || document.documentElement.scrollTop;
    if (header && !keepSolid) header.classList.toggle("scrolled", st > 24);
    if (stepsEl) {
      // Horizontal process line fills as the section travels up the screen
      var vh = window.innerHeight, rect = stepsEl.getBoundingClientRect();
      var fill = Math.min(1, Math.max(0, (vh * 0.9 - rect.top) / (vh * 0.55)));
      stepsEl.style.setProperty("--fill", fill.toFixed(3));
      steps.forEach(function (li, i) { li.classList.toggle("reached", fill >= i / (steps.length - 1) - 0.001 && fill > 0); });
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    nav.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); toggle.focus(); } });
    window.addEventListener("resize", function () { if (window.innerWidth > 960) setMenu(false); });
  }

  /* Prefill the contact form from a tool and draw attention to it */
  function prefillLead(text, service) {
    if (leadMsg) leadMsg.value = text;
    if (leadService && service) {
      for (var i = 0; i < leadService.options.length; i++) if (leadService.options[i].text === service) { leadService.selectedIndex = i; break; }
    }
    var form = $("lead-form");
    if (form) { form.classList.remove("highlight"); void form.offsetWidth; form.classList.add("highlight"); }
  }

  /* Reveal the automation workflow once when it scrolls into view */
  var flow = document.querySelector(".flow");
  if (flow && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { flow.classList.add("in"); io.disconnect(); } });
    }, { threshold: 0.35 });
    io.observe(flow);
  }

  /* CTAs with data-service pre-select the service in the form */
  document.querySelectorAll("[data-service]").forEach(function (a) {
    a.addEventListener("click", function () { prefillLead(leadMsg ? leadMsg.value : "", a.getAttribute("data-service")); });
  });

  /* ---------- Industry tabs (arrow keys supported) ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.ind-tabs [role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      $(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
    if (window.innerWidth <= 960) tab.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectTab(t, false); });
    t.addEventListener("keydown", function (e) {
      var k = e.key, n = null;
      if (k === "ArrowDown" || k === "ArrowRight") n = tabs[(i + 1) % tabs.length];
      if (k === "ArrowUp" || k === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (k === "Home") n = tabs[0];
      if (k === "End") n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* ---------- ROI calculator ---------- */
  // Indicative Indian benchmarks (blended Google + Meta): CPC range in ₹, click-to-lead rate range,
  // default customer value in ₹ and default lead-to-customer rate in %.
  var BENCH = {
    realestate: { cpc: [25, 60], cvr: [0.02, 0.05], value: 3000000, close: 1 },
    education:  { cpc: [15, 35], cvr: [0.04, 0.09], value: 25000,   close: 10 },
    healthcare: { cpc: [15, 40], cvr: [0.05, 0.10], value: 5000,    close: 30 },
    ecommerce:  { cpc: [8, 20],  cvr: [0.015, 0.03], value: 1500,   close: 100 },
    restaurant: { cpc: [6, 15],  cvr: [0.04, 0.08], value: 1200,    close: 40 },
    interior:   { cpc: [20, 45], cvr: [0.03, 0.06], value: 300000,  close: 5 },
    b2b:        { cpc: [25, 60], cvr: [0.02, 0.05], value: 200000,  close: 10 },
    local:      { cpc: [12, 30], cvr: [0.05, 0.10], value: 8000,    close: 25 }
  };
  var cInd = $("c-industry"), cBud = $("c-budget"), cVal = $("c-value"), cClose = $("c-close");
  var last = {};

  function paintRange(el) { var p = ((el.value - el.min) / (el.max - el.min)) * 100; el.style.setProperty("--fill", p + "%"); }

  function tween(el, to, fmt) {
    var from = +(el.getAttribute("data-v") || 0);
    el.setAttribute("data-v", to);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = fmt(to); return; }
    var start = null, dur = 450;
    function step(ts) {
      if (!start) start = ts;
      var t = Math.min(1, (ts - start) / dur), e = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function calc() {
    if (!cInd) return;
    var b = BENCH[cInd.value], budget = +cBud.value, value = Math.max(0, +cVal.value || 0), close = +cClose.value / 100;
    var cpc = (b.cpc[0] + b.cpc[1]) / 2, cvr = (b.cvr[0] + b.cvr[1]) / 2;
    var clicks = budget / cpc, leads = clicks * cvr;
    var leadsLo = leads * 0.7, leadsHi = leads * 1.3;
    var customers = leads * close, revenue = customers * value, roas = revenue / budget;

    $("o-budget").textContent = inr(budget);
    $("o-close").textContent = cClose.value + "%";
    paintRange(cBud); paintRange(cClose);

    tween($("r-clicks"), clicks, num);
    tween($("r-leads"), leads, num);
    $("r-leads-range").textContent = "Likely range " + num(leadsLo) + " to " + num(leadsHi);
    tween($("r-cpl"), budget / leads, inr);
    tween($("r-customers"), customers, function (n) { return n < 10 ? n.toFixed(1) : num(n); });
    tween($("r-revenue"), revenue, inr);
    $("r-revenue-range").textContent = "Likely range " + inr(revenue * 0.7) + " to " + inr(revenue * 1.3);
    tween($("r-roas"), roas, function (n) { return n.toFixed(1); });
    $("r-meter").style.width = Math.min(100, (roas / 10) * 100) + "%";
    $("r-hint").textContent = roas >= 2
      ? "Every ₹1 spent could return about ₹" + roas.toFixed(1) + ". The marker shows 2x, a common break-even target."
      : "Every ₹1 spent could return about ₹" + roas.toFixed(1) + ". Below 2x, improving your offer, landing page or close rate matters more than budget.";

    last = { industry: cInd.options[cInd.selectedIndex].text, budget: budget, leads: leads, cpl: budget / leads, revenue: revenue, roas: roas };
  }

  if (cInd) {
    cInd.addEventListener("change", function () { var b = BENCH[cInd.value]; cVal.value = b.value; cClose.value = b.close; calc(); });
    [cBud, cVal, cClose].forEach(function (el) { el.addEventListener("input", calc); });
    calc();
    $("calc-cta").addEventListener("click", function () {
      track("roi_forecast_click", { industry: last.industry, ad_budget: last.budget, estimated_roas: Number(last.roas.toFixed(1)) });
      prefillLead("ROI calculator: " + last.industry + ", budget " + inr(last.budget) + "/month. Estimate shown: about " + num(last.leads) +
        " leads at " + inr(last.cpl) + " per lead, " + last.roas.toFixed(1) + "x ROAS. Please send an exact forecast.", "Complete full-funnel marketing");
    });
  }

  /* ---------- Marketing health check (quiz) ---------- */
  var QUESTIONS = [
    { q: "Is your Google Business Profile verified, with photos and recent posts?", fix: "Complete and verify your Google Business Profile, add photos and post weekly to win Google Maps searches in Nagpur." },
    { q: "Does your website load in under 3 seconds on mobile?", fix: "Speed up your website on mobile. Slow pages lose visitors before they ever see your offer." },
    { q: "Do you track leads and sales from your website, ads and calls (GA4, pixel or conversion tracking)?", fix: "Set up GA4, conversion and call tracking so you know exactly which channel brings customers." },
    { q: "Do you know your cost per lead or cost per sale?", fix: "Start measuring cost per lead and cost per sale. It's the number that decides where your budget should go." },
    { q: "Does your business appear on page one of Google for your main service + city?", fix: "Build SEO-optimised service and location pages so you rank for \"your service in Nagpur\" searches." },
    { q: "Do you post on Instagram or Facebook at least 3 times a week?", fix: "Plan a consistent content calendar with reels and posts so your brand looks active and trustworthy." },
    { q: "Do you collect new Google reviews every month?", fix: "Ask every happy customer for a Google review. Reviews lift your Maps ranking and your conversion rate." },
    { q: "Do AI tools like ChatGPT or Google AI Overviews mention your business when asked for providers in your city?", fix: "Add answer-first FAQs, schema markup and consistent listings so AI search tools can recommend you." }
  ];
  var answers = [], qi = 0;
  var qText = $("q-text"), qCount = $("q-count"), qBar = $("q-bar"), qBack = $("q-back"), qStage = $("q-stage"), qResult = $("q-result");

  function animateIn(el) { el.classList.remove("enter"); void el.offsetWidth; el.classList.add("enter"); }

  function renderQ() {
    qCount.textContent = "Question " + (qi + 1) + " of " + QUESTIONS.length;
    qText.textContent = QUESTIONS[qi].q;
    qBar.style.width = (qi / QUESTIONS.length) * 100 + "%";
    qBack.hidden = qi === 0;
    document.querySelectorAll("#q-options button").forEach(function (b) { b.classList.toggle("picked", answers[qi] === +b.getAttribute("data-v")); });
    animateIn(qStage);
  }

  function showResult() {
    var total = answers.reduce(function (a, b) { return a + b; }, 0);
    var score = Math.round((total / (QUESTIONS.length * 2)) * 100);
    qBar.style.width = "100%";
    qStage.hidden = true; qResult.hidden = false; animateIn(qResult);
    track("health_check_complete", { score: score });

    var grade, summary, color;
    if (score >= 75) { grade = "Strong Foundation"; color = "#1F7A4D"; summary = "Your basics are in place. The next gains come from scaling ads and sharpening conversion rates."; }
    else if (score >= 45) { grade = "Room to Grow"; color = "#F28A21"; summary = "You have some pieces working, but gaps are costing you leads every month."; }
    else { grade = "Needs Attention"; color = "#C2410C"; summary = "Customers are likely finding your competitors first. Fixing the basics will make the biggest difference."; }

    var fill = $("g-fill");
    fill.style.stroke = color;
    fill.style.strokeDashoffset = 100;
    requestAnimationFrame(function () { requestAnimationFrame(function () { fill.style.strokeDashoffset = 100 - score; }); });
    $("g-score").setAttribute("data-v", 0);
    tween($("g-score"), score, function (n) { return Math.round(n); });
    $("g-grade").textContent = grade;
    $("g-summary").textContent = summary;

    var weak = QUESTIONS.map(function (q, i) { return { fix: q.fix, v: answers[i] }; })
      .filter(function (x) { return x.v < 2; })
      .sort(function (a, b) { return a.v - b.v; })
      .slice(0, 3);
    if (!weak.length) weak = [{ fix: "Scale your best-performing campaigns and test new audiences while keeping cost per lead stable." }];
    $("g-fixes").innerHTML = "";
    weak.forEach(function (w) { var li = document.createElement("li"); li.textContent = w.fix; $("g-fixes").appendChild(li); });
    $("g-grade").focus({ preventScroll: true });

    $("quiz-cta").onclick = function () {
      prefillLead("Marketing health check score: " + score + "/100 (" + grade + "). Top fixes: " + weak.map(function (w) { return w.fix; }).join(" | ") + " Please send a free fix-it plan.", "Complete full-funnel marketing");
    };
  }

  if (qText) {
    document.querySelectorAll("#q-options button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        answers[qi] = +btn.getAttribute("data-v");
        btn.classList.add("picked");
        setTimeout(function () {
          if (qi < QUESTIONS.length - 1) { qi++; renderQ(); qText.focus({ preventScroll: true }); } else { showResult(); }
        }, 180);
      });
    });
    qBack.addEventListener("click", function () { if (qi > 0) { qi--; renderQ(); qText.focus({ preventScroll: true }); } });
    $("q-restart").addEventListener("click", function () { answers = []; qi = 0; qResult.hidden = true; qStage.hidden = false; renderQ(); qText.focus({ preventScroll: true }); });
    renderQ();
  }

  /* ---------- Lead form ---------- */
  // Every form with class js-lead (top form and contact form) sends leads the same way
  document.querySelectorAll("form.js-lead").forEach(bindLeadForm);
  function bindLeadForm(form) {
  var method = form.getAttribute("data-method") || "website_form";
  var statusEl = form.querySelector(".form-status"), submitBtn = form.querySelector('button[type="submit"]');
  function setStatus(msg, type) { statusEl.textContent = msg; statusEl.className = "form-status" + (type ? " " + type : ""); }

  function validate() {
    var first = null;
    form.querySelectorAll("[required]").forEach(function (el) {
      var ok = el.checkValidity() && el.value.trim() !== "";
      el.closest(".field").classList.toggle("invalid", !ok);
      el.setAttribute("aria-invalid", String(!ok));
      if (!ok && !first) first = el;
    });
    if (first) first.focus();
    return !first;
  }

  function sendViaWhatsApp(data) {
    var text = [
      "Hi AT Prime, I'd like a free marketing audit.",
      "Name: " + data.get("name"), "Phone: " + data.get("phone"), "Email: " + data.get("email"),
      data.get("business") ? "Business: " + data.get("business") : "",
      data.get("website") ? "Website/Instagram: " + data.get("website") : "",
      "Service: " + data.get("service"),
      data.get("budget") ? "Budget: " + data.get("budget") : "",
      data.get("message") ? "Goals: " + data.get("message") : ""
    ].filter(Boolean).join("\n");
    window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  }

  function toE164(v) { var d = String(v || "").replace(/[^0-9+]/g, ""); if (d.charAt(0) === "+") return d; d = d.replace(/^0+/, ""); if (d.length === 10) return "+91" + d; if (d.length === 12 && d.indexOf("91") === 0) return "+" + d; return d ? "+" + d : ""; }

  function saveLead(method, data, ref) {
    try { sessionStorage.setItem("atp_lead", JSON.stringify({ method: method, ref: ref || "", name: String(data.get("name") || "").trim().split(" ")[0], service: data.get("service") || "", budget: data.get("budget") || "", email: String(data.get("email") || "").trim().toLowerCase(), phone: toE164(data.get("phone")) })); } catch (err) {}
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) { setStatus("Please complete the highlighted fields.", "err"); return; }
    var data = new FormData(form);
    if (data.get("botcheck")) return;
    var key = data.get("access_key");
    var crm = window.ATPCRM, ref = crm ? crm.newRef() : "";
    saveLead(method, data, ref);
    // The CRM and Web3Forms both receive the lead. One success is enough, so either can cover for the other
    var toCrm = crm && crm.live ? crm.submit(ref, data).then(function () { return true; }, function () { return false; }) : Promise.resolve(false);
    // Thank-you page opens in a new tab; this tab stays on the site
    var btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    setStatus("Sending your details…", "");
    // Deliver the lead first, then show the thank-you page, so no lead is lost if the browser leaves this page
    var sent = (key && key.indexOf("YOUR_") !== 0)
      ? fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" }, keepalive: true })
          .then(function (r) { return r.json(); }).then(function (j) { return !!(j && j.success); }).catch(function () { return false; })
      : Promise.resolve(false);
    var timeout = new Promise(function (r) { setTimeout(function () { r(false); }, 10000); });
    var either = new Promise(function (done) {
      var left = 2; [toCrm, sent].forEach(function (p) { p.then(function (ok) { left--; if (ok) done(true); else if (!left) done(false); }); });
    });
    Promise.race([either, timeout]).then(function (ok) {
      if (btn) btn.disabled = false;
      if (!ok) { setStatus("We couldn't send your details. Please WhatsApp us on +91 89833 90648 or email aayushthakre111@gmail.com.", "err"); return; }
      form.reset();
      try { localStorage.setItem("atp_lead_done", "1"); } catch (err) {}
      setStatus("Thank you. Your request is in, and we'll reply within one working day.", "ok");
      var thanksTab = window.open("/thank-you", "_blank");
      if (!thanksTab) window.location.href = "/thank-you";
    });
  });

  form.addEventListener("input", function (e) {
    var f = e.target.closest(".field");
    if (f && f.classList.contains("invalid") && e.target.checkValidity()) { f.classList.remove("invalid"); e.target.removeAttribute("aria-invalid"); }
  });
  }
})();
