/*
 * bumblebee.js — 《大黃蜂的飛行》主旋律（林姆斯基-高沙可夫，公版曲），用 Web Audio 在瀏覽器即時合成，不需要音檔
 *
 * window.Bumblebee.start()       開始（已在播就不動）；瀏覽器要求頁面上按過鍵或點過才會出聲，還沒有就等下一次按鍵
 * window.Bumblebee.stop()        淡出停止
 * window.Bumblebee.toggleMute()  靜音切換，回傳是否靜音（還沒出聲時這一下只負責讓它出聲）
 * window.Bumblebee.status()      { playing, muted, state }
 *
 * 一格 = 十六分音符；先放一次開頭的半音下行，之後主題（A 小調 → 上四度 → 回來 → 收尾）一直循環
 */
(() => {
  const SEMI = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
  const hz = (name) => {
    const [, n, o] = name.match(/^([A-G]#?)(\d)$/);
    return 440 * 2 ** ((SEMI[n] + (+o + 1) * 12 - 69) / 12);
  };
  // 每小節：八個十六分音符的旋律＋低音（根音、五度）
  const A1 = ["A5 G#5 G5 F#5 F5 A#5 A5 G#5", "A2", "E3"];
  const A2 = ["A5 G#5 G5 F#5 F5 F#5 G5 G#5", "A2", "E3"];
  const D1 = ["D6 C#6 C6 B5 A#5 D#6 D6 C#6", "D3", "A2"];
  const D2 = ["D6 C#6 C6 B5 A#5 B5 C6 C#6", "D3", "A2"];
  const E1 = ["E5 F5 E5 D#5 E5 F5 E5 D#5", "E2", "B2"];
  const E2 = ["E5 F5 E5 D#5 E5 F#5 G5 G#5", "E2", "B2"];
  const INTRO = [["E6 D#6 D6 C#6 D6 C#6 C6 B5", "A2", "E3"], ["C6 B5 A#5 A5 G#5 G5 F#5 F5", "A2", "E3"], E1, E2];
  const LOOP = [A1, A2, A1, A2, D1, D2, D1, D2, A1, A2, E1, E2];
  // 攤平成一格一格：旋律音高，偶數格配一個低音（根音、五度交替）
  const steps = [...INTRO, ...LOOP].flatMap(([mel, root, fifth]) =>
    mel.split(" ").map((n, i) => ({ mel: hz(n), bass: i % 2 ? null : hz(i % 4 ? fifth : root) })));
  const LOOP_START = INTRO.length * 8;
  const STEP = 0.09; // 秒／十六分音符，約 167 BPM
  const VOLUME = 0.5;

  let ctx, master, lead, oscs, timer, nextT, idx, playing = false, muted = false;

  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    // 主旋律：兩個略微走音的鋸齒波＋低通，嗡嗡的像蜜蜂；輕微顫音
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2600;
    lp.Q.value = 0.8;
    lead = ctx.createGain();
    lead.gain.value = 0;
    lp.connect(lead).connect(master);
    const lfo = ctx.createOscillator(), depth = ctx.createGain();
    lfo.frequency.value = 6;
    depth.gain.value = 6; // cents
    lfo.connect(depth);
    oscs = [0, 8].map((detune) => {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.detune.value = detune;
      depth.connect(o.detune);
      o.connect(lp);
      o.start();
      return o;
    });
    lfo.start();
  }

  function play(step, t) {
    oscs.forEach((o) => o.frequency.setValueAtTime(step.mel, t));
    lead.gain.setValueAtTime(0.16, t);
    lead.gain.linearRampToValueAtTime(0.09, t + STEP * 0.9);
    if (!step.bass) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle";
    o.frequency.value = step.bass;
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.17);
  }

  // 每 25 毫秒往前排 0.25 秒內要響的音，計時器抖動也不會走音
  function schedule() {
    while (nextT < ctx.currentTime + 0.25) {
      play(steps[idx], nextT);
      nextT += STEP;
      idx = idx + 1 < steps.length ? idx + 1 : LOOP_START;
    }
  }

  function fade(to, sec) {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(to, now + sec);
  }

  function start() {
    if (!ctx) setup();
    if (ctx.state !== "running") {
      ctx.resume().catch(() => {});
      // 還沒有使用者手勢：等下一次按鍵或點擊再出聲
      const kick = () => ctx.resume().catch(() => {});
      document.addEventListener("keydown", kick, { once: true });
      document.addEventListener("pointerdown", kick, { once: true });
    }
    if (playing) return;
    playing = true;
    idx = 0;
    nextT = ctx.currentTime + 0.08;
    fade(muted ? 0 : VOLUME, 0.4);
    timer = setInterval(schedule, 25);
    schedule();
  }

  function stop() {
    if (!playing) return;
    playing = false;
    clearInterval(timer);
    fade(0, 0.3);
    lead.gain.cancelScheduledValues(ctx.currentTime + 0.3);
    setTimeout(() => { if (!playing) ctx.suspend().catch(() => {}); }, 450);
  }

  function toggleMute() {
    // 頁面還沒被按過（例如直接開 #17）：這一下先讓它出聲，不切換靜音
    if (playing && ctx.state !== "running") { ctx.resume().catch(() => {}); return muted; }
    muted = !muted;
    if (playing) fade(muted ? 0 : VOLUME, 0.2);
    return muted;
  }

  window.Bumblebee = { start, stop, toggleMute, status: () => ({ playing, muted, state: ctx ? ctx.state : "none" }) };
})();
