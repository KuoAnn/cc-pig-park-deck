/*
 * story.js — CC豬仔園區故事線共用元件（須在 deck.js 之前載入）
 *
 * <cc-pig breed="luna|sol|codex|copilot|plain" state="idle|run|done|slack|zap|need"
 *         size="120" tag="自訂名牌" notag data-states='["slack","zap","run"]'>
 *   breed：luna 笨笨豬 GPT 6 Luna／sol 學霸豬 GPT-6.1-Sol／codex 工頭豬 Codex／copilot 驗收豬 Copilot
 *   data-states：依頁內步數切換 state（超出長度沿用最後一個）
 *
 * <cc-engineer mood="happy|focus|panic|smug" prop="mug crook zapper bag" size="160" look="chibi" data-moods='["focus","panic"]'>
 *   look="dev"：第二頁那位工程師（扁平半身像，只有開心臉），prop="laptop" 加筆電
 *
 * <section data-time="08:30" data-day="0.1">：自動在左下角畫時鐘與一天進度條（data-day 0~1）
 */
(() => {
  const C = { skin: "#F9C9BF", dark: "#F4B3A8", line: "#D98C80", snout: "#F4A598", nost: "#B5655A", cheek: "#F29A8C", ink: "#2B2E33" };
  const BREEDS = {
    luna: { name: "笨笨豬", model: "GPT 6 Luna" },
    sol: { name: "學霸豬", model: "GPT-6.1-Sol" },
    codex: { name: "工頭豬", model: "Codex" },
    copilot: { name: "驗收豬", model: "Copilot" },
    plain: { name: "豬仔", model: "" },
  };

  const eyes = {
    normal: `<g class="eo"><circle cx="49" cy="46" r="4" fill="${C.ink}"/><circle cx="50.3" cy="44.7" r="1.4" fill="#fff"/>
      <circle cx="71" cy="46" r="4" fill="${C.ink}"/><circle cx="72.3" cy="44.7" r="1.4" fill="#fff"/></g>`,
    luna: `<g class="eo"><circle cx="48" cy="45" r="6.5" fill="#fff" stroke="${C.ink}" stroke-width="1.6"/><circle cx="45.5" cy="42.5" r="2.6" fill="${C.ink}"/>
      <circle cx="72" cy="47" r="4.6" fill="#fff" stroke="${C.ink}" stroke-width="1.6"/><circle cx="74" cy="49" r="2.2" fill="${C.ink}"/></g>`,
    closed: `<g class="ec"><path d="M44 47 q5 4 10 0 M66 47 q5 4 10 0" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/></g>`,
    zap: `<g class="ex"><path d="M45 42 l8 8 M53 42 l-8 8 M67 42 l8 8 M75 42 l-8 8" stroke="${C.ink}" stroke-width="2.6" stroke-linecap="round"/></g>`,
  };

  const acc = {
    luna: `<path class="pz-skin" d="M53 73 q7 8 14 0 z" fill="#8C3B3B"/>
      <ellipse cx="63" cy="79" rx="4" ry="5" fill="#E8737A" stroke="#B5655A" stroke-width="1.2"/>
      <path class="pz-drool" d="M56 76 q-2 6 0 8 q2 -2 0 -8z" fill="#A8D8FF" stroke="#6FA8D6" stroke-width="1"/>
      <path d="M76 16 a9 9 0 1 0 9 12 a7 7 0 1 1 -9 -12z" fill="#FFD966" stroke="#B07D00" stroke-width="2"/>`,
    sol: `<g fill="rgba(255,255,255,.28)" stroke="${C.ink}" stroke-width="2.6"><circle cx="49" cy="46" r="8.5"/><circle cx="71" cy="46" r="8.5"/></g>
      <path d="M57.5 46 h5 M40.5 45 l-6 -3 M79.5 45 l6 -3" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>
      <g transform="translate(60 14)"><g class="pz-sun"><g stroke="#B07D00" stroke-width="2.2" stroke-linecap="round">
        <path d="M0 -13v4M0 9v4M-13 0h4M9 0h4M-9 -9l3 3M6 6l3 3M-9 9l3 -3M6 -6l3 -3"/></g>
        <circle r="6.5" fill="#FFD966" stroke="#B07D00" stroke-width="2"/></g></g>`,
    codex: `<path d="M42 79 q18 10 36 0 l-3 8 q-15 7 -30 0z" fill="#5B6CF0" stroke="#3A47B8" stroke-width="1.6"/>
      <path d="M33 31 q27 -32 54 0 z" fill="#FFD966" stroke="#B07D00" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="28" y="29" width="64" height="6" rx="3" fill="#F2C744" stroke="#B07D00" stroke-width="2"/>
      <rect x="56" y="8" width="8" height="20" rx="3" fill="#F2C744" stroke="#B07D00" stroke-width="1.6"/>`,
    copilot: `<path d="M31 52 q0 -42 29 -42 q29 0 29 42" fill="none" stroke="${C.ink}" stroke-width="4.5"/>
      <rect x="24" y="44" width="11" height="18" rx="4" fill="#3A3E45"/><rect x="85" y="44" width="11" height="18" rx="4" fill="#3A3E45"/>
      <path d="M29 60 q2 15 19 17" fill="none" stroke="${C.ink}" stroke-width="2.6"/><circle cx="49" cy="77" r="2.8" fill="${C.ink}"/>
      <path d="M38 29 h44" stroke="#8A6A45" stroke-width="3"/>
      <g fill="#A8D8FF" stroke="${C.ink}" stroke-width="2"><circle cx="51" cy="28" r="6"/><circle cx="69" cy="28" r="6"/></g>`,
    plain: "",
  };

  function pigSVG(breed) {
    const luna = breed === "luna";
    return `<svg viewBox="-6 -16 132 146" width="100%" height="100%" aria-hidden="true" overflow="visible">
  <g class="pz-bolt"><path d="M74 -14 L58 12 H68 L60 34 L84 2 H72 L80 -14 Z" fill="#FFD966" stroke="#B07D00" stroke-width="2" stroke-linejoin="round"/>
    <path d="M22 30 l-10 -4 M98 30 l10 -4 M18 52 h-10 M102 52 h10 M26 72 l-9 6 M94 72 l9 6" stroke="#E0A63A" stroke-width="3" stroke-linecap="round"/></g>
  <g class="pz-body">
    <path d="M92 90 q13 -4 9 -12 q-4 -6 4 -10" fill="none" stroke="${C.line}" stroke-width="3" stroke-linecap="round"/>
    <rect class="pz-skin2" x="41" y="104" width="11" height="17" rx="4" fill="${C.dark}" stroke="${C.line}" stroke-width="2"/>
    <rect class="pz-skin2" x="68" y="104" width="11" height="17" rx="4" fill="${C.dark}" stroke="${C.line}" stroke-width="2"/>
    <ellipse class="pz-skin" cx="60" cy="92" rx="34" ry="24" fill="${C.skin}" stroke="${C.line}" stroke-width="3"/>
    <g class="pz-head">
      <path class="pz-skin2" d="M36 34 L29 11 L52 25 Z M84 34 L91 11 L68 25 Z" fill="${C.dark}" stroke="${C.line}" stroke-width="2.5" stroke-linejoin="round"/>
      <circle class="pz-skin" cx="60" cy="52" r="30" fill="${C.skin}" stroke="${C.line}" stroke-width="3"/>
      <ellipse cx="39" cy="62" rx="6" ry="4" fill="${C.cheek}" opacity=".55"/><ellipse cx="81" cy="62" rx="6" ry="4" fill="${C.cheek}" opacity=".55"/>
      ${luna ? eyes.luna : eyes.normal}${eyes.closed}${eyes.zap}
      <ellipse cx="60" cy="63" rx="13" ry="9" fill="${C.snout}" stroke="${C.line}" stroke-width="2.5"/>
      <circle cx="55.5" cy="63" r="2.2" fill="${C.nost}"/><circle cx="64.5" cy="63" r="2.2" fill="${C.nost}"/>
      ${luna ? "" : `<path class="pz-mouth" d="M54 75 q6 5 12 0" fill="none" stroke="${C.nost}" stroke-width="2.2" stroke-linecap="round"/>`}
      ${acc[breed] || ""}
    </g>
  </g>
  <g class="pz-laptop"><rect x="32" y="84" width="56" height="32" rx="3" fill="#3A3E45" stroke="${C.ink}" stroke-width="2"/>
    <rect class="pz-type" x="38" y="91" width="30" height="3.5" rx="1.5" fill="#FFD966"/>
    <rect x="38" y="99" width="40" height="3.5" rx="1.5" fill="#8C9099"/><rect x="38" y="107" width="22" height="3.5" rx="1.5" fill="#8C9099"/>
    <path d="M24 116 H96 L91 123 H29 Z" fill="#C9C4B8" stroke="#8A867E" stroke-width="1.6" stroke-linejoin="round"/></g>
  <g class="pz-zzz" fill="#6E6B64" font-weight="700" font-family="Noto Sans TC, sans-serif">
    <text x="88" y="26" font-size="13">z</text><text x="97" y="14" font-size="17">Z</text><text x="107" y="0" font-size="21">Z</text></g>
  <g class="pz-done" transform="translate(100 20)"><g class="pz-pop"><circle r="12" fill="#3B6FD8" stroke="#fff" stroke-width="2.5"/>
    <path d="M-5 0 l3.5 4 l7 -8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g>
  <g class="pz-need" transform="translate(100 20)"><g class="pz-pop"><circle r="12" fill="#B3261E" stroke="#fff" stroke-width="2.5"/>
    <text y="6" text-anchor="middle" font-size="17" font-weight="700" fill="#fff" font-family="sans-serif">!</text></g></g>
  ${luna ? `<text class="pz-q" x="94" y="8" font-size="22" font-weight="700" fill="#8A5A00" font-family="sans-serif">?</text>` : ""}
</svg>`;
  }

  class CCPig extends HTMLElement {
    static get observedAttributes() { return ["state"]; }
    connectedCallback() {
      if (this._built) return;
      this._built = true;
      const breed = BREEDS[this.getAttribute("breed")] ? this.getAttribute("breed") : "plain";
      this.setAttribute("breed", breed);
      if (!this.hasAttribute("state")) this.setAttribute("state", "idle");
      const b = BREEDS[breed];
      const tag = this.getAttribute("tag") ?? (b.model ? `${b.name}・${b.model}` : b.name);
      const size = +this.getAttribute("size") || 120;
      this.style.setProperty("--pz", size + "px");
      this.innerHTML = `<span class="pz-art">${pigSVG(breed)}</span>${this.hasAttribute("notag") ? "" : `<span class="pz-tag">${tag}</span>`}`;
      this.setAttribute("role", "img");
      this.setAttribute("aria-label", `${tag}（${this.getAttribute("state")}）`);
    }
    attributeChangedCallback() {
      if (this._built) this.setAttribute("aria-label", (this.getAttribute("aria-label") || "").replace(/（.*?）$/, `（${this.getAttribute("state")}）`));
    }
  }

  function engSVG(props) {
    const has = (p) => props.includes(p);
    return `<svg viewBox="8 118 124 206" width="100%" height="100%" aria-hidden="true" overflow="visible">
  ${has("crook") ? `<path d="M30 318 L30 176 q0 -20 16 -20 q14 0 14 14" fill="none" stroke="#8A6A45" stroke-width="5" stroke-linecap="round"/>` : ""}
  ${has("zapper") ? `<g class="eng-zapper"><rect x="25" y="190" width="10" height="126" rx="4" fill="#3A3E45"/><rect x="22" y="172" width="16" height="22" rx="4" fill="#FFD966" stroke="#B07D00" stroke-width="2"/>
    <g class="eng-spark" stroke="#E0A63A" stroke-width="3" stroke-linecap="round"><path d="M30 166 v-12 M20 170 l-8 -7 M40 170 l8 -7"/></g></g>` : ""}
  <g class="eng-body">
    <rect x="47" y="270" width="12" height="44" rx="5" fill="#3A3D42"/><rect x="66" y="270" width="12" height="44" rx="5" fill="#3A3D42"/>
    <rect x="40" y="196" width="46" height="84" rx="20" fill="#2B2E33"/>
    <rect x="25" y="214" width="20" height="12" rx="6" fill="#2B2E33"/><rect x="79" y="216" width="24" height="12" rx="6" fill="#2B2E33"/>
    ${has("mug") ? `<rect x="96" y="206" width="16" height="20" rx="3" fill="#FFD966" stroke="#B07D00" stroke-width="2"/>
      <path d="M112 211 q7 0 7 6 q0 6 -7 6" fill="none" stroke="#B07D00" stroke-width="2"/>
      <path class="eng-steam" d="M100 200 q3 -6 0 -11 M106 200 q3 -6 0 -11" fill="none" stroke="#B9B4A8" stroke-width="2" stroke-linecap="round"/>` : ""}
    ${has("bag") ? `<rect x="88" y="232" width="34" height="26" rx="4" fill="#8A6A45" stroke="#5E4630" stroke-width="2"/><path d="M98 232 v-6 h14 v6" fill="none" stroke="#5E4630" stroke-width="2.4"/>` : ""}
    <g class="eng-head">
      <circle cx="63" cy="170" r="25" fill="#F2C9A0"/>
      <path d="M38 166 q0 -30 26 -30 q26 0 26 28 q-10 -12 -26 -12 q-16 0 -26 14 Z" fill="#2B2E33"/>
      <g class="m-happy"><path d="M52 172 q4 -5 8 0 M68 172 q4 -5 8 0" fill="none" stroke="#2B2E33" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M56 182 q8 9 16 0" fill="none" stroke="#B5655A" stroke-width="2.4" stroke-linecap="round"/></g>
      <g class="m-focus"><circle cx="56" cy="171" r="2.6" fill="#2B2E33"/><circle cx="72" cy="171" r="2.6" fill="#2B2E33"/>
        <path d="M51 164 l8 2 M77 164 l-8 2" stroke="#2B2E33" stroke-width="2.2" stroke-linecap="round"/><path d="M58 184 h10" stroke="#B5655A" stroke-width="2.4" stroke-linecap="round"/></g>
      <g class="m-panic"><circle cx="55" cy="170" r="5" fill="#fff" stroke="#2B2E33" stroke-width="1.6"/><circle cx="55" cy="170" r="1.8" fill="#2B2E33"/>
        <circle cx="72" cy="170" r="5" fill="#fff" stroke="#2B2E33" stroke-width="1.6"/><circle cx="72" cy="170" r="1.8" fill="#2B2E33"/>
        <ellipse cx="63" cy="184" rx="4.5" ry="5.5" fill="#8C3B3B"/>
        <path class="eng-sweat" d="M88 150 q-5 8 0 11 q5 -3 0 -11z" fill="#A8D8FF" stroke="#6FA8D6" stroke-width="1.2"/></g>
      <g class="m-smug"><path d="M51 171 h9 M67 171 h9" stroke="#2B2E33" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M56 182 q9 6 15 -2" fill="none" stroke="#B5655A" stroke-width="2.4" stroke-linecap="round"/></g>
      <ellipse cx="49" cy="181" rx="5" ry="3" fill="#F29A8C" opacity=".55"/><ellipse cx="78" cy="181" rx="5" ry="3" fill="#F29A8C" opacity=".55"/>
    </g>
  </g>
</svg>`;
  }

  // Q 版上班族（look="chibi"）：大頭圓身、襯衫領帶識別證，跟豬用同一個畫布比例，同 size 就同高
  function chibiSVG(props) {
    const has = (p) => props.includes(p);
    const leftUp = has("crook") || has("zapper"), rightUp = has("mug");
    const ink = "#2B2E33", skin = "#F2C9A0", line = "#D8A47F", shirt = "#DCE9FA", seam = "#8FA9CC";
    const arm = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${seam}" stroke-width="13.5" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${shirt}" stroke-width="10" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="6" fill="${skin}" stroke="${line}" stroke-width="1.8"/>`;
    return `<svg viewBox="-6 -16 132 146" width="100%" height="100%" aria-hidden="true" overflow="visible">
  ${has("crook") ? `<path d="M16 122 L16 40 q0 -15 -10 -15 q-9 0 -9 9" fill="none" stroke="#8A6A45" stroke-width="4.5" stroke-linecap="round"/>` : ""}
  ${has("zapper") ? `<g class="eng-zapper"><rect x="12" y="52" width="8" height="70" rx="3" fill="#3A3E45"/><rect x="9" y="36" width="14" height="19" rx="4" fill="#FFD966" stroke="#B07D00" stroke-width="2"/>
    <g class="eng-spark" stroke="#E0A63A" stroke-width="3" stroke-linecap="round"><path d="M16 30 v-10 M7 33 l-7 -6 M25 33 l7 -6"/></g></g>` : ""}
  <g class="eng-body">
    <rect x="46" y="100" width="12" height="18" rx="5" fill="#3A3D42"/><rect x="62" y="100" width="12" height="18" rx="5" fill="#3A3D42"/>
    <ellipse cx="51" cy="119" rx="8" ry="4.5" fill="${ink}"/><ellipse cx="69" cy="119" rx="8" ry="4.5" fill="${ink}"/>
    <path d="M36 106 C36 87 44 75 60 75 C76 75 84 87 84 106 Q84 111 79 111 H41 Q36 111 36 106 Z" fill="${shirt}" stroke="${seam}" stroke-width="2"/>
    <path d="M37.5 104 H82.5 V106 Q82.5 110 78.5 110 H41.5 Q37.5 110 37.5 106 Z" fill="#3A3D42"/>
    <path d="M50 76.5 L60 84 L70 76.5 L65 75 L60 79 L55 75 Z" fill="#fff" stroke="${seam}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M58 83 h4 l1 3 l2.5 12 l-4.5 5 l-4.5 -5 l2.5 -12 z" fill="#2F4566"/>
    <rect x="68" y="90" width="9" height="11" rx="2" fill="#FFD966" stroke="#B07D00" stroke-width="1.3"/><rect x="70" y="93" width="5" height="1.6" rx=".8" fill="#B07D00"/>
    ${leftUp ? arm(40, 88, 18, 94) : arm(39, 86, 31, 104)}
    ${rightUp ? arm(80, 88, 95, 92) : has("bag") ? arm(81, 86, 92, 102) : arm(81, 86, 89, 104)}
    ${has("mug") ? `<rect x="96" y="80" width="15" height="18" rx="3" fill="#FFD966" stroke="#B07D00" stroke-width="2"/>
      <path d="M111 84 q6 0 6 5 q0 5 -6 5" fill="none" stroke="#B07D00" stroke-width="2"/>
      <path class="eng-steam" d="M100 75 q3 -5 0 -9 M106 75 q3 -5 0 -9" fill="none" stroke="#B9B4A8" stroke-width="2" stroke-linecap="round"/>` : ""}
    ${has("bag") ? `<rect x="80" y="104" width="30" height="20" rx="4" fill="#8A6A45" stroke="#5E4630" stroke-width="2"/><path d="M88 104 v-4 h14 v4" fill="none" stroke="#5E4630" stroke-width="2.2"/>` : ""}
    <g class="eng-head">
      <circle cx="31" cy="51" r="6.5" fill="${skin}" stroke="${line}" stroke-width="2"/><circle cx="89" cy="51" r="6.5" fill="${skin}" stroke="${line}" stroke-width="2"/>
      <circle cx="60" cy="47" r="29" fill="${skin}" stroke="${line}" stroke-width="2.5"/>
      <path d="M31 49 C29 23 44 14 60 14 C77 14 92 24 89 49 C85 37 77 30 66 29 C62 36 52 40 40 39 C36 42 33 45 31 49 Z" fill="${ink}"/>
      <path d="M60 15 C58 6 66 2 71 7" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>
      <g class="m-happy"><path d="M43 52 q5 -6 10 0 M67 52 q5 -6 10 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
        <path d="M53 60 q7 9 14 0 z" fill="#B5655A"/></g>
      <g class="m-focus"><ellipse cx="48" cy="52" rx="3.2" ry="4" fill="${ink}"/><ellipse cx="72" cy="52" rx="3.2" ry="4" fill="${ink}"/>
        <circle cx="49" cy="50.5" r="1.1" fill="#fff"/><circle cx="73" cy="50.5" r="1.1" fill="#fff"/>
        <path d="M42 43 l9 2 M78 43 l-9 2" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/><path d="M55 63 h10" stroke="#B5655A" stroke-width="2.6" stroke-linecap="round"/></g>
      <g class="m-panic"><circle cx="48" cy="52" r="5.5" fill="#fff" stroke="${ink}" stroke-width="1.8"/><circle cx="48" cy="52" r="2" fill="${ink}"/>
        <circle cx="72" cy="52" r="5.5" fill="#fff" stroke="${ink}" stroke-width="1.8"/><circle cx="72" cy="52" r="2" fill="${ink}"/>
        <ellipse cx="60" cy="65" rx="4" ry="5" fill="#8C3B3B"/>
        <path class="eng-sweat" d="M86 26 q-5 8 0 11 q5 -3 0 -11z" fill="#A8D8FF" stroke="#6FA8D6" stroke-width="1.2"/></g>
      <g class="m-smug"><path d="M43 52 h10 M67 52 h10" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
        <path d="M54 61 q8 5 13 -2" fill="none" stroke="#B5655A" stroke-width="2.6" stroke-linecap="round"/></g>
      <ellipse cx="41" cy="59" rx="6" ry="3.5" fill="#F29A8C" opacity=".6"/><ellipse cx="79" cy="59" rx="6" ry="3.5" fill="#F29A8C" opacity=".6"/>
    </g>
  </g>
</svg>`;
  }

  // 第二頁「專心開發中」那位工程師（look="dev"）：座標直接沿用第二頁插圖，取頭到肩膀；
  // 畫布比例跟豬一樣（354×392 ≈ 132×146），四周留白也照豬的比例，同 size 就跟豬同高、腳底對齊。prop="laptop" 在胸前放筆電
  function devSVG(props) {
    const ink = "#2B2E33";
    return `<svg viewBox="73 130 354 392" width="100%" height="100%" aria-hidden="true" overflow="visible">
  <g class="eng-body">
    <path d="M138 504 C138 428 178 394 250 394 C322 394 362 428 362 504 Z" fill="#3A3D42"/>
    <rect x="233" y="352" width="34" height="48" fill="#E8B98E"/>
    <g class="eng-head">
      <circle cx="188" cy="306" r="12" fill="#EDBF95"/><circle cx="312" cy="306" r="12" fill="#EDBF95"/>
      <ellipse cx="250" cy="300" rx="62" ry="68" fill="#F2CBA3"/>
      <path d="M186 298 C176 228 214 212 250 214 C298 212 328 236 314 298 C306 266 286 252 250 252 C220 252 196 266 186 298 Z" fill="${ink}"/>
      <path d="M232 214 C240 198 256 196 262 206" stroke="${ink}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <ellipse cx="228" cy="302" rx="5.5" ry="7.5" fill="${ink}"/><ellipse cx="272" cy="302" rx="5.5" ry="7.5" fill="${ink}"/>
      <path d="M215 283 Q228 276 241 283 M259 283 Q272 276 285 283" stroke="${ink}" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M234 330 Q250 345 266 330" stroke="${ink}" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <ellipse cx="212" cy="324" rx="11" ry="6" fill="#EE9F8E" opacity=".5"/><ellipse cx="288" cy="324" rx="11" ry="6" fill="#EE9F8E" opacity=".5"/>
    </g>
    ${props.includes("laptop") ? `<rect x="158" y="410" width="184" height="96" rx="10" fill="#C9C4B8"/>
    <rect x="238" y="446" width="24" height="24" rx="6" fill="#FFD966"/>
    <rect x="142" y="497" width="216" height="11" rx="5.5" fill="#B5AFA2"/>` : ""}
  </g>
</svg>`;
  }

  class CCEngineer extends HTMLElement {
    connectedCallback() {
      if (this._built) return;
      this._built = true;
      if (!this.hasAttribute("mood")) this.setAttribute("mood", "happy");
      this.style.setProperty("--eng", (+this.getAttribute("size") || 160) + "px");
      const props = (this.getAttribute("prop") || "").split(/\s+/);
      const look = this.getAttribute("look");
      this.innerHTML = look === "chibi" ? chibiSVG(props) : look === "dev" ? devSVG(props) : engSVG(props);
      this.setAttribute("role", "img");
      if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "工程師");
    }
  }

  customElements.define("cc-pig", CCPig);
  customElements.define("cc-engineer", CCEngineer);

  // 依步數切換 state / mood
  document.addEventListener("deck:step", (e) => {
    const { step, slide } = e.detail;
    const pick = (json) => { const a = JSON.parse(json); return a[Math.min(step, a.length - 1)]; };
    slide.querySelectorAll("cc-pig[data-states]").forEach((p) => p.setAttribute("state", pick(p.dataset.states)));
    slide.querySelectorAll("cc-engineer[data-moods]").forEach((p) => p.setAttribute("mood", pick(p.dataset.moods)));
  });

  // 一天的時鐘與進度條
  document.querySelectorAll(".slide[data-time]").forEach((s) => {
    const t = s.dataset.time, d = Math.max(0, Math.min(1, +s.dataset.day || 0));
    s.insertAdjacentHTML("beforeend",
      `<div class="dayclock" aria-label="時間 ${t}"><b>${t}</b><span class="dayline"><i style="left:${d * 100}%"></i></span></div>`);
  });
})();
