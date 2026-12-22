/*
 * chime.js — 訊息「叮咚」提示音，用 Web Audio 即時合成，不需要音檔（放在 deck.js 之前載入，才收得到第一次 deck:step）
 *
 * 頁面元素加 data-chime：往後按到它那一步（data-s）出現時響一聲，時間跟著 data-d（× 0.15 秒，同 deck.js）
 *   data-chime=""      一般的叮咚
 *   data-chime="soft"  小聲、短一點（訊息洗版時用，疊在一起才不會太吵）
 * 倒退、跳頁或直接開某一步都不響；按 M 靜音／開聲
 *
 * window.Chime.dingdong(delaySec = 0, soft = false)  也可以自己呼叫
 */
(() => {
  const HI = 1318.5, LO = 1046.5; // E6 → C6，下行大三度的「叮咚」
  let ctx, out, muted = false;

  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    // 好幾聲疊在一起時壓一下，避免破音
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 6;
    out = ctx.createGain();
    out.gain.value = 0.9;
    out.connect(comp).connect(ctx.destination);
  }

  // 一個鐘聲：正弦基音＋一點高泛音，快速起音、指數衰減
  function bell(freq, t, peak, len) {
    [[1, peak], [2.76, peak * 0.18]].forEach(([mul, g0]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq * mul;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(g0, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len * (mul > 1 ? 0.4 : 1));
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + len + 0.05);
    });
  }

  function dingdong(delay = 0, soft = false) {
    if (muted) return;
    if (!ctx) setup();
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    const t = ctx.currentTime + 0.03 + delay;
    const peak = soft ? 0.16 : 0.3, len = soft ? 0.55 : 0.9, gap = soft ? 0.11 : 0.16;
    bell(HI, t, peak, len);
    bell(LO, t + gap, peak, len * 1.2);
  }

  let last = null;
  document.addEventListener("deck:step", (e) => {
    const { step, slide } = e.detail;
    const forward = last !== null && step === last + 1;
    last = step;
    if (!forward) return;
    // 同一時間出現的兩則錯開一點，聽得出是兩聲
    const used = [];
    slide.querySelectorAll(`[data-chime][data-s="${step}"]`).forEach((el) => {
      let d = (+el.dataset.d || 0) * 0.15;
      while (used.some((u) => Math.abs(u - d) < 0.12)) d += 0.22;
      used.push(d);
      dingdong(d, el.dataset.chime === "soft");
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "m" || e.key === "M") muted = !muted;
  });

  window.Chime = { dingdong, isMuted: () => muted };
})();
