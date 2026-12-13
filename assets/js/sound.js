/*
 * sound.js — 用 Web Audio 即時合成的配樂與音效（不需要音檔、沒有版權問題）。須在 deck.js 之前載入。
 *
 *  <section data-music='["calm","calm","none"]'>   依步數切換配樂：calm 輕鬆／tense1~3 緊張（越來越快）／rumble 低頻轟隆／after 溫暖／none 靜音
 *  <section data-sfx='{"0":["light"],"3":[["ding",0.4]]}'>   前進到該步時播放音效，["名稱", 延遲秒]
 *      音效：light 開燈、type 打字、pop 輕彈、ding 訊息提示、whoosh 飛過、boom 火山爆發、chime 開門鈴聲
 *  M 鍵或 HUD「音效」按鈕：靜音切換（跨頁保留）
 *
 * 瀏覽器自動播放限制：每換一頁，要按一次鍵或點一下才會出聲。
 * 用專案根目錄的「簡報模式（含音效）.cmd」開啟，則一進頁面就會有聲音。
 */
(() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ss = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
  };
  const VOL = 0.6;
  let muted = ss.get("cc-mute") === "1";
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = muted ? 0 : VOL;
  master.connect(ctx.destination);
  const bus = ctx.createGain();
  bus.connect(master);
  // 一點空間感：回聲
  const dl = ctx.createDelay(1), fb = ctx.createGain(), dlf = ctx.createBiquadFilter(), wet = ctx.createGain();
  dl.delayTime.value = 0.27; fb.gain.value = 0.28; dlf.type = "lowpass"; dlf.frequency.value = 2400; wet.gain.value = 0.22;
  bus.connect(dl); dl.connect(dlf); dlf.connect(fb); fb.connect(dl); dlf.connect(wet); wet.connect(master);

  const noiseBuf = (() => {
    const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  })();
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const live = () => ctx.state === "running";
  let waking = false;

  function tone(f, t, dur, o = {}) {
    const { type = "sine", gain = 0.1, attack = 0.005, to = null, cutoff = null } = o;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = osc;
    if (cutoff) { const fl = ctx.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = cutoff; osc.connect(fl); node = fl; }
    node.connect(g); g.connect(bus);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  function hiss(t, dur, o = {}) {
    const { gain = 0.2, freq = 1000, to = null, q = 0.8, type = "lowpass", attack = 0.005 } = o;
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true;
    fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(freq, t);
    if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(bus);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }

  /* ---------- 音效 ---------- */
  const SFX = {
    light(t) {
      [0, 0.32].forEach((d) => { hiss(t + d, 0.04, { gain: 0.45, freq: 2500, type: "highpass" }); tone(140, t + d, 0.08, { gain: 0.22 }); });
    },
    type(t) {
      for (let i = 0; i < 30; i++) {
        hiss(t + i * 0.08 + Math.random() * 0.03, 0.035, { gain: 0.08 + Math.random() * 0.06, freq: 2500 + Math.random() * 2500, type: "bandpass", q: 3 });
      }
    },
    pop(t) { tone(700, t, 0.14, { gain: 0.18, to: 180 }); },
    ding(t) {
      tone(hz(84), t, 0.4, { gain: 0.22 });
      tone(hz(91), t + 0.1, 0.65, { gain: 0.18 });
      tone(hz(96), t + 0.1, 0.3, { gain: 0.04, type: "triangle" });
    },
    whoosh(t) { hiss(t, 0.45, { gain: 0.16, freq: 400, to: 3000, type: "bandpass", q: 1.2, attack: 0.15 }); },
    boom(t) {
      hiss(t, 3.4, { gain: 0.9, freq: 1400, to: 60, attack: 0.01 });
      tone(120, t, 2.2, { gain: 0.9, to: 26 });
      tone(60, t, 2.8, { gain: 0.6, to: 22, type: "triangle" });
      for (let i = 0; i < 24; i++) {  // 火山彈劈啪聲
        hiss(t + 0.3 + Math.random() * 2.2, 0.06, { gain: 0.12 + Math.random() * 0.15, freq: 1500 + Math.random() * 3000, type: "bandpass", q: 2 });
      }
    },
    chime(t) {
      [72, 76, 79, 84].forEach((m, i) => {
        tone(hz(m), t + i * 0.13, 2.4, { gain: 0.12, type: "triangle" });
        tone(hz(m + 12), t + i * 0.13, 1.2, { gain: 0.03 });
      });
    },
  };

  /* ---------- 配樂 ---------- */
  const CH = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 64]]; // Cmaj7 Am7 Fmaj7 G6
  const ARP = [0, 1, 2, 3, 2, 1, 2, 3];
  function tense(bpm, lv) {
    return {
      step: 60 / bpm / 4,
      play(t, i) {
        const bar = i % 16;
        tone(hz(33 + (bar >= 12 ? 3 : 0)), t, 0.13, { type: "sawtooth", gain: 0.06 + lv * 0.012, cutoff: 280 + lv * 420 });
        if (bar === 0) [57, 60, 64].forEach((m) => tone(hz(m), t, 0.25, { type: "square", gain: 0.018, cutoff: 1800 }));
        if (lv >= 2 && i % 2 === 0) hiss(t, 0.03, { gain: 0.05, freq: 7000, type: "highpass" });
        if (lv >= 3 && Math.random() < 0.24) tone(hz(84 + [0, 3, 7, 12][Math.floor(Math.random() * 4)]), t, 0.25, { gain: 0.07 });
      },
    };
  }
  function drone() {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), sub = ctx.createOscillator(), sg = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; fl.type = "lowpass"; fl.frequency.value = 150;
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.45, t + 1.2);
    sub.frequency.value = 41; sg.gain.setValueAtTime(0.0001, t); sg.gain.exponentialRampToValueAtTime(0.18, t + 1.2);
    s.connect(fl); fl.connect(g); g.connect(bus); sub.connect(sg); sg.connect(bus);
    s.start(); sub.start();
    return () => {
      const n = ctx.currentTime;
      [g, sg].forEach((x) => { x.gain.cancelScheduledValues(n); x.gain.setTargetAtTime(0.0001, n, 0.08); });
      s.stop(n + 0.6); sub.stop(n + 0.6);
    };
  }
  function pad(notes) {
    const t = ctx.currentTime, oscs = [];
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 2.5);
    g.connect(bus);
    notes.forEach((m, i) => {
      const o = ctx.createOscillator();
      o.type = i % 2 ? "triangle" : "sine"; o.frequency.value = hz(m); o.detune.value = (i - 2) * 4;
      o.connect(g); o.start(); oscs.push(o);
    });
    return () => {
      const n = ctx.currentTime;
      g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0.0001, n, 0.3);
      oscs.forEach((o) => o.stop(n + 2));
    };
  }
  const BEDS = {
    calm: {
      step: 60 / 84 / 2,
      play(t, i) {
        const c = CH[Math.floor(i / 8) % 4];
        tone(hz(c[ARP[i % 8]] + 12), t, 0.9, { type: "triangle", gain: 0.045, attack: 0.01 });
        if (i % 4 === 0) tone(hz(c[0] - 12), t, 1.4, { gain: 0.09, attack: 0.02 });
      },
    },
    tense1: tense(116, 1),
    tense2: tense(136, 2),
    tense3: tense(160, 3),
    rumble: {
      step: 0.6,
      start: drone,
      play(t, i) {  // 心跳般的低頻重擊
        tone(62, t, 0.35, { gain: 0.55, to: 34 });
        if (i % 2) tone(58, t + 0.18, 0.3, { gain: 0.35, to: 32 });
      },
    },
    after: {
      step: 1.1,
      start: () => pad([53, 57, 60, 64, 67]),
      play(t, i) { if (i % 2 === 0) tone(hz([84, 88, 91, 95, 96][Math.floor(Math.random() * 5)]), t, 1.8, { gain: 0.025 }); },
    },
  };

  let bed = null, bedName = "", stopCont = null, next = 0, idx = 0;
  function setBed(name) {
    if (name === bedName) return;
    bedName = name;
    document.documentElement.dataset.bed = name;
    if (stopCont) { stopCont(); stopCont = null; }
    bed = BEDS[name] || null;
    idx = 0;
    next = ctx.currentTime + 0.08;
  }
  setInterval(() => {
    if (!bed || !live()) return;
    if (bed.start && !stopCont) stopCont = bed.start();
    if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
    while (next < ctx.currentTime + 0.2) { bed.play(next, idx++); next += bed.step; }
  }, 50);

  /* ---------- 依步數觸發 ---------- */
  let prev = null;
  document.addEventListener("deck:step", (e) => {
    const { step, slide } = e.detail;
    if (slide.dataset.music) {
      const m = JSON.parse(slide.dataset.music);
      setBed(m[Math.min(step, m.length - 1)]);
    }
    if ((prev === null || step > prev) && (live() || waking) && slide.dataset.sfx) {
      (JSON.parse(slide.dataset.sfx)[step] || []).forEach((c) => {
        const [n, d = 0] = Array.isArray(c) ? c : [c];
        if (SFX[n]) SFX[n](ctx.currentTime + 0.03 + d);
      });
    }
    prev = step;
  });

  /* ---------- 自動播放解鎖與靜音 ---------- */
  const wake = () => {
    if (ctx.state === "running") return;
    waking = true;
    ctx.resume().then(() => { waking = false; });
  };
  ["keydown", "pointerdown", "touchstart"].forEach((ev) => addEventListener(ev, wake, true));

  let btn = null;
  function setMute(m) {
    muted = m;
    ss.set("cc-mute", m ? "1" : "");
    master.gain.setTargetAtTime(m ? 0 : VOL, ctx.currentTime, 0.05);
    if (btn) btn.textContent = m ? "音效：關" : "音效：開";
  }
  addEventListener("keydown", (e) => { if (e.key === "m" || e.key === "M") setMute(!muted); });
  document.addEventListener("DOMContentLoaded", () => {
    const hud = document.getElementById("hud");
    if (!hud) return;
    btn = document.createElement("button");
    btn.title = "音效開關 (M)";
    btn.textContent = muted ? "音效：關" : "音效：開";
    btn.addEventListener("click", (e) => { e.stopPropagation(); wake(); setMute(!muted); });
    hud.prepend(btn);
  });
})();
