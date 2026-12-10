/* AT Prime lead capture: remembers where a visitor came from and delivers the form to the CRM.
   Load it before script.js: <script src="/lead-capture.js" data-crm="https://YOUR-CRM-ADDRESS"></script> */
(function () {
  "use strict";
  var me = document.currentScript, CRM = ((me && me.getAttribute("data-crm")) || "").replace(/\/$/, "");
  var live = /^https?:\/\//.test(CRM);
  var KEYS = "utm_source utm_medium utm_campaign utm_term utm_content utm_id utm_source_platform utm_creative_format utm_marketing_tactic gclid gbraid wbraid gad_source gad_campaignid gclsrc dclid fbclid msclkid li_fat_id ttclid twclid campaignid adgroupid creative keyword matchtype network device devicemodel placement loc_physical loc_interest targetid adset_id ad_id site_source_name".split(" ");
  var DAY = 864e5;

  function get(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function cookie(n) { var m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")); return m ? decodeURIComponent(m[1]) : ""; }
  function code(n) { var a = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", s = "", r = new Uint8Array(n); crypto.getRandomValues(r); for (var i = 0; i < n; i++) s += a[r[i] % a.length]; return s; }

  /* ---------- 1. Remember each arrival: first touch, last touch, and up to 8 in between ---------- */
  var now = Date.now(), j = get("atp_journey", { touches: [], sessions: 0, pages: 0, seen: 0, tools: {} });
  j.touches = (j.touches || []).filter(function (t) { return now - Date.parse(t.ts) < 90 * DAY; }); // same 90 days as Google's click window
  (function () {
    var q = new URLSearchParams(location.search), params = {}, tagged = false;
    KEYS.forEach(function (k) { var v = q.get(k); if (v) { params[k] = v.slice(0, 500); if (k !== "device" && k !== "network") tagged = true; } });
    var outside = document.referrer && document.referrer.indexOf(location.origin) !== 0;
    var newVisit = now - (j.seen || 0) > 30 * 60 * 1000;
    if (newVisit) j.sessions++;
    if (tagged || outside || newVisit) {
      var last = j.touches[j.touches.length - 1], same = last && !newVisit && JSON.stringify(last.params) === JSON.stringify(params) && last.referrer === (outside ? document.referrer.slice(0, 300) : "");
      if (!same) j.touches.push({ ts: new Date(now).toISOString(), landing: location.pathname, referrer: outside ? document.referrer.slice(0, 300) : "", params: params });
      if (j.touches.length > 9) j.touches.splice(1, j.touches.length - 9); // always keep the first
    }
    j.pages++; j.seen = now; set("atp_journey", j);
  })();

  /* ---------- 2. Note use of the site's own tools, from the events script.js already sends ---------- */
  var dl = window.dataLayer = window.dataLayer || [], push = dl.push;
  dl.push = function () {
    try {
      var e = arguments[0];
      if (e && e.event === "health_check_complete") j.tools.health = e.score;
      if (e && e.event === "growth_plan_complete") j.tools.plan = { business_type: e.business_type, goal: e.goal, budget: e.budget };
      if (e && e.event === "roi_forecast_click") j.tools.roi = true;
      if (e && /_complete$|^roi_/.test(e.event || "")) set("atp_journey", j);
    } catch (x) {}
    return push.apply(dl, arguments);
  };

  function attribution() { return { touches: j.touches }; }
  function ids() {
    var ga = cookie("_ga").split("."), s = (document.cookie.match(/_ga_[A-Z0-9]+=GS\d\.\d\.s?(\d+)/) || [])[1];
    return { ga_client_id: ga.length > 3 ? ga.slice(-2).join(".") : "", ga_session_id: s || "", gcl_au: cookie("_gcl_au"), fbp: cookie("_fbp"), fbc: cookie("_fbc") };
  }
  function device() {
    var u = navigator.userAgent, tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
    return { type: /iPad|Tablet/.test(u) ? "Tablet" : /Mobi|Android|iPhone/.test(u) ? "Mobile" : "Computer", os: (u.match(/Android|iPhone|iPad|Windows|Mac OS X|Linux/) || [""])[0], browser: /Edg\//.test(u) ? "Edge" : /SamsungBrowser/.test(u) ? "Samsung Internet" : /Chrome\//.test(u) ? "Chrome" : /Firefox\//.test(u) ? "Firefox" : /Safari\//.test(u) ? "Safari" : "", screen: screen.width + "x" + screen.height, language: navigator.language, timezone: tz };
  }
  function send(path, body) {
    var s = JSON.stringify(body); // text/plain keeps this a simple request, so there is no extra round trip
    return fetch(CRM + "/api/" + path, { method: "POST", body: s, headers: { "Content-Type": "text/plain" }, keepalive: s.length < 6e4 }).then(function (r) {
      if (!r.ok) { var e = new Error("CRM answered " + r.status); e.final = r.status >= 400 && r.status < 500 && r.status !== 429; throw e; } return r.json();
    });
  }

  /* ---------- 3. Deliver leads. A lead stays in the outbox until the CRM confirms it ---------- */
  function deliver(lead, tries) {
    return send("lead", lead).then(function (r) { set("atp_outbox", get("atp_outbox", []).filter(function (x) { return x.ref !== lead.ref; })); return r; }, function (e) {
      if (e.final || tries <= 0) throw e;
      return new Promise(function (ok) { setTimeout(ok, 1500); }).then(function () { return deliver(lead, tries - 1); });
    });
  }
  window.ATPCRM = {
    live: live,
    newRef: function () { return "ATP-" + code(8); },
    submit: function (ref, data) { // data: the form's FormData. Returns a promise that fails if the CRM could not be reached
      if (!live) return Promise.reject(new Error("CRM address not set"));
      var f = function (n) { return String(data.get(n) || ""); };
      var lead = { ref: ref, name: f("name"), phone: f("phone"), email: f("email"), business: f("business"), service: f("service"), budget: f("budget"), goals: f("message"), botcheck: f("botcheck"), page: location.pathname, attribution: attribution(), journey: { sessions: j.sessions, pages: j.pages }, tools: j.tools, ids: ids(), device: device() };
      set("atp_outbox", get("atp_outbox", []).concat([lead]).slice(-3));
      return deliver(lead, 2);
    },
    thankYou: function (ref, again) { // the thank-you page can open before the lead itself is saved, so ask again once
      if (live && ref) send("touch", { type: "thank_you", ref: ref }).then(function (r) { if (!r.saved && !again) setTimeout(function () { window.ATPCRM.thankYou(ref, true); }, 5000); }).catch(function () {});
    }
  };
  if (live) setTimeout(function () { get("atp_outbox", []).forEach(function (l) { deliver(l, 1).catch(function () {}); }); }, 2500);

  /* ---------- 4. WhatsApp: add a short code to the message, so a chat can be traced to its ad ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]'); if (!a || !live) return;
    try {
      var u = new URL(a.href), c = code(6), t = (u.searchParams.get("text") || "Hi AT Prime.").replace(/\s*\(Ref: [A-Z0-9]{6}\)$/, "");
      a.href = u.origin + u.pathname + "?text=" + encodeURIComponent(t + " (Ref: " + c + ")");
      send("touch", { type: "whatsapp", ref: c, where: location.pathname, sessions: j.sessions, attribution: attribution() }).catch(function () {});
    } catch (x) {}
  }, true);
})();
