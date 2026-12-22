/*
 * deck.js — 每頁共用的簡報 runtime
 *  - 注入共用元件：HUD（回首頁／備忘稿／全螢幕按鈕）、頁碼、備忘稿面板
 *  - 頁內分步（data-steps / .f[data-s] / [data-cur] / demo 狀態）
 *  - 跨頁導航：依 deck-manifest.js 的 DECK_PAGES 決定上下頁（標 hidden: true 的頁面播放時跳過）
 *  - 網址 hash：#2 = 本頁第 2 步；#end = 本頁最後一步
 *  - 計時器與備忘稿開關以 sessionStorage 跨頁保留
 */
(() => {
  const PAGES = (window.DECK_PAGES || []).filter((p) => !p.hidden);
  const ss = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
  };

  /* ---------- 共用元件：注入 chrome ---------- */
  document.body.insertAdjacentHTML("beforeend", `
<div id="hud">
  <button id="bHome" title="回到首頁 (H)">回首頁</button>
  <button id="bNotes" title="備忘稿 (N)">備忘稿</button>
  <button id="bFull" title="全螢幕 (F)">全螢幕</button>
</div>
<div id="counter" aria-live="polite"></div>
<aside id="notes" hidden>
  <div class="nh"><b id="nTitle"></b><button id="timer" title="點一下歸零">00:00</button></div>
  <div id="nBody"></div>
</aside>`);

  const stage = document.getElementById("stage");
  const viewport = document.getElementById("viewport");
  const notes = document.getElementById("notes");
  const timerBtn = document.getElementById("timer");
  const el = document.querySelector(".slide");
  const maxStep = +el.dataset.steps || 0;

  const file = decodeURIComponent(location.pathname.split("/").pop());
  const pageIdx = PAGES.findIndex((p) => p.file === file);
  const title = pageIdx >= 0 ? PAGES[pageIdx].title : el.getAttribute("aria-label") || "";
  const notesText = (document.getElementById("speaker-notes")?.textContent || "").trim();

  let step = 0;
  let t0 = +ss.get("herdr-t0") || null;

  document.querySelectorAll("[data-d]").forEach((x) => (x.style.transitionDelay = `${+x.dataset.d * 0.15}s`));

  function fit() {
    const r = viewport.getBoundingClientRect();
    const s = Math.min(r.width / 1280, r.height / 720) * 0.97;
    stage.style.transform = `scale(${s})`;
  }

  const CHIP = { "待處理": "c-todo", "處理中": "c-doing", "已完成": "c-done", "處理完成": "c-done", "篩選中": "c-filter", "看結果": "c-filter" };
  function demo() {
    el.querySelectorAll(".ds").forEach((d) => {
      const n = +d.dataset.ds;
      d.classList.toggle("cur", n === step);
      d.classList.toggle("done", n < step);
    });
    el.querySelectorAll(".chip").forEach((c) => {
      const st = JSON.parse(c.dataset.states)[step];
      const label = (CHIP[st] === "c-done" ? "✓ " : "") + st;
      if (c.textContent !== label) {
        if (c.textContent) { c.classList.remove("flip"); void c.offsetWidth; c.classList.add("flip"); }
        c.textContent = label;
        c.className = "chip " + CHIP[st] + (c.classList.contains("flip") ? " flip" : "");
      }
    });
    const AST = { run: "處理中", done: "完成", idle: "閒置", need: "needs you" };
    el.querySelectorAll(".ast[data-states]").forEach((a) => {
      const st = JSON.parse(a.dataset.states)[step];
      if (!a.classList.contains("s-" + st)) { a.className = "ast s-" + st; a.textContent = AST[st]; }
    });
    el.querySelectorAll(".row[data-hl]").forEach((r) => r.classList.toggle("hl", JSON.parse(r.dataset.hl).includes(step)));
  }

  function render(restart) {
    el.classList.add("active");
    const frags = el.querySelectorAll(".f");
    if (restart) { frags.forEach((x) => x.classList.remove("on")); void el.offsetWidth; }
    frags.forEach((x) => x.classList.toggle("on", +x.dataset.s <= step));
    el.querySelectorAll("[data-cur]").forEach((x) => x.classList.toggle("cur", +x.dataset.cur === step || (x.dataset.hold != null && step >= +x.dataset.cur)));
    document.body.classList.toggle("dark", el.hasAttribute("data-dark"));
    if (el.hasAttribute("data-demo")) demo();
    document.dispatchEvent(new CustomEvent("deck:step", { detail: { step, slide: el } }));

    const n = pageIdx >= 0 ? pageIdx + 1 : "?";
    document.getElementById("counter").textContent = `${n} / ${PAGES.length || "?"}`;
    document.getElementById("nTitle").textContent = `${n}. ${title}`;
    document.getElementById("nBody").textContent = notesText;
    try { history.replaceState(null, "", step ? `#${step}` : location.pathname + location.search); } catch (e) {}
  }

  function goPage(i, hash = "") {
    if (i < 0 || i >= PAGES.length || i === pageIdx) return;
    location.href = encodeURIComponent(PAGES[i].file) + hash;
  }
  function goHome() {
    if (pageIdx === 0) { step = 0; render(true); }
    else goPage(0);
  }
  function startTimer() { if (!t0) { t0 = Date.now(); ss.set("herdr-t0", t0); } }
  function next() {
    startTimer();
    if (step < maxStep) { step++; render(false); }
    else if (pageIdx >= 0) goPage(pageIdx + 1);
  }
  function prev() {
    if (step > 0) { step--; render(false); }
    else if (pageIdx >= 0) goPage(pageIdx - 1, "#end");
  }

  function setNotes(open) {
    notes.hidden = !open;
    document.body.classList.toggle("notes-open", open);
    ss.set("herdr-notes", open ? "1" : "");
  }
  function toggleNotes() { setNotes(notes.hidden); setTimeout(fit, 320); }
  function full() {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }

  document.addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("button") && (e.key === " " || e.key === "Enter")) return;
    const k = e.key;
    if (["ArrowRight", "ArrowDown", " ", "PageDown", "Enter"].includes(k)) { e.preventDefault(); next(); }
    else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); prev(); }
    else if (k === "Home" || k === "h" || k === "H") goHome();
    else if (k === "End") goPage(PAGES.length - 1);
    else if (k === "n" || k === "N") toggleNotes();
    else if (k === "f" || k === "F") full();
  });
  stage.addEventListener("click", (e) => {
    const r = stage.getBoundingClientRect();
    if (e.clientX < r.left + r.width * 0.25) prev(); else next();
  });
  let tx = null;
  stage.addEventListener("touchstart", (e) => (tx = e.touches[0].clientX), { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (tx == null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
    tx = null;
  });

  document.getElementById("bHome").addEventListener("click", goHome);
  // 頁面內的回首頁按鈕（data-home）：不觸發舞台的上一步／下一步
  document.querySelectorAll("[data-home]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); goHome(); }));
  document.getElementById("bNotes").addEventListener("click", toggleNotes);
  document.getElementById("bFull").addEventListener("click", full);
  timerBtn.addEventListener("click", () => { t0 = Date.now(); ss.set("herdr-t0", t0); });
  function tick() {
    const s = t0 ? Math.floor((Date.now() - t0) / 1000) : 0;
    timerBtn.textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    timerBtn.style.color = s > 180 ? "#FF9C8A" : "#fff";
  }
  setInterval(tick, 500);
  tick();

  let hudT;
  document.addEventListener("mousemove", () => {
    document.body.classList.add("hud-on");
    clearTimeout(hudT);
    hudT = setTimeout(() => document.body.classList.remove("hud-on"), 2500);
  });

  window.addEventListener("resize", fit);
  if (ss.get("herdr-notes")) setNotes(true);
  fit();
  const h = location.hash.slice(1);
  step = h === "end" ? maxStep : Math.min(Math.max(parseInt(h, 10) || 0, 0), maxStep);
  render(true);
})();
