/* AT Prime lead pop-up: a short enquiry form that sends leads to the same places as the main form
   (CRM via lead-capture.js, Web3Forms email, thank-you page with the generate_lead conversion). */
(function () {
  "use strict";
  var W3F_KEY = "e80100d4-0e10-4c52-a2d8-9b0892d45c68";
  var SHOW_AFTER_MS = 5000, SCROLL_SHARE = 0.55, SNOOZE_DAYS = 3;
  var LS_SNOOZE = "atp_popup_snooze", LS_DONE = "atp_lead_done";

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function track(event, params) { window.dataLayer = window.dataLayer || []; var o = { event: event }; for (var k in params) o[k] = params[k]; window.dataLayer.push(o); }

  // Anyone who sent the main form never sees the pop-up
  var mainForm = document.getElementById("lead-form");
  if (mainForm) mainForm.addEventListener("submit", function () { set(LS_DONE, "1"); });
  // Add ?popup to any page address to see the pop-up straight away, even after closing or sending it
  var FORCE = /[?&]popup\b/.test(location.search);
  if (!FORCE && (get(LS_DONE) || Date.now() < +(get(LS_SNOOZE) || 0))) return;

  var SERVICES = ["Complete full-funnel marketing", "Google Ads", "Meta Ads (Facebook and Instagram)", "Amazon Ads", "LinkedIn Ads and ABM",
    "SEO and AI search", "Social media marketing", "WhatsApp marketing", "Email marketing", "CRM and marketing automation", "Website or landing page", "Branding and creatives"];

  var wrap = document.createElement("div");
  wrap.className = "lp-wrap";
  wrap.hidden = true;
  wrap.innerHTML =
    '<div class="lp-backdrop" data-close></div>' +
    '<div class="lp-card" role="dialog" aria-modal="true" aria-labelledby="lp-title" aria-describedby="lp-sub">' +
      '<button type="button" class="lp-close" data-close aria-label="Close">&times;</button>' +
      '<div class="lp-intro"><p class="lp-kicker">AI at AT. Marketing Engineered.</p>' +
      '<h2 id="lp-title" tabindex="-1">Get a Free Marketing Audit</h2>' +
      '<p id="lp-sub" class="lp-sub">Share four details and our team will call you to understand your business and goals. Your free audit is built around that conversation.</p>' +
      '<ul class="lp-points"><li>A short call to understand your business</li><li>An audit shaped around your goals</li><li>No obligation to sign up</li></ul></div>' +
      '<form class="lp-form" novalidate>' +
        '<input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<div class="lp-field"><label for="lp-name">Full name</label><input id="lp-name" name="name" type="text" autocomplete="name" required></div>' +
        '<div class="lp-field"><label for="lp-phone">Phone or WhatsApp</label><input id="lp-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required pattern="[0-9+\\s\\-]{8,16}"></div>' +
        '<div class="lp-field"><label for="lp-email">Work email</label><input id="lp-email" name="email" type="email" autocomplete="email" required></div>' +
        '<div class="lp-field"><label for="lp-service">What do you need?</label><select id="lp-service" name="service" required><option value="">Select a service</option>' +
          SERVICES.map(function (s) { return "<option>" + s + "</option>"; }).join("") + "</select></div>" +
        '<button type="submit" class="btn btn-saffron lp-submit">Request My Free Audit</button>' +
        '<p class="lp-status" role="status" aria-live="polite"></p>' +
        '<p class="lp-note">No spam. Your details are never shared.</p>' +
      "</form>" +
    "</div>";
  document.body.appendChild(wrap);

  var card = wrap.querySelector(".lp-card"), form = wrap.querySelector("form"), status = wrap.querySelector(".lp-status"), btn = wrap.querySelector(".lp-submit");
  var opened = false, lastFocus = null, trigger = "";

  function contactInView() {
    var c = document.getElementById("contact"); if (!c) return false;
    var r = c.getBoundingClientRect(); return r.top < window.innerHeight * 0.8 && r.bottom > 0;
  }
  function open(why) {
    if (opened || (!FORCE && (get(LS_DONE) || contactInView() || document.querySelector(".main-nav.open")))) return;
    opened = true; trigger = why; lastFocus = document.activeElement;
    wrap.hidden = false; document.body.classList.add("lp-lock");
    requestAnimationFrame(function () { wrap.classList.add("in"); });
    // Desktop: cursor in the first field. Phones: focus the heading, so the keyboard doesn't cover the form
    var touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    setTimeout(function () { var n = document.getElementById(touch ? "lp-title" : "lp-name"); if (n) n.focus({ preventScroll: true }); }, 60);
    track("popup_view", { popup_trigger: why });
    cleanup();
  }
  function close(how) {
    wrap.classList.remove("in"); document.body.classList.remove("lp-lock");
    setTimeout(function () { wrap.hidden = true; }, 250);
    if (how !== "submitted") { set(LS_SNOOZE, String(Date.now() + SNOOZE_DAYS * 864e5)); track("popup_close", { popup_trigger: trigger }); }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  wrap.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) close("dismissed"); });
  document.addEventListener("keydown", function (e) {
    if (wrap.hidden) return;
    if (e.key === "Escape") { close("dismissed"); return; }
    if (e.key === "Tab") { // keep focus inside the pop-up
      var f = card.querySelectorAll("button, input:not(.hp), select"), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- When to show: after 30 s, after scrolling past half the page, or when the mouse heads for the tab bar ---------- */
  var timer = setTimeout(function () { open("time"); }, SHOW_AFTER_MS);
  function onScroll() { var h = document.documentElement.scrollHeight - window.innerHeight; if (h > 0 && window.scrollY / h > SCROLL_SHARE) open("scroll"); }
  function onLeave(e) { if (e.clientY <= 0 && !e.relatedTarget && Date.now() - start > 8000) open("exit"); }
  var start = Date.now();
  if (FORCE) setTimeout(function () { open("test"); }, 800);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("mouseout", onLeave);
  function cleanup() { clearTimeout(timer); window.removeEventListener("scroll", onScroll); document.removeEventListener("mouseout", onLeave); }

  /* ---------- Submit: same delivery as the main form ---------- */
  function toE164(v) { var d = String(v || "").replace(/[^0-9+]/g, ""); if (d.charAt(0) === "+") return d; d = d.replace(/^0+/, ""); if (d.length === 10) return "+91" + d; if (d.length === 12 && d.indexOf("91") === 0) return "+" + d; return d ? "+" + d : ""; }
  function setStatus(msg, type) { status.textContent = msg; status.className = "lp-status" + (type ? " " + type : ""); }
  function validate() {
    var first = null;
    form.querySelectorAll("[required]").forEach(function (el) {
      var ok = el.checkValidity() && el.value.trim() !== "";
      el.closest(".lp-field").classList.toggle("invalid", !ok); el.setAttribute("aria-invalid", String(!ok));
      if (!ok && !first) first = el;
    });
    if (first) first.focus();
    return !first;
  }
  form.addEventListener("input", function (e) { var f = e.target.closest(".lp-field"); if (f && e.target.checkValidity()) { f.classList.remove("invalid"); e.target.removeAttribute("aria-invalid"); } });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) { setStatus("Please complete the highlighted fields.", "err"); return; }
    var data = new FormData(form);
    if (data.get("botcheck")) return;
    data.append("message", "Sent from the website pop-up (" + trigger + ").");
    var crm = window.ATPCRM, ref = crm ? crm.newRef() : "";
    try { sessionStorage.setItem("atp_lead", JSON.stringify({ method: "popup_form", ref: ref, name: String(data.get("name") || "").trim().split(" ")[0], service: data.get("service") || "", budget: "", email: String(data.get("email") || "").trim().toLowerCase(), phone: toE164(data.get("phone")) })); } catch (err) {}

    // CRM and email both receive the lead; one confirmed delivery is enough
    var toCrm = crm && crm.live ? crm.submit(ref, data).then(function () { return true; }, function () { return false; }) : Promise.resolve(false);
    var mail = new FormData(form);
    mail.append("access_key", W3F_KEY); mail.append("subject", "New pop-up enquiry from atprimedigitalmedia.com"); mail.append("from_name", "AT Prime Website");
    mail.append("message", "Sent from the website pop-up (" + trigger + ")."); if (ref) mail.append("ref", ref);
    var toMail = fetch("https://api.web3forms.com/submit", { method: "POST", body: mail, headers: { Accept: "application/json" }, keepalive: true })
      .then(function (r) { return r.json(); }).then(function (j) { return !!(j && j.success); }).catch(function () { return false; });

    btn.disabled = true; setStatus("Sending your details…", "");
    var either = new Promise(function (done) { var left = 2; [toCrm, toMail].forEach(function (p) { p.then(function (ok) { left--; if (ok) done(true); else if (!left) done(false); }); }); });
    var timeout = new Promise(function (r) { setTimeout(function () { r(false); }, 10000); });
    Promise.race([either, timeout]).then(function (ok) {
      btn.disabled = false;
      if (!ok) { setStatus("We couldn't send your details. Please WhatsApp us on +91 89833 90648 or email aayushthakre111@gmail.com.", "err"); return; }
      set(LS_DONE, "1"); form.reset(); setStatus("Thank you. Your request is in.", "ok");
      close("submitted");
      var tab = window.open("/thank-you", "_blank");
      if (!tab) window.location.href = "/thank-you";
    });
  });
})();
