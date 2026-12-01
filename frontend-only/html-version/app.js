/* ==========================================================================
   MindTrack AI — application logic (vanilla JS, no build step)
   Sections: config · helpers · router · form wizard · API · results
   ========================================================================== */
(function () {
  "use strict";

  const CFG = Object.assign(
    { API_URL: "https://mindcare-ai-gnt0.onrender.com", PREDICT_PATH: "/predict", REQUEST_TIMEOUT_MS: 60000, SCORE_MAX: null, HIGHER_IS_BETTER: true },
    window.MINDTRACK_CONFIG || {}
  );

  const COUNTRIES = ["Afghanistan","Albania","Algeria","Argentina","Armenia","Australia","Austria","Azerbaijan","Bahrain","Bangladesh","Belarus","Belgium","Bhutan","Bolivia","Bosnia","Brazil","Bulgaria","Canada","Chile","China","Colombia","Costa Rica","Croatia","Cyprus","Czech Republic","Denmark","Ecuador","Egypt","Estonia","Ethiopia","Finland","France","Georgia","Germany","Ghana","Greece","Hong Kong","Hungary","Iceland","India","Indonesia","Iran","Iraq","Ireland","Israel","Italy","Jamaica","Japan","Jordan","Kazakhstan","Kenya","Kuwait","Kyrgyzstan","Latvia","Lebanon","Lithuania","Luxembourg","Malaysia","Maldives","Malta","Mexico","Moldova","Monaco","Montenegro","Morocco","Nepal","Netherlands","New Zealand","Nigeria","Norway","Oman","Pakistan","Panama","Paraguay","Peru","Philippines","Poland","Portugal","Qatar","Romania","Russia","Saudi Arabia","Serbia","Singapore","Slovakia","Slovenia","South Africa","South Korea","Spain","Sri Lanka","Sweden","Switzerland","Syria","Taiwan","Thailand","Trinidad","Turkey","UAE","UK","Ukraine","USA","Uruguay","Uzbekistan","Venezuela","Vietnam","Yemen"];

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (name, cls = "") => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const fmt = (n, d = 1) => Number(n).toLocaleString(undefined, { maximumFractionDigits: d });
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
    del(k) { try { sessionStorage.removeItem(k); } catch { /* ignore */ } },
  };

  /* ---------- router ---------- */
  const VIEWS = ["home", "assess", "results"];
  let currentView = null;

  function parseRoute() {
    const m = location.hash.match(/^#\/(\w*)/);
    const r = m ? m[1] || "home" : "home";
    return VIEWS.includes(r) ? r : "home";
  }
  function go(view) {
    const hash = view === "home" ? "#/" : `#/${view}`;
    if (location.hash === hash) render(); else location.hash = hash;
  }
  function render(afterScroll) {
    const view = parseRoute();
    VIEWS.forEach((v) => { $(`#view-${v}`).hidden = v !== view; });
    $("#navResults").setAttribute("aria-current", view === "results" ? "page" : "false");
    if (view === "results") renderResults();
    if (view !== currentView) {
      document.title = { home: "MindTrack AI — Student Mental Health Checker", assess: "Assessment · MindTrack AI", results: "Your results · MindTrack AI" }[view];
    }
    currentView = view;
    closeMenu();
    if (afterScroll) {
      requestAnimationFrame(() => document.getElementById(afterScroll)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }));
    } else {
      window.scrollTo({ top: 0 });
    }
    observeReveals();
  }
  window.addEventListener("hashchange", () => render());

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-nav]");
    if (!a) return;
    e.preventDefault();
    const scroll = a.dataset.scroll;
    const view = a.dataset.nav;
    if (view === "assess" && parseRoute() !== "assess") resetWizard(true);
    if (parseRoute() === view) { render(scroll); return; }
    const hash = view === "home" ? "#/" : `#/${view}`;
    history.pushState(null, "", hash);
    render(scroll);
  });
  window.addEventListener("popstate", () => render());

  /* mobile menu + nav shadow */
  const navToggle = $("#navToggle");
  const navLinks = $("#navLinks");
  function closeMenu() { navLinks.classList.remove("open"); navToggle.setAttribute("aria-expanded", "false"); }
  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  window.addEventListener("scroll", () => $("#nav").classList.toggle("scrolled", window.scrollY > 8), { passive: true });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* reveal on scroll */
  let io;
  function observeReveals() {
    if (!("IntersectionObserver" in window)) { $$(".reveal").forEach((el) => el.classList.add("in")); return; }
    io = io || new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.12 });
    $$(".reveal:not(.in)").forEach((el) => io.observe(el));
  }

  /* ==========================================================================
     FORM WIZARD
     ========================================================================== */
  const form = $("#form");
  const TOTAL = 3;
  let step = 1;
  let lastPayload = null;

  $("#countries").innerHTML = COUNTRIES.map((c) => `<option value="${esc(c)}"></option>`).join("");
  $("#year").textContent = new Date().getFullYear();

  /* sliders: keep range + number input in sync */
  $$("[data-slider]").forEach((field) => {
    const range = $(".range", field);
    const num = $("input[type=number]", field);
    const min = +field.dataset.min, max = +field.dataset.max, stp = +field.dataset.step;
    const hardMax = field.dataset.hardMax ? +field.dataset.hardMax : max;
    Object.assign(range, { min, max, step: stp });
    num.min = min; num.max = hardMax; num.step = stp;
    range.value = min;
    const paint = () => {
      const v = Math.min(Math.max(+range.value, min), max);
      range.style.setProperty("--fill", `${((v - min) / (max - min)) * 100}%`);
    };
    paint();
    range.addEventListener("input", () => { num.value = range.value; paint(); clearError(field); });
    num.addEventListener("input", () => {
      if (num.value !== "" && !isNaN(+num.value)) range.value = Math.min(Math.max(+num.value, min), max);
      paint(); clearError(field);
    });
  });

  /* validation */
  const RULES = {
    Age: (v) => v === "" ? "Please enter your age." : !Number.isInteger(+v) ? "Age must be a whole number." : +v < 13 || +v > 60 ? "Age must be between 13 and 60." : "",
    Gender: (v) => v ? "" : "Please choose an option.",
    Country: (v) => !v.trim() ? "Please enter your country." : v.trim().length < 2 || !/^[\p{L}\s.'()\-]+$/u.test(v.trim()) ? "Enter a valid country name." : "",
    Academic_Level: (v) => v ? "" : "Please choose your academic level.",
    Most_Used_Platform: (v) => v ? "" : "Please choose a platform.",
    Purpose_Of_Use: (v) => v ? "" : "Please choose a purpose.",
    Stress_Level: (v) => v ? "" : "Please pick the option closest to how you feel.",
  };
  function numberRule(field) {
    const num = $("input[type=number]", field);
    const min = +num.min, max = +num.max;
    return (v) => v === "" ? "Please enter a value." : isNaN(+v) ? "Enter a number." : +v < min || +v > max ? `Must be between ${min} and ${max}.` : "";
  }
  const STEP_FIELDS = {
    1: ["Age", "Gender", "Country", "Academic_Level"],
    2: ["Most_Used_Platform", "Purpose_Of_Use", "Avg_Daily_Usage_Hours", "Daily_Unlocks"],
    3: ["Study_Hours", "Physical_Activity_Hours", "Sleep_Hours_Per_Night", "Stress_Level"],
  };
  const getValue = (name) => {
    if (name === "Stress_Level") return (form.querySelector('input[name="Stress_Level"]:checked') || {}).value || "";
    return form.elements[name].value;
  };
  function setError(name, msg) {
    const f = form.querySelector(`[data-field="${name}"]`);
    f.classList.toggle("invalid", !!msg);
    $(".error span", f).textContent = msg;
    const ctl = form.elements[name];
    if (ctl && ctl.setAttribute) { msg ? ctl.setAttribute("aria-invalid", "true") : ctl.removeAttribute("aria-invalid"); }
  }
  function clearError(field) {
    field.classList.remove("invalid");
    $(".error span", field).textContent = "";
  }
  function validateField(name) {
    const field = form.querySelector(`[data-field="${name}"]`);
    const rule = RULES[name] || numberRule(field);
    const msg = rule(getValue(name));
    setError(name, msg);
    return !msg;
  }
  function validateStep(n) {
    let firstBad = null;
    STEP_FIELDS[n].forEach((name) => { if (!validateField(name) && !firstBad) firstBad = name; });
    if (firstBad) {
      const el = form.elements[firstBad];
      (el.length ? el[0] : el).focus();
    }
    return !firstBad;
  }
  form.addEventListener("change", (e) => { const n = e.target.name; if (n && n in RULES) validateField(n); });
  // once a field is flagged, re-check it live so the message clears as soon as it is fixed
  form.addEventListener("input", (e) => {
    const n = e.target.name;
    if (n && e.target.type !== "range" && form.querySelector(`[data-field="${n}"]`)?.classList.contains("invalid")) validateField(n);
  });
  form.addEventListener("focusout", (e) => {
    const n = e.target.name;
    if (!n || e.target.type === "radio") return;
    if (e.target.value !== "" && (n in RULES || STEP_FIELDS[3].includes(n) || STEP_FIELDS[2].includes(n))) validateField(n);
  });

  function showStep(n) {
    step = n;
    $$(".panel", form).forEach((p) => { p.hidden = +p.dataset.step !== n; });
    $$(".p-step").forEach((el) => {
      const s = +el.dataset.pstep;
      el.classList.toggle("active", s === n);
      el.classList.toggle("done", s < n);
      $(".p-dot", el).innerHTML = s < n ? icon("check", "icon-sm") : s;
    });
    $("#barFill").style.width = `${(n / TOTAL) * 100}%`;
    $("#progress .bar").setAttribute("aria-valuenow", n);
    $("#btnPrev").style.visibility = n === 1 ? "hidden" : "visible";
    $("#btnNext").hidden = n === TOTAL;
    $("#btnSubmit").hidden = n !== TOTAL;
    $("#formBanner").hidden = true;
  }
  $("#btnNext").addEventListener("click", () => { if (validateStep(step)) { showStep(step + 1); $("#wizard").scrollIntoView({ behavior: "smooth", block: "start" }); } });
  $("#btnPrev").addEventListener("click", () => step > 1 && showStep(step - 1));
  form.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "radio") {
      e.preventDefault();
      step < TOTAL ? $("#btnNext").click() : form.requestSubmit();
    }
  });

  function resetWizard(clear) {
    if (clear) {
      form.reset();
      $$("[data-slider]").forEach((f) => { const r = $(".range", f); r.value = f.dataset.min; r.style.setProperty("--fill", "0%"); });
      $$(".field.invalid").forEach(clearError);
    }
    setPane("form");
    showStep(1);
  }
  function setPane(which) {
    $("#form").hidden = which !== "form";
    $("#progress").hidden = which !== "form";
    $("#loading").hidden = which !== "loading";
    $("#errorState").hidden = which !== "error";
  }

  function collectPayload() {
    const n = (name) => Number(getValue(name));
    return {
      Age: n("Age"),
      Gender: getValue("Gender"),
      Country: getValue("Country").trim(),
      Academic_Level: getValue("Academic_Level"),
      Most_Used_Platform: getValue("Most_Used_Platform"),
      Purpose_Of_Use: getValue("Purpose_Of_Use"),
      Avg_Daily_Usage_Hours: n("Avg_Daily_Usage_Hours"),
      Daily_Unlocks: n("Daily_Unlocks"),
      Study_Hours: n("Study_Hours"),
      Physical_Activity_Hours: n("Physical_Activity_Hours"),
      Sleep_Hours_Per_Night: n("Sleep_Hours_Per_Night"),
      Stress_Level: getValue("Stress_Level"),
    };
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    for (let s = 1; s <= TOTAL; s++) {
      if (!validateStep(s)) { showStep(s); validateStep(s); return; }
    }
    const p = collectPayload();
    const banner = $("#formBanner");
    if (p.Sleep_Hours_Per_Night + p.Study_Hours + p.Avg_Daily_Usage_Hours + p.Physical_Activity_Hours > 24) {
      $("span", banner).textContent = "Sleep, study, activity and social-media hours add up to more than 24 hours a day. Please double-check your numbers.";
      banner.hidden = false;
      return;
    }
    banner.hidden = true;
    lastPayload = p;
    await runPrediction();
  });

  async function runPrediction() {
    setPane("loading");
    $("#wizard").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    try {
      const score = await predict(lastPayload);
      store.set("mindtrack:result", { payload: lastPayload, score, at: Date.now() });
      resetWizard(false);
      go("results");
    } catch (err) {
      showError(err);
    }
  }
  $("#btnRetry").addEventListener("click", () => lastPayload ? runPrediction() : resetWizard(false));
  $("#btnEdit").addEventListener("click", () => resetWizard(false));

  /* ==========================================================================
     API
     ========================================================================== */
  class ApiError extends Error {
    constructor(kind, message) { super(message); this.kind = kind; }
  }

  async function predict(payload) {
    const url = CFG.API_URL.replace(/\/+$/, "") + CFG.PREDICT_PATH;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), CFG.REQUEST_TIMEOUT_MS);
    let res;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
    } catch (e) {
      if (e.name === "AbortError") throw new ApiError("timeout", "The prediction service took too long to respond.");
      // fetch throws TypeError for offline server AND for CORS rejections
      throw new ApiError("network", "The browser couldn't connect to the prediction service. It may be offline, or CORS may be blocking the request.");
    } finally {
      clearTimeout(timer);
    }

    let body = null;
    try { body = await res.json(); } catch { /* non-JSON body */ }

    if (!res.ok) {
      if (res.status === 422 && body && Array.isArray(body.detail)) {
        const first = body.detail[0] || {};
        const where = Array.isArray(first.loc) ? first.loc.filter((x) => x !== "body").join(".") : "";
        throw new ApiError("validation", `The server rejected the input${where ? ` (${where})` : ""}: ${first.msg || "invalid value"}.`);
      }
      const detail = body && typeof body.detail === "string" ? body.detail : "";
      throw new ApiError("server", `The server returned an error (HTTP ${res.status}).${detail ? " " + detail : ""}`);
    }

    const raw = body ? body.predict_mental_health_score : undefined;
    const score = typeof raw === "string" && raw.trim() !== "" ? Number(raw) : raw;
    if (typeof score !== "number" || !Number.isFinite(score)) {
      throw new ApiError("response", "The server replied, but the response didn't contain a valid predict_mental_health_score.");
    }
    return score;
  }

  function showError(err) {
    const kind = err instanceof ApiError ? err.kind : "network";
    const titles = {
      network: "Couldn't reach the prediction service",
      timeout: "The service is taking too long",
      validation: "Some answers need another look",
      server: "The prediction service ran into a problem",
      response: "Unexpected response from the service",
    };
    $("#errorTitle").textContent = titles[kind];
    $("#errorMsg").textContent = err.message || "Something went wrong.";
    $("#errorHelp").hidden = !(kind === "network" || kind === "timeout");
    $("#errorUrl").textContent = CFG.API_URL.replace(/\/+$/, "") + CFG.PREDICT_PATH;
    $("#errorIcon").innerHTML = icon(kind === "network" || kind === "timeout" ? "wifi-off" : "alert", "icon-lg");
    setPane("error");
  }

  /* ==========================================================================
     RESULTS
     ========================================================================== */
  function scaleMax(score) {
    if (typeof CFG.SCORE_MAX === "number" && CFG.SCORE_MAX > 0) return CFG.SCORE_MAX;
    return score <= 10 ? 10 : 100;
  }
  function bandFor(score) {
    const max = scaleMax(score);
    let ratio = Math.min(Math.max(score / max, 0), 1);
    if (!CFG.HIGHER_IS_BETTER) ratio = 1 - ratio;
    if (ratio >= 0.7) return { key: "good", label: "Positive range", color: "var(--green-500)", ratio: score / max,
      text: "The model places your habits in a comparatively positive range. That suggests your current routine has some real strengths worth protecting." };
    if (ratio >= 0.4) return { key: "mid", label: "Moderate range", color: "var(--blue-500)", ratio: score / max,
      text: "The model places your habits in a middle range. That's common, and it usually means a few small adjustments could make a noticeable difference." };
    return { key: "low", label: "Worth some attention", color: "var(--amber-500)", ratio: score / max,
      text: "The model places your habits in a lower range. That doesn't say anything definitive about you, but it's a good moment to look at the areas below and be kind to yourself." };
  }

  function buildInsights(p) {
    const out = [];
    const add = (tone, ic, title, text, tip) => out.push({ tone, ic, title, text, tip });

    // Sleep
    const s = p.Sleep_Hours_Per_Night;
    if (s < 6) add("warn", "bed", "Sleep is on the low side", `You report ${fmt(s)} hours a night. Most young people do best with about 7–9 hours.`, "Try moving bedtime 15 minutes earlier each night until you reach 7 hours.");
    else if (s < 7) add("info", "bed", "Sleep is close to the target", `At ${fmt(s)} hours you're just under the 7–9 hour range commonly suggested.`, "Protect a consistent wake-up time, even on weekends.");
    else if (s <= 9) add("good", "bed", "Sleep looks healthy", `${fmt(s)} hours a night sits within the commonly suggested 7–9 hour range.`, null);
    else add("info", "bed", "You're sleeping longer than usual", `${fmt(s)} hours is above the typical range. Sometimes that reflects a need for recovery, or a disrupted routine.`, "If you often feel tired despite long sleep, consider mentioning it to a doctor.");

    // Social media time
    const h = p.Avg_Daily_Usage_Hours;
    if (h >= 6) add("warn", "phone", "Heavy social media time", `${fmt(h)} hours a day is a large share of your waking hours (about ${fmt((h / Math.max(24 - s, 1)) * 100, 0)}%).`, "Set app timers, and try one 'phone-free' block a day, such as meals or the first hour after waking.");
    else if (h >= 3) add("info", "phone", "Moderate social media time", `${fmt(h)} hours a day is typical, though it can add up quickly.`, "Turn off non-essential notifications so you choose when to check in.");
    else add("good", "phone", "Light social media use", `${fmt(h)} hours a day leaves plenty of room for everything else.`, null);

    if (p.Purpose_Of_Use === "Entertainment" && h >= 3) add("info", "zap", "Mostly passive scrolling?", `Your main purpose is entertainment. Passive scrolling tends to feel less restorative than active or social use.`, "Swap one scroll session for messaging a friend or a hobby you enjoy.");
    if (p.Purpose_Of_Use === "Education" && h >= 1) add("good", "book", "Learning-focused use", "Using social media mainly for education is a purposeful use of your time.", null);

    // Unlocks
    const u = p.Daily_Unlocks;
    if (u >= 100) add("warn", "zap", "Frequent phone pick-ups", `${fmt(u, 0)} unlocks a day is roughly once every ${fmt((16 * 60) / u, 0)} minutes of your waking time. That can fragment focus.`, "Keep your phone out of reach while studying, or use a focus mode.");
    else if (u >= 50) add("info", "zap", "Quite a few pick-ups", `${fmt(u, 0)} unlocks a day. Many are likely habit checks rather than real needs.`, "Notice the urge before you unlock. Even a 5-second pause helps.");

    // Activity
    const a = p.Physical_Activity_Hours;
    if (a < 0.5) add("warn", "activity", "Very little movement", `You report ${fmt(a)} hours of activity a day. Regular movement is closely linked with mood and energy.`, "Start tiny: a 10-minute walk after class counts.");
    else if (a < 1) add("info", "activity", "Some movement, room to grow", `${fmt(a)} hours a day is a good base. Around an hour daily is often recommended for young people.`, "Add a short walk or stretch between study blocks.");
    else add("good", "activity", "Active routine", `${fmt(a)} ${a === 1 ? "hour" : "hours"} of activity a day is a real strength.`, null);

    // Study balance
    const st = p.Study_Hours;
    if (st >= 9 && s < 7) add("warn", "book", "Heavy study load, short sleep", `${fmt(st)} study hours with ${fmt(s)} hours of sleep leaves little recovery time. Rest strongly supports learning.`, "Use focused 50-minute blocks with breaks, and stop screens 30 minutes before bed.");
    else if (st >= 9) add("info", "book", "Long study days", `${fmt(st)} hours a day is a heavy load.`, "Schedule real downtime so study doesn't crowd out rest.");
    else if (st < 1) add("info", "book", "Very little study time", `You report ${fmt(st)} hours of study a day, which may be fine depending on your schedule.`, null);

    // Social vs sleep
    if (h >= 5 && s < 7) add("warn", "moon", "Screens may be eating into sleep", "High social media use together with short sleep often point to late-night scrolling.", "Charge your phone outside the bedroom.");

    // Stress
    if (p.Stress_Level === "High" || p.Stress_Level === "Very High") add("warn", "heart", `${p.Stress_Level} stress`, "Sustained stress can affect sleep, focus and mood. You're not alone in this.", "Talk with someone you trust or a campus counsellor, especially if stress feels constant.");
    else if (p.Stress_Level === "Medium") add("info", "heart", "Moderate stress", "A manageable level of stress is normal, but it helps to have outlets.", "Try 5 minutes of slow breathing or a short walk when you notice tension rising.");
    else add("good", "heart", "Low stress", "Feeling mostly calm is a great foundation. Keep the routines that help.", null);

    return out;
  }

  const ICON_MAP = { moon: "moon", heart: "activity" }; // map to sprite names that exist

  function meter({ label, value, max, lo, hi, unit = "h", note }) {
    const pct = Math.min(100, (value / max) * 100);
    const band = lo != null ? `<i class="m-band" style="left:${(lo / max) * 100}%;width:${(((hi ?? max) - lo) / max) * 100}%"></i>` : "";
    return `<div class="meter"><div class="meter-top"><span>${esc(label)}</span><b>${fmt(value)} ${unit}</b></div>
      <div class="m-track">${band}<i class="m-fill" style="width:${pct}%"></i></div>
      ${note ? `<small>${esc(note)}</small>` : ""}</div>`;
  }

  function renderResults() {
    const root = $("#resultsRoot");
    const saved = store.get("mindtrack:result");
    if (!saved || typeof saved.score !== "number") {
      root.innerHTML = `
        <div class="narrow"><div class="card state-card" style="margin-top:8px">
          <div class="state-icon">${icon("chart", "icon-lg")}</div>
          <h2>No assessment yet</h2>
          <p>Your results will appear here once you complete the short questionnaire. It takes about three minutes.</p>
          <div class="state-actions"><a class="btn btn-primary" href="#/assess" data-nav="assess">Start assessment ${icon("arrow-right", "icon-sm arrow")}</a></div>
        </div></div>`;
      return;
    }

    const { payload: p, score } = saved;
    const max = scaleMax(score);
    const band = bandFor(score);
    const display = fmt(score, 2);
    const L = Math.PI * 110;
    const ratio = Math.min(Math.max(score / max, 0), 1);
    const social = p.Avg_Daily_Usage_Hours, sleep = p.Sleep_Hours_Per_Night, study = p.Study_Hours, act = p.Physical_Activity_Hours;
    const other = Math.max(0, 24 - (social + sleep + study + act));
    const parts = [
      { k: "Sleep", v: sleep, c: "var(--blue-500)" },
      { k: "Study", v: study, c: "var(--green-700)" },
      { k: "Social media", v: social, c: "var(--amber-500)" },
      { k: "Physical activity", v: act, c: "var(--green-400)" },
      { k: "Everything else", v: other, c: "var(--line-strong)" },
    ];
    const insights = buildInsights(p);
    const tips = insights.filter((i) => i.tip && i.tone !== "good").map((i) => i.tip).slice(0, 5);
    tips.push("If low mood, anxiety or stress persists, reaching out to a counsellor, doctor or someone you trust is a strong, healthy step.");
    const goodCount = insights.filter((i) => i.tone === "good").length;

    root.innerHTML = `
      <div class="page-head" style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
        <div><h1>Your results</h1><p>Generated from the answers you submitted, using the prediction model.</p></div>
        <div class="results-actions">
          <button class="btn btn-secondary" id="btnPrint">${icon("printer", "icon-sm")} Print</button>
          <a class="btn btn-primary" href="#/assess" data-nav="assess">${icon("refresh", "icon-sm")} Retake assessment</a>
        </div>
      </div>

      <div class="results-grid">
        <aside class="card score-card">
          <span class="eyebrow" style="justify-content:center">Mental health score</span>
          <div class="gauge" role="img" aria-label="Score ${esc(display)} out of ${max}">
            <svg viewBox="0 0 260 150">
              <path class="gauge-track" d="M20 130 A110 110 0 0 1 240 130" fill="none" stroke-width="18" stroke-linecap="round"/>
              <path class="gauge-fill" id="gaugeFill" d="M20 130 A110 110 0 0 1 240 130" fill="none" stroke="${band.color}" stroke-width="18" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L}"/>
            </svg>
            <div class="gauge-value"><strong id="scoreNum">${reduceMotion ? esc(display) : "0"}</strong><span>out of ${max}</span></div>
          </div>
          <div class="scale"><span>0</span><span>${max}</span></div>
          <div class="band ${band.key}">${esc(band.label)}</div>
          <h2>What this means</h2>
          <p>${esc(band.text)} You shared ${goodCount} habit${goodCount === 1 ? "" : "s"} that look${goodCount === 1 ? "s" : ""} healthy, and the cards on this page highlight where small changes could help most.</p>
          <div class="raw">${icon("info", "icon-sm")}<span>This is a machine-learning estimate for self-reflection, <b>not a clinical diagnosis</b> or medical assessment.</span></div>
        </aside>

        <div class="stack">
          <div class="card panel-card">
            <div class="card-head"><div class="chip-icon">${icon("clipboard")}</div><div><h3>Your answers</h3></div></div>
            <dl class="summary-list">
              ${[["Age", p.Age], ["Gender", p.Gender], ["Country", p.Country], ["Academic level", p.Academic_Level], ["Main platform", p.Most_Used_Platform], ["Purpose", p.Purpose_Of_Use], ["Stress level", p.Stress_Level], ["Study", fmt(p.Study_Hours) + " h/day"], ["Activity", fmt(p.Physical_Activity_Hours) + " h/day"]]
                .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}
            </dl>
          </div>

          <div class="card panel-card">
            <div class="card-head"><div class="chip-icon blue">${icon("phone")}</div><div><h3>Social media usage</h3></div></div>
            <div class="mini-stats" style="margin-top:0;margin-bottom:20px">
              <div class="mini-stat"><small>Per day</small><strong>${fmt(social)} h</strong></div>
              <div class="mini-stat"><small>Per week</small><strong>${fmt(social * 7)} h</strong></div>
              <div class="mini-stat"><small>Unlocks per day</small><strong>${fmt(p.Daily_Unlocks, 0)}</strong></div>
            </div>
            ${meter({ label: "Daily social media time", value: social, max: 12, lo: 0, hi: 3, note: "Shaded area marks light use (up to about 3 hours a day)." })}
            ${meter({ label: "Daily phone unlocks", value: p.Daily_Unlocks, max: 200, lo: 0, hi: 50, unit: "×", note: "Shaded area marks fewer than about 50 pick-ups a day." })}
          </div>

          <div class="card panel-card">
            <div class="card-head"><div class="chip-icon">${icon("bed")}</div><div><h3>Sleep &amp; study pattern</h3></div></div>
            <p class="sub" style="margin-top:-6px">How your 24 hours add up. Activities can overlap, so treat this as a rough picture.</p>
            <div class="day-bar" role="img" aria-label="Breakdown of a 24-hour day">
              ${parts.map((x) => `<i style="flex:${Math.max(x.v, 0.0001)};background:${x.c}" title="${esc(x.k)}: ${fmt(x.v)} h"></i>`).join("")}
            </div>
            <div class="legend">${parts.map((x) => `<div><i style="background:${x.c}"></i><span>${esc(x.k)}</span><b>${fmt(x.v)} h</b></div>`).join("")}</div>
            <div style="margin-top:24px;display:grid;gap:18px">
              ${meter({ label: "Sleep per night", value: sleep, max: 12, lo: 7, hi: 9, note: "Shaded area marks the commonly suggested 7–9 hours." })}
              ${meter({ label: "Study per day", value: study, max: 12 })}
              ${meter({ label: "Physical activity per day", value: act, max: 3, lo: 1, hi: 3, note: "Shaded area marks about an hour or more." })}
            </div>
          </div>

          <div class="card panel-card">
            <div class="card-head"><div class="chip-icon amber">${icon("sparkles")}</div><div><h3>Lifestyle insights</h3></div></div>
            <div class="insights">
              ${insights.map((i) => `<div class="insight ${i.tone}"><div class="chip-icon">${icon(ICON_MAP[i.ic] || i.ic)}</div><div><h4>${esc(i.title)}</h4><p>${esc(i.text)}</p></div></div>`).join("")}
            </div>
          </div>

          <div class="card panel-card">
            <div class="card-head"><div class="chip-icon">${icon("sprout")}</div><div><h3>Suggestions to try</h3></div></div>
            <ul class="tips">${tips.map((t) => `<li>${icon("check", "icon-sm")}<span>${esc(t)}</span></li>`).join("")}</ul>
          </div>

          <div class="disclaimer-strip">${icon("info")}<p><b>Please note:</b> MindTrack AI is an educational tool. Its score and insights are not a diagnosis, treatment or substitute for professional care. If you're feeling overwhelmed, please contact a mental-health professional or a local helpline.</p></div>
        </div>
      </div>`;

    $("#btnPrint").addEventListener("click", () => window.print());

    // animate gauge + number to the real returned value
    const fill = $("#gaugeFill");
    requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.strokeDashoffset = L * (1 - ratio); }));
    if (!reduceMotion) {
      const el = $("#scoreNum");
      const t0 = performance.now(), dur = 1100;
      const tick = (t) => {
        const k = Math.min((t - t0) / dur, 1);
        el.textContent = k < 1 ? fmt(score * (1 - Math.pow(1 - k, 3)), 2) : display;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  /* ---------- init ---------- */
  fetch(CFG.API_URL.replace(/\/+$/, "") + "/", { method: "GET", mode: "cors" }).catch(() => {});
  resetWizard(false);
  render();
})();
